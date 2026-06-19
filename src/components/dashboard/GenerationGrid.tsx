import { GenerationCard } from "./GenerationCard";
import type { Generation } from "@/lib/types";
import { Wand2 } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export function GenerationGrid({ generations }: { generations: Generation[] }) {
  if (generations.length === 0) {
    return (
      <div className="grid place-items-center rounded-2xl border border-dashed border-border bg-card/50 py-16 text-center">
        <Wand2 className="h-8 w-8 text-plum-300" />
        <p className="mt-3 font-medium">Aucune création pour l&apos;instant</p>
        <p className="mt-1 text-sm text-muted-foreground">Lance ta première génération en quelques secondes.</p>
        <Button asChild className="mt-4"><Link href="/generate">Nouvelle génération</Link></Button>
      </div>
    );
  }
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
      {generations.map((g) => <GenerationCard key={g.id} gen={g} />)}
    </div>
  );
}
