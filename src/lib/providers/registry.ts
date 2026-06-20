// Registre des fournisseurs d'images IA — métadonnées SANS secret (importable côté client).
// Les clés système (env) et BYOK sont résolues côté serveur (voir providers/keys.ts).

export type ProviderId = "mock" | "gemini" | "openai" | "fal" | "replicate" | "huggingface";

export type ProviderTier = "gratuit" | "crédits offerts" | "payant" | "démo";

export interface ProviderMeta {
  id: ProviderId;
  label: string;
  /** Modèle mis en avant. */
  model: string;
  /** Phrase courte FR affichée à l'utilisateur. */
  tagline: string;
  tier: ProviderTier;
  /** Badge marketing court. */
  badge?: string;
  /** Supporte l'édition d'image à partir d'une référence (indispensable ici). */
  supportsEdit: boolean;
  /** Préfixes acceptés pour valider une clé BYOK ([] = pas de validation). */
  keyPrefixes: string[];
  /** Placeholder du champ clé. */
  keyHint: string;
  /** Où récupérer une clé. */
  signupUrl: string;
  /** Nom de la variable d'env pour la clé système. */
  envVar: string;
  /** Note / limite à connaître. */
  note?: string;
}

export const PROVIDERS: ProviderMeta[] = [
  {
    id: "gemini",
    label: "Google Gemini — Nano Banana",
    model: "gemini-2.5-flash-image",
    tagline: "Excellent en édition fidèle du vêtement. 300 $ de crédits offerts sur un nouveau compte Google Cloud.",
    tier: "crédits offerts",
    badge: "Recommandé",
    supportsEdit: true,
    keyPrefixes: ["AIza", "AQ."],
    keyHint: "AIza... ou AQ...",
    signupUrl: "https://aistudio.google.com/apikey",
    envVar: "GEMINI_API_KEY",
    note: "Clé via Google AI Studio (formats AIza… ou AQ…). Les clés AQ. peuvent renvoyer 401 tant qu'un bug backend Google n'est pas corrigé.",
  },
  {
    id: "openai",
    label: "OpenAI — gpt-image-2",
    model: "gpt-image-2",
    tagline: "Très performant, payant. Nécessite une organisation OpenAI vérifiée.",
    tier: "payant",
    badge: "Performant",
    supportsEdit: true,
    keyPrefixes: ["sk-"],
    keyHint: "sk-...",
    signupUrl: "https://platform.openai.com/api-keys",
    envVar: "OPENAI_API_KEY",
    note: "Vérifie ton organisation (Settings > Organization > Verify) pour gpt-image-2.",
  },
  {
    id: "fal",
    label: "fal.ai — FLUX Kontext",
    model: "fal-ai/flux-kontext/dev",
    tagline: "Édition d'image rapide. Crédits gratuits à l'inscription.",
    tier: "crédits offerts",
    supportsEdit: true,
    keyPrefixes: [],
    keyHint: "clé fal (format id:secret)",
    signupUrl: "https://fal.ai/dashboard/keys",
    envVar: "FAL_KEY",
  },
  {
    id: "replicate",
    label: "Replicate — FLUX Kontext",
    model: "black-forest-labs/flux-kontext-pro",
    tagline: "Catalogue de modèles open-source. Crédits d'essai gratuits.",
    tier: "crédits offerts",
    supportsEdit: true,
    keyPrefixes: ["r8_"],
    keyHint: "r8_...",
    signupUrl: "https://replicate.com/account/api-tokens",
    envVar: "REPLICATE_API_TOKEN",
  },
  {
    id: "huggingface",
    label: "Hugging Face — Qwen-Image-Edit",
    model: "Qwen/Qwen-Image-Edit",
    tagline: "Tier gratuit (file d'attente). Plus lent, mais 0 €.",
    tier: "gratuit",
    badge: "Gratuit",
    supportsEdit: true,
    keyPrefixes: ["hf_"],
    keyHint: "hf_...",
    signupUrl: "https://huggingface.co/settings/tokens",
    envVar: "HUGGINGFACE_API_KEY",
    note: "Expérimental : l'inférence serverless peut être en file d'attente ou indisponible selon le modèle.",
  },
  {
    id: "mock",
    label: "Démo (sans clé)",
    model: "mock",
    tagline: "Image factice pour tester l'interface, sans clé ni coût.",
    tier: "démo",
    supportsEdit: false,
    keyPrefixes: [],
    keyHint: "",
    signupUrl: "",
    envVar: "",
  },
];

export function getProviderMeta(id: string): ProviderMeta | undefined {
  return PROVIDERS.find((p) => p.id === id);
}

/** Providers configurables par l'utilisateur via BYOK (tout sauf mock). */
export const BYOK_PROVIDERS = PROVIDERS.filter((p) => p.id !== "mock");

/** Valide le format d'une clé BYOK pour un provider donné. */
export function isValidKeyFormat(id: ProviderId, key: string): boolean {
  const meta = getProviderMeta(id);
  if (!meta) return false;
  if (meta.keyPrefixes.length === 0) return key.trim().length > 0;
  return meta.keyPrefixes.some((p) => key.trim().startsWith(p));
}
