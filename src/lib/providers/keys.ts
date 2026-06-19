import "server-only";
import { encryptSecret, decryptSecret } from "@/lib/crypto";
import { PROVIDERS, getProviderMeta, type ProviderId } from "./registry";

// ─────────────────────────────────────────────────────────────
// Stockage BYOK : un seul champ chiffré `api_key_encrypted` contient
// une MAP JSON { providerId: key } chiffrée en AES-256-GCM.
// ─────────────────────────────────────────────────────────────

export type ByokMap = Partial<Record<ProviderId, string>>;

export function decodeByokMap(encrypted: string | null | undefined): ByokMap {
  if (!encrypted) return {};
  try {
    const json = decryptSecret(encrypted);
    const obj = JSON.parse(json);
    return obj && typeof obj === "object" ? (obj as ByokMap) : {};
  } catch {
    return {};
  }
}

export function encodeByokMap(map: ByokMap): string | null {
  const clean: ByokMap = {};
  for (const [k, v] of Object.entries(map)) {
    if (v && String(v).trim()) clean[k as ProviderId] = String(v).trim();
  }
  if (Object.keys(clean).length === 0) return null;
  return encryptSecret(JSON.stringify(clean));
}

/** Clé système (env) configurée par l'opérateur pour un provider. */
export function systemKey(id: ProviderId): string | undefined {
  const meta = getProviderMeta(id);
  if (!meta || !meta.envVar) return undefined;
  const v = process.env[meta.envVar];
  return v && v.trim() ? v.trim() : undefined;
}

export type KeySource = "byok" | "system" | "mock";

export interface ResolvedKey {
  provider: ProviderId;
  key?: string;
  source: KeySource;
}

/**
 * Choisit la clé à utiliser pour un provider :
 * 1) clé BYOK de l'utilisateur, sinon 2) clé système (env), sinon 3) mock.
 * Le provider "mock" force toujours le mode mock.
 */
export function resolveImageKey(provider: ProviderId, byok: ByokMap): ResolvedKey {
  if (provider === "mock") return { provider, source: "mock" };
  const userKey = byok[provider];
  if (userKey) return { provider, key: userKey, source: "byok" };
  const sys = systemKey(provider);
  if (sys) return { provider, key: sys, source: "system" };
  return { provider, source: "mock" };
}

/** Pour la génération de texte (annonce) : OpenAI prioritaire, puis Gemini, sinon mock. */
export function resolveTextKey(byok: ByokMap): { provider: "openai" | "gemini" | "mock"; key?: string } {
  const oa = byok.openai || systemKey("openai");
  if (oa) return { provider: "openai", key: oa };
  const gm = byok.gemini || systemKey("gemini");
  if (gm) return { provider: "gemini", key: gm };
  return { provider: "mock" };
}

export interface ProviderAvailability {
  id: ProviderId;
  label: string;
  model: string;
  tagline: string;
  tier: string;
  badge?: string;
  note?: string;
  signupUrl: string;
  available: boolean;
  source: KeySource | "none";
}

/** Liste enrichie pour l'UI : qui est dispo (clé système ou BYOK), et via quelle source. */
export function listProviderAvailability(byok: ByokMap): ProviderAvailability[] {
  return PROVIDERS.map((p) => {
    let source: KeySource | "none";
    let available: boolean;
    if (p.id === "mock") {
      source = "mock";
      available = true;
    } else if (byok[p.id]) {
      source = "byok";
      available = true;
    } else if (systemKey(p.id)) {
      source = "system";
      available = true;
    } else {
      source = "none";
      available = false;
    }
    return {
      id: p.id,
      label: p.label,
      model: p.model,
      tagline: p.tagline,
      tier: p.tier,
      badge: p.badge,
      note: p.note,
      signupUrl: p.signupUrl,
      available,
      source,
    };
  });
}

/** Provider par défaut = 1er provider réel disponible, sinon mock. */
export function defaultProvider(byok: ByokMap): ProviderId {
  const list = listProviderAvailability(byok);
  const real = list.find((p) => p.available && p.id !== "mock");
  return real ? real.id : "mock";
}

/** Quels providers l'utilisateur a configurés en BYOK (ids uniquement, jamais les clés). */
export function byokProviderIds(byok: ByokMap): ProviderId[] {
  return Object.keys(byok).filter((k) => byok[k as ProviderId]) as ProviderId[];
}
