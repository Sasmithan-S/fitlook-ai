"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Download, Trash2, RotateCcw } from "lucide-react";
import { formatDate } from "@/lib/utils";
import type { Generation, GenerationStatus } from "@/lib/types";

const STATUS: Record<GenerationStatus, { label: string; variant: "success" | "warning" | "error" | "muted" }> = {
  succeeded: { label: "Réussi", variant: "success" },
  processing: { label: "En cours", variant: "warning" },
  pending: { label: "En attente", variant: "muted" },
  failed: { label: "Erreur", variant: "error" },
};

export function GenerationCard({ gen }: { gen: Generation }) {
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);
  const s = STATUS[gen.status];

  async function remove() {
    if (!confirm("Supprimer cette génération ?")) return;
    setDeleting(true);
    const res = await fetch(`/api/generations/${gen.id}`, { method: "DELETE" });
    setDeleting(false);
    if (res.ok) { toast.success("Supprimé"); router.refresh(); }
    else toast.error("Suppression impossible");
  }

  function reuse() {
    sessionStorage.setItem("fitlook:reuse", JSON.stringify(gen.params));
    router.push("/generate");
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
      <div className="relative aspect-square bg-plum-50">
        {gen.result_image_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={gen.result_image_url} alt="Génération" className="h-full w-full object-cover" />
        ) : (
          <div className="grid h-full place-items-center text-sm text-muted-foreground">
            {gen.status === "failed" ? "Échec" : "…"}
          </div>
        )}
        <Badge variant={s.variant} className="absolute left-2 top-2">{s.label}</Badge>
      </div>
      <div className="flex items-center justify-between p-3">
        <span className="text-xs text-muted-foreground">{formatDate(gen.created_at)}</span>
        <div className="flex gap-1">
          {gen.result_image_url && (
            <Button asChild size="icon" variant="ghost" title="Télécharger">
              <a href={gen.result_image_url} download target="_blank" rel="noreferrer"><Download className="h-4 w-4" /></a>
            </Button>
          )}
          <Button size="icon" variant="ghost" title="Réutiliser les paramètres" onClick={reuse}>
            <RotateCcw className="h-4 w-4" />
          </Button>
          <Button size="icon" variant="ghost" title="Supprimer" onClick={remove} disabled={deleting}>
            <Trash2 className="h-4 w-4 text-destructive" />
          </Button>
        </div>
      </div>
    </div>
  );
}
