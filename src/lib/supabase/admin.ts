import { createClient as createAdmin } from "@supabase/supabase-js";

// Client "service_role" : contourne les RLS. UNIQUEMENT côté serveur.
// Sert à écrire le résultat d'une génération et incrémenter le quota de façon fiable.
export function createServiceClient() {
  return createAdmin(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } }
  );
}
