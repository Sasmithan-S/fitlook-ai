import Link from "next/link";
import { getMyProfile, getMyGenerations } from "@/lib/data";
import { GenerationGrid } from "@/components/dashboard/GenerationGrid";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Wand2, Sparkles, Infinity as InfinityIcon } from "lucide-react";

export default async function DashboardPage() {
  const [profile, generations] = await Promise.all([getMyProfile(), getMyGenerations(12)]);
  const left = profile ? profile.free_generations_limit - profile.free_generations_used : 0;
  const byok = profile?.has_byok;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-semibold">Bienvenue 👋</h1>
          <p className="text-muted-foreground">Prêt à créer une photo portée ?</p>
        </div>
        <Button asChild size="lg"><Link href="/generate"><Wand2 className="h-4 w-4" /> Nouvelle génération</Link></Button>
      </div>

      <Card className="bg-gradient-to-br from-plum-50 to-card">
        <CardContent className="flex items-center gap-4 p-6">
          <span className="grid h-12 w-12 place-items-center rounded-xl bg-plum-100 text-plum-700">
            {byok ? <InfinityIcon className="h-6 w-6" /> : <Sparkles className="h-6 w-6" />}
          </span>
          <div>
            {byok ? (
              <>
                <p className="font-medium">Clé OpenAI active (BYOK)</p>
                <p className="text-sm text-muted-foreground">Générations illimitées avec ton propre crédit.</p>
              </>
            ) : (
              <>
                <p className="font-medium">{left} génération{left > 1 ? "s" : ""} gratuite{left > 1 ? "s" : ""} restante{left > 1 ? "s" : ""}</p>
                <p className="text-sm text-muted-foreground">
                  À court ? <Link href="/settings" className="text-plum-700 underline">Ajoute ta clé OpenAI</Link> pour continuer.
                </p>
              </>
            )}
          </div>
        </CardContent>
      </Card>

      <div>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold">Tes dernières créations</h2>
          <Link href="/history" className="text-sm text-plum-700 hover:underline">Tout voir</Link>
        </div>
        <GenerationGrid generations={generations} />
      </div>
    </div>
  );
}
