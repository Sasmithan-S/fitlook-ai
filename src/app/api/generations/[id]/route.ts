import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";

export async function DELETE(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Non authentifié" }, { status: 401 });

  const { data: gen } = await supabase
    .from("generations").select("id, source_image_path, result_image_path")
    .eq("id", id).single();
  if (!gen) return NextResponse.json({ error: "Introuvable" }, { status: 404 });

  const admin = createServiceClient();
  const paths = [gen.source_image_path, gen.result_image_path].filter(Boolean) as string[];
  if (paths.length) await admin.storage.from("generations").remove(paths);
  await supabase.from("generations").delete().eq("id", id);

  return NextResponse.json({ ok: true });
}
