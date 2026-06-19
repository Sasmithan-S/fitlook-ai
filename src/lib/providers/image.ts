import "server-only";
import OpenAI from "openai";
import type { GenerationParams } from "@/lib/types";
import { GARMENT_TYPES, findOption } from "@/lib/constants";
import { getProviderMeta, type ProviderId } from "./registry";
import { resolveImageKey, type ByokMap, type KeySource } from "./keys";

export interface WornSource { buffer: Buffer; mime: string; name: string }
export interface ImageResult { buffer: Buffer; contentType: string; mock: boolean; source: KeySource }

/**
 * Point d'entrée unique : génère la photo portée avec le provider choisi.
 * Bascule en mock si aucune clé (BYOK ou système) n'est disponible.
 */
export async function generateWornImage(
  providerId: ProviderId,
  prompt: string,
  source: WornSource,
  params: GenerationParams,
  byok: ByokMap
): Promise<ImageResult> {
  const resolved = resolveImageKey(providerId, byok);
  const [w, h] = (params.format || "1024x1024").split("x").map(Number);

  if (resolved.source === "mock" || !resolved.key) {
    return { buffer: mockImage(params, w, h), contentType: "image/svg+xml", mock: true, source: "mock" };
  }

  let out: { buffer: Buffer; contentType: string };
  switch (providerId) {
    case "openai":      out = await viaOpenAI(prompt, source, w, h, resolved.key); break;
    case "gemini":      out = await viaGemini(prompt, source, resolved.key); break;
    case "fal":         out = await viaFal(prompt, source, resolved.key); break;
    case "replicate":   out = await viaReplicate(prompt, source, resolved.key); break;
    case "huggingface": out = await viaHuggingFace(prompt, source, resolved.key); break;
    default:            return { buffer: mockImage(params, w, h), contentType: "image/svg+xml", mock: true, source: "mock" };
  }
  return { ...out, mock: false, source: resolved.source };
}

// ── OpenAI (gpt-image-2, images.edit) ────────────────────────
// gpt-image n'accepte que des tailles précises : on mappe le format demandé.
function openaiSize(w: number, h: number): "1024x1024" | "1536x1024" | "1024x1536" {
  if (h > w) return "1024x1536";
  if (w > h) return "1536x1024";
  return "1024x1024";
}

async function viaOpenAI(prompt: string, src: WornSource, w: number, h: number, key: string) {
  const model = process.env.OPENAI_IMAGE_MODEL || getProviderMeta("openai")!.model;
  const openai = new OpenAI({ apiKey: key });
  const file = await OpenAI.toFile(src.buffer, src.name, { type: src.mime });
  const res = await openai.images.edit({
    model,
    image: file,
    prompt,
    size: openaiSize(w, h),
  });
  const b64 = res.data?.[0]?.b64_json;
  if (!b64) throw new Error("OpenAI : réponse image vide");
  return { buffer: Buffer.from(b64, "base64"), contentType: "image/png" };
}

// ── Google Gemini (Nano Banana, generateContent) ─────────────
async function viaGemini(prompt: string, src: WornSource, key: string) {
  const model = process.env.GEMINI_IMAGE_MODEL || getProviderMeta("gemini")!.model;
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;
  const body = {
    contents: [{
      role: "user",
      parts: [
        { inlineData: { mimeType: src.mime, data: src.buffer.toString("base64") } },
        { text: prompt },
      ],
    }],
    generationConfig: { responseModalities: ["IMAGE"] },
  };
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": key },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`Gemini ${res.status} : ${truncate(await res.text())}`);
  const json = await res.json();
  const parts = json?.candidates?.[0]?.content?.parts ?? [];
  const img = parts.find((p: { inlineData?: { data?: string } }) => p?.inlineData?.data);
  if (!img) throw new Error("Gemini : aucune image renvoyée (vérifie le modèle / la facturation).");
  const mime = img.inlineData.mimeType || "image/png";
  return { buffer: Buffer.from(img.inlineData.data, "base64"), contentType: mime };
}

// ── fal.ai (FLUX Kontext, édition d'image) ───────────────────
async function viaFal(prompt: string, src: WornSource, key: string) {
  const model = process.env.FAL_IMAGE_MODEL || getProviderMeta("fal")!.model;
  const dataUri = `data:${src.mime};base64,${src.buffer.toString("base64")}`;
  const res = await fetch(`https://fal.run/${model}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Key ${key}` },
    body: JSON.stringify({ prompt, image_url: dataUri }),
  });
  if (!res.ok) throw new Error(`fal.ai ${res.status} : ${truncate(await res.text())}`);
  const json = await res.json();
  const imgUrl = json?.images?.[0]?.url;
  if (!imgUrl) throw new Error("fal.ai : aucune image renvoyée.");
  return fetchImage(imgUrl);
}

