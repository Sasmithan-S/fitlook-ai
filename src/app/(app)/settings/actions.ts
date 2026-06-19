"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/supabase/admin";
import { decodeByokMap, encodeByokMap } from "@/lib/providers/keys";
import { isValidKeyFormat, getProviderMeta, type ProviderId } from "@/lib/providers/registry";

// Enregistre/maj la clé d'un provider donné, dans la map BYOK chiffrée (AES-256-GCM).
export async function saveApiKey(formData: FormData) {
  const provider = String(formData.get("provider") || "") as ProviderId;
  const key = String(formData.get("apiKey") || "").trim();

  const meta = getProviderMeta(provider);
  if (!meta || provider === "mock") return { error: "Provider invalide." };
  if (!key) return { error: "Clé vide." };
  if (!isValidKeyFormat(provider, key)) {
    return { error: `Format de clé invalide pour ${meta.label}${meta.keyPrefixes.length ? ` (attendu : ${meta.keyPrefixes.join(", ")}…)` : ""}.` };
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Non authentifié" };

  const admin = createServiceClient();
  const { data: profile } = await admin
    .from("user_profiles").select("api_key_encrypted").eq("user_id", user.id).single();

  const map = decodeByokMap(profile?.api_key_encrypted);
  map[provider] = key;

  const { error } = await admin
    .from("user_profiles")
    .update({ api_key_encrypted: encodeByokMap(map) })
    .eq("user_id", user.id);
  if (error) return { error: "Échec de l'enregistrement." };

  revalidatePath("/settings");
  revalidatePath("/generate");
  return { ok: true };
}

// Retire la clé d'un provider donné.
export async function removeApiKey(formData: FormData) {
  const provider = String(formData.get("provider") || "") as ProviderId;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Non authentifié" };

  const admin = createServiceClient();
  const { data: profile } = await admin
    .from("user_profiles").select("api_key_encrypted").eq("user_id", user.id).single();

  const map = decodeByokMap(profile?.api_key_encrypted);
  delete map[provider];

  await admin.from("user_profiles")
    .update({ api_key_encrypted: encodeByokMap(map) })
    .eq("user_id", user.id);

  revalidatePath("/settings");
  revalidatePath("/generate");
  return { ok: true };
}
