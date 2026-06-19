import "server-only";
import { createClient } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/supabase/admin";
import type { Generation, GenerationParams, UserProfile } from "@/lib/types";
import {
  decodeByokMap, listProviderAvailability, defaultProvider, byokProviderIds,
  type ProviderAvailability,
} from "@/lib/providers/keys";
import type { ProviderId } from "@/lib/providers/registry";

/** Lit la map BYOK (chiffrée) de l'utilisateur courant via service_role. */
async function readByokMap(userId: string) {
  const admin = createServiceClient();
  const { data } = await admin
    .from("user_profiles").select("api_key_encrypted").eq("user_id", userId).single();
  return decodeByokMap(data?.api_key_encrypted);
}

/** Disponibilité des providers (clé système ou BYOK) + provider par défaut. Aucune clé n'est renvoyée. */
export async function getProviderState(): Promise<{
  providers: ProviderAvailability[];
  defaultProvider: ProviderId;
  byokIds: ProviderId[];
}> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    const map = {};
    return { providers: listProviderAvailability(map), defaultProvider: "mock", byokIds: [] };
  }
  const map = await readByokMap(user.id);
  return {
    providers: listProviderAvailability(map),
    defaultProvider: defaultProvider(map),
    byokIds: byokProviderIds(map),
  };
}

/** Profil de l'utilisateur courant via la vue sûre (sans clé chiffrée). */
export async function getMyProfile(): Promise<UserProfile | null> {
  const supabase = await createClient();
  const { data } = await supabase.from("my_profile").select("*").single();
  return (data as UserProfile) ?? null;
}

/** Générations de l'utilisateur, enrichies d'une URL signée (1h) pour l'aperçu. */
export async function getMyGenerations(limit = 50): Promise<Generation[]> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return [];

  const { data } = await supabase
    .from("generations")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(limit);

  const rows = (data ?? []) as Array<Generation & { result_image_path: string | null }>;
  const admin = createServiceClient();

  return Promise.all(
    rows.map(async (g) => {
      let url: string | null = null;
      if (g.result_image_path) {
        const { data: signed } = await admin.storage
          .from("generations").createSignedUrl(g.result_image_path, 3600);
        url = signed?.signedUrl ?? null;
      }
      return {
        ...g,
        params: (g.params ?? {}) as GenerationParams,
        result_image_url: url,
      };
    })
  );
}
