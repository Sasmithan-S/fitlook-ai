// Options du formulaire de génération (libellés FR + valeurs stables côté prompt).

export interface Option {
  value: string;
  label: string;
  /** Description courte injectée dans le prompt anglais envoyé à l'IA. */
  prompt: string;
}

export const GARMENT_TYPES: Option[] = [
  { value: "top", label: "Top", prompt: "a top" },
  { value: "dress", label: "Robe", prompt: "a dress" },
  { value: "skirt", label: "Jupe", prompt: "a skirt" },
  { value: "shorts", label: "Short", prompt: "a pair of shorts" },
  { value: "pants", label: "Pantalon", prompt: "a pair of trousers" },
  { value: "jacket", label: "Veste", prompt: "a jacket" },
  { value: "set", label: "Ensemble", prompt: "a coordinated set" },
];

export const SIZES = ["XS", "S", "M", "L", "XL"] as const;

export const MODEL_STYLES: Option[] = [
  { value: "natural", label: "Femme naturelle", prompt: "a natural-looking female model with realistic proportions" },
  { value: "slim", label: "Silhouette fine", prompt: "a slim female model" },
  { value: "medium", label: "Silhouette moyenne", prompt: "a medium / average-build female model" },
  { value: "light-skin", label: "Peau claire", prompt: "a female model with light skin tone" },
  { value: "tan-skin", label: "Peau mate", prompt: "a female model with tan / olive skin tone" },
  { value: "dark-skin", label: "Peau foncée", prompt: "a female model with dark skin tone" },
  { value: "phone-face", label: "Visage caché par téléphone", prompt: "a female model holding a phone in front of her face (mirror selfie), face hidden by the phone" },
  { value: "no-face", label: "Sans visage visible", prompt: "a female model framed so the face is out of frame / not visible" },
];

export const POSES: Option[] = [
  { value: "mirror-front", label: "Selfie miroir face", prompt: "a front mirror selfie pose" },
  { value: "mirror-back", label: "Selfie miroir dos", prompt: "a back mirror selfie pose showing the garment from behind" },
  { value: "neutral", label: "Photo portée neutre", prompt: "a neutral standing pose, garment worn naturally" },
  { value: "flat-rug", label: "Posé sur tapis rond", prompt: "the garment laid flat on a round rug, styled product flat-lay (not worn)" },
];

export const BACKGROUNDS: Option[] = [
  { value: "white-room", label: "Chambre blanche", prompt: "a clean white bedroom" },
  { value: "mirror", label: "Miroir propre", prompt: "in front of a clean mirror" },
  { value: "beige-rug", label: "Tapis rond beige", prompt: "a beige round rug on a clean floor" },
  { value: "clean-sheet", label: "Drap propre", prompt: "a clean neutral bedsheet" },
  { value: "studio", label: "Fond studio", prompt: "a soft neutral studio background" },
];

export const FORMATS: Option[] = [
  { value: "1024x1024", label: "1:1 — Vinted / TikTok", prompt: "square 1:1 framing" },
  { value: "1024x1280", label: "4:5", prompt: "4:5 portrait framing" },
  { value: "1024x1365", label: "3:4", prompt: "3:4 portrait framing" },
];

export const ACCEPTED_MIME = ["image/jpeg", "image/png", "image/webp"];
export const MAX_FILE_BYTES = 10 * 1024 * 1024; // 10 MB

export function findOption(list: Option[], value: string): Option | undefined {
  return list.find((o) => o.value === value);
}
