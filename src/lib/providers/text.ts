import "server-only";
import OpenAI from "openai";
import type { GenerationParams, ListingOutput } from "@/lib/types";
import { GARMENT_TYPES, findOption } from "@/lib/constants";
import { resolveTextKey, type ByokMap } from "./keys";

export type ListingDraft = Omit<ListingOutput, "id" | "user_id" | "generation_id" | "created_at">;

const SYS = `Tu es vendeur expérimenté sur Vinted. Tu rédiges des annonces honnêtes, naturelles, sans promesse mensongère. Réponds UNIQUEMENT en JSON valide, sans Markdown ni texte autour.`;

function userPrompt(params: GenerationParams): string {
  return `Génère une annonce pour ce vêtement.
Données: ${JSON.stringify(params)}
Schéma JSON attendu:
{"title": string (<=60 car), "description": string (3-5 phrases, ton humain), "hashtags": string[] (5-8, sans #), "category": string, "suggested_price": string (ex "12-15 €"), "condition": string, "photo_tips": string}`;
}

/** Génère l'annonce avec la meilleure clé texte dispo (OpenAI > Gemini), sinon mock. */
export async function generateListing(params: GenerationParams, byok: ByokMap): Promise<ListingDraft> {
  const t = resolveTextKey(byok);
  try {
    if (t.provider === "openai" && t.key) return parseDraft(await viaOpenAIText(params, t.key));
    if (t.provider === "gemini" && t.key) return parseDraft(await viaGeminiText(params, t.key));
  } catch {
    // si l'appel échoue, on retombe sur un brouillon mock plutôt que de casser l'UX
  }
  return mockListing(params);
}

async function viaOpenAIText(params: GenerationParams, key: string): Promise<string> {
  const model = process.env.OPENAI_TEXT_MODEL || "gpt-4o-mini";
  const openai = new OpenAI({ apiKey: key });
  const res = await openai.chat.completions.create({
    model,
    messages: [{ role: "system", content: SYS }, { role: "user", content: userPrompt(params) }],
    response_format: { type: "json_object" },
    temperature: 0.7,
  });
  return res.choices[0]?.message?.content ?? "{}";
}

async function viaGeminiText(params: GenerationParams, key: string): Promise<string> {
  const model = process.env.GEMINI_TEXT_MODEL || "gemini-2.5-flash";
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": key },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: SYS }] },
      contents: [{ role: "user", parts: [{ text: userPrompt(params) }] }],
      generationConfig: { responseMimeType: "application/json" },
    }),
  });
  if (!res.ok) throw new Error(`Gemini texte ${res.status}`);
  const json = await res.json();
  return json?.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text).join("") ?? "{}";
}

function parseDraft(raw: string): ListingDraft {
  const parsed = JSON.parse(raw.replace(/```json|```/g, "").trim());
  return {
    title: parsed.title ?? "",
    description: parsed.description ?? "",
    hashtags: Array.isArray(parsed.hashtags) ? parsed.hashtags : [],
    category: parsed.category ?? "",
    suggested_price: parsed.suggested_price ?? "",
    condition: parsed.condition ?? "",
    photo_tips: parsed.photo_tips ?? "",
  };
}

function mockListing(params: GenerationParams): ListingDraft {
  const garment = findOption(GARMENT_TYPES, params.garmentType)?.label ?? "Vêtement";
  const color = params.mainColor || "couleur tendance";
  return {
    title: `${garment} ${color} - Taille ${params.size || "M"}`,
    description: `${garment} en très bon état, ${color}. Coupe agréable et facile à porter au quotidien. Aucune tache ni accroc. Photos fidèles au produit réel. Envoi rapide et soigné.`,
    hashtags: ["vinted", "mode", "secondemain", garment.toLowerCase(), color.toLowerCase().replace(/\s/g, ""), "ootd"],
    category: `Femme > ${garment}`,
    suggested_price: "12-18 €",
    condition: "Très bon état",
    photo_tips: "Ajoute une photo de l'étiquette et un gros plan sur la matière pour rassurer l'acheteur.",
  };
}
