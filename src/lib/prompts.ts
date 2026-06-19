import type { GenerationParams } from "./types";
import { GARMENT_TYPES, MODEL_STYLES, POSES, BACKGROUNDS, FORMATS, findOption } from "./constants";

// Base fidèle au brief : préserver le vêtement, rendu "annonce" et non éditorial luxe.
const BASE_PROMPT = `Generate a realistic e-commerce fashion photo for a second-hand clothing listing. Use the uploaded garment as the exact reference. Preserve the garment's color, fabric, seams, pattern, neckline, straps, length, folds, and distinctive details. Show it worn naturally on a model according to the selected pose and background. The result must look like a clean mirror selfie / product listing photo, not a luxury editorial. Keep realistic lighting, natural body proportions, and accurate fabric behavior. Do not invent logos, brands, text, stains, damage, extra accessories, or misleading details. If the face is visible, keep it neutral or hidden depending on user settings. The garment must remain faithful to the original item.`;

/** Prompt anglais détaillé envoyé à l'API image. */
export function buildImagePrompt(p: GenerationParams): string {
  const garment = findOption(GARMENT_TYPES, p.garmentType)?.prompt ?? "a garment";
  const model = findOption(MODEL_STYLES, p.modelStyle)?.prompt ?? "a female model";
  const pose = findOption(POSES, p.pose)?.prompt ?? "a neutral worn pose";
  const bg = findOption(BACKGROUNDS, p.background)?.prompt ?? "a clean neutral background";
  const fmt = findOption(FORMATS, p.format)?.prompt ?? "square 1:1 framing";

  const lines = [
    BASE_PROMPT,
    `Garment type: ${garment}.`,
    p.mainColor ? `Main color to preserve exactly: ${p.mainColor}.` : "",
    p.size ? `Apparent fit corresponds to size ${p.size}.` : "",
    `Model: ${model}.`,
    `Pose: ${pose}.`,
    `Background / setting: ${bg}.`,
    `Output framing: ${fmt}.`,
    p.customInstructions ? `User instructions (respect strictly, never invent): ${p.customInstructions}.` : "",
  ];
  return lines.filter(Boolean).join(" ");
}

/** Résumé FR lisible affiché à l'utilisateur (transparence sur ce qui est demandé à l'IA). */
export function buildReadablePromptFr(p: GenerationParams): string {
  const garment = findOption(GARMENT_TYPES, p.garmentType)?.label ?? "vêtement";
  const model = findOption(MODEL_STYLES, p.modelStyle)?.label ?? "mannequin";
  const pose = findOption(POSES, p.pose)?.label ?? "pose neutre";
  const bg = findOption(BACKGROUNDS, p.background)?.label ?? "fond neutre";
  const fmt = findOption(FORMATS, p.format)?.label ?? "1:1";

  return [
    `Type : ${garment}${p.mainColor ? ` (${p.mainColor})` : ""}${p.size ? `, taille ${p.size}` : ""}`,
    `Mannequin : ${model}`,
    `Pose : ${pose}`,
    `Fond : ${bg}`,
    `Format : ${fmt}`,
    p.customInstructions ? `Consignes : ${p.customInstructions}` : "",
    "L'IA doit garder le vêtement fidèle à l'original (couleur, coupe, motifs, détails).",
  ].filter(Boolean).join("\n");
}
