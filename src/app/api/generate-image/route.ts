import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/supabase/admin";
import { generateWornImage, extForContentType } from "@/lib/providers/image";
import { decodeByokMap } from "@/lib/providers/keys";
import { getProviderMeta, type ProviderId } from "@/lib/providers/registry";
import { buildImagePrompt } from "@/lib/prompts";
import { validateImageFile } from "@/lib/validation";
import { moderateInstructions } from "@/lib/moderation";
import { rateLimit } from "@/lib/ratelimit";
import type { GenerationParams } from "@/lib/types";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: Request) {
  // 1. Auth
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Non authentifié" }, { status: 401 });

  // 2. Rate limit
  const rl = rateLimit(user.id);
  if (!rl.ok) {
    return NextResponse.json(
      { error: `Trop de générations. Réessaie dans ${rl.retryAfter}s.` },
      { status: 429 }
    );
  }

  // 3. Lecture du form-data
  const form = await req.formData();
  const file = form.get("image") as File | null;
  const paramsRaw = form.get("params") as string | null;
  if (!file || !paramsRaw) {
    return NextResponse.json({ error: "Image et paramètres requis" }, { status: 400 });
  }
  const check = validateImageFile(file);
  if (!check.ok) return NextResponse.json({ error: check.error }, { status: 400 });

  let params: GenerationParams;
  try { params = JSON.parse(paramsRaw); }
  catch { return NextResponse.json({ error: "Paramètres invalides" }, { status: 400 }); }

  const provider = (getProviderMeta(params.provider)?.id ?? "mock") as ProviderId;

  // 4. Modération des instructions personnalisées
  const mod = await moderateInstructions(params.customInstructions || "");
  if (!mod.allowed) return NextResponse.json({ error: mod.reason }, { status: 422 });

  // 5. Profil + clés (service_role pour lire la colonne chiffrée)
  const admin = createServiceClient();
  const { data: profile } = await admin
    .from("user_profiles")
    .select("free_generations_used, free_generations_limit, api_key_encrypted")
    .eq("user_id", user.id)
    .single();
  if (!profile) return NextResponse.json({ error: "Profil introuvable" }, { status: 404 });

  const byok = decodeByokMap(profile.api_key_encrypted);
  const hasByokForProvider = Boolean(byok[provider]);
  const quotaLeft = profile.free_generations_limit - profile.free_generations_used;

  // Le quota gratuit ne s'applique QUE si on utilise la clé système (pas BYOK, pas mock).
  const systemKeyName = getProviderMeta(provider)?.envVar;
  const wouldUseSystem = !hasByokForProvider && provider !== "mock" && Boolean(systemKeyName && process.env[systemKeyName]);
  if (wouldUseSystem && quotaLeft <= 0) {
    return NextResponse.json(
      { error: "Quota gratuit épuisé. Choisis un provider avec ta propre clé (Paramètres) ou le mode démo." },
      { status: 402 }
    );
  }

  // 6. Création de la ligne génération
  const { data: gen, error: insertErr } = await admin
    .from("generations")
    .insert({ user_id: user.id, status: "processing", params, used_byok: hasByokForProvider })
    .select("id")
    .single();
  if (insertErr || !gen) {
    return NextResponse.json({ error: "Erreur création génération" }, { status: 500 });
  }

  const bytes = Buffer.from(await file.arrayBuffer());
  const srcExt = file.type.split("/")[1] || "jpg";
  const sourcePath = `${user.id}/${gen.id}/source.${srcExt}`;

  try {
    // 7. Sauvegarde de la source
    await admin.storage.from("generations").upload(sourcePath, bytes, { contentType: file.type, upsert: true });

    // 8. Génération IA via le provider choisi (ou mock)
    const prompt = buildImagePrompt(params);
    const result = await generateWornImage(
      provider, prompt,
      { buffer: bytes, mime: file.type, name: file.name },
      params, byok
    );

    // 9. Sauvegarde du résultat
    const resultPath = `${user.id}/${gen.id}/result.${extForContentType(result.contentType)}`;
    await admin.storage.from("generations").upload(resultPath, result.buffer, {
      contentType: result.contentType, upsert: true,
    });

    // 10. MAJ génération + décrément quota (seulement si clé système)
    await admin.from("generations").update({
      status: "succeeded",
      source_image_path: sourcePath,
      result_image_path: resultPath,
      used_byok: result.source === "byok",
    }).eq("id", gen.id);

    const consumedQuota = result.source === "system";
    if (consumedQuota) {
      await admin.from("user_profiles")
        .update({ free_generations_used: profile.free_generations_used + 1 })
        .eq("user_id", user.id);
    }

    // 11. URL signée
    const { data: signed } = await admin.storage
      .from("generations").createSignedUrl(resultPath, 60 * 60);

    return NextResponse.json({
      id: gen.id,
      status: "succeeded",
      result_image_url: signed?.signedUrl ?? null,
      mock: result.mock,
      provider,
      source: result.source,
      quota_left: consumedQuota ? quotaLeft - 1 : quotaLeft,
    });
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : "Erreur de génération";
    await admin.from("generations").update({ status: "failed", error: message }).eq("id", gen.id);
    return NextResponse.json({ error: message, id: gen.id, status: "failed" }, { status: 500 });
  }
}
