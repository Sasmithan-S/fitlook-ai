import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/supabase/admin";
import { generateListing } from "@/lib/providers/text";
import { decodeByokMap } from "@/lib/providers/keys";
import { rateLimit } from "@/lib/ratelimit";
import type { GenerationParams } from "@/lib/types";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Non authentifié" }, { status: 401 });

  const rl = rateLimit(user.id + ":listing");
  if (!rl.ok) return NextResponse.json({ error: "Trop de requêtes." }, { status: 429 });

  let body: { params: GenerationParams; generationId?: string };
  try { body = await req.json(); }
  catch { return NextResponse.json({ error: "JSON invalide" }, { status: 400 }); }

  const admin = createServiceClient();
  const { data: profile } = await admin
    .from("user_profiles").select("api_key_encrypted").eq("user_id", user.id).single();
  const byok = decodeByokMap(profile?.api_key_encrypted);

  try {
    const draft = await generateListing(body.params, byok);
    await supabase.from("listing_outputs").insert({
      user_id: user.id,
      generation_id: body.generationId ?? null,
      ...draft,
    });
    return NextResponse.json(draft);
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : "Erreur génération annonce";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