// ── Replicate (FLUX Kontext, Prefer: wait) ───────────────────
async function viaReplicate(prompt: string, src: WornSource, key: string) {
  const model = process.env.REPLICATE_IMAGE_MODEL || getProviderMeta("replicate")!.model;
  const dataUri = `data:${src.mime};base64,${src.buffer.toString("base64")}`;
  const res = await fetch(`https://api.replicate.com/v1/models/${model}/predictions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${key}`,
      Prefer: "wait", // attend la fin (jusqu'à ~60s) et renvoie le résultat directement
    },
    body: JSON.stringify({ input: { prompt, input_image: dataUri, output_format: "png" } }),
  });
  if (!res.ok) throw new Error(`Replicate ${res.status} : ${truncate(await res.text())}`);
  const json = await res.json();
  if (json.status === "failed") throw new Error(`Replicate : ${json.error || "échec"}`);
  const output = Array.isArray(json.output) ? json.output[0] : json.output;
  if (!output || typeof output !== "string") throw new Error("Replicate : sortie inattendue (le modèle a peut-être encore une file).");
  return fetchImage(output);
}

// ── Hugging Face (Qwen-Image-Edit / FLUX Kontext) — expérimental ──
async function viaHuggingFace(prompt: string, src: WornSource, key: string) {
  const model = process.env.HUGGINGFACE_IMAGE_MODEL || getProviderMeta("huggingface")!.model;
  const res = await fetch(`https://api-inference.huggingface.co/models/${model}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
    body: JSON.stringify({
      inputs: prompt,
      parameters: { image: src.buffer.toString("base64") },
      options: { wait_for_model: true },
    }),
  });
  if (!res.ok) throw new Error(`Hugging Face ${res.status} : ${truncate(await res.text())}`);
  const ct = res.headers.get("content-type") || "";
  if (ct.startsWith("image/")) {
    const buf = Buffer.from(await res.arrayBuffer());
    return { buffer: buf, contentType: ct };
  }
  // certains modèles renvoient du JSON (b64 ou erreur)
  const json = await res.json().catch(() => null);
  const b64 = json?.[0]?.generated_image || json?.image;
  if (!b64) throw new Error("Hugging Face : format de réponse non géré pour ce modèle.");
  return { buffer: Buffer.from(b64, "base64"), contentType: "image/png" };
}

// ── Helpers ──────────────────────────────────────────────────
async function fetchImage(url: string): Promise<{ buffer: Buffer; contentType: string }> {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`Téléchargement image échoué (${r.status})`);
  const ct = r.headers.get("content-type") || "image/png";
  return { buffer: Buffer.from(await r.arrayBuffer()), contentType: ct };
}

function truncate(s: string, n = 180): string {
  return s.length > n ? s.slice(0, n) + "…" : s;
}

/** Extension fichier depuis un content-type. */
export function extForContentType(ct: string): string {
  if (ct.includes("svg")) return "svg";
  if (ct.includes("jpeg") || ct.includes("jpg")) return "jpg";
  if (ct.includes("webp")) return "webp";
  return "png";
}

/** Placeholder SVG (mode mock). */
function mockImage(params: GenerationParams, w: number, h: number): Buffer {
  const garment = findOption(GARMENT_TYPES, params.garmentType)?.label ?? "Vêtement";
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#f3e9f5"/><stop offset="1" stop-color="#d2acd9"/></linearGradient></defs>
  <rect width="100%" height="100%" fill="url(#g)"/>
  <text x="50%" y="46%" font-family="sans-serif" font-size="${Math.round(w / 16)}" fill="#5a2f63" text-anchor="middle" font-weight="700">FitLook AI · MOCK</text>
  <text x="50%" y="54%" font-family="sans-serif" font-size="${Math.round(w / 26)}" fill="#834293" text-anchor="middle">${garment} · ${params.modelStyle}</text>
  <text x="50%" y="60%" font-family="sans-serif" font-size="${Math.round(w / 34)}" fill="#834293" text-anchor="middle">Aperçu sans clé API</text>
</svg>`;
  return Buffer.from(svg, "utf8");
}
