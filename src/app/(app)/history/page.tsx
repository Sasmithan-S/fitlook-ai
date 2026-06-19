import { getMyGenerations } from "@/lib/data";
import { GenerationGrid } from "@/components/dashboard/GenerationGrid";

export default async function HistoryPage() {
  const generations = await getMyGenerations(100);
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold">Historique</h1>
        <p className="text-muted-foreground">{generations.length} création{generations.length > 1 ? "s" : ""}.</p>
      </div>
      <GenerationGrid generations={generations} />
    </div>
  );
}
