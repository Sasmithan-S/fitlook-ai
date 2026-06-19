"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { saveApiKey, removeApiKey } from "@/app/(app)/settings/actions";
import { BYOK_PROVIDERS } from "@/lib/providers/registry";
import { KeyRound, ShieldCheck, Trash2, ExternalLink } from "lucide-react";

const TIER_VARIANT: Record<string, "success" | "warning" | "muted" | "default"> = {
  "gratuit": "success",
  "crédits offerts": "default",
  "payant": "warning",
  "démo": "muted",
};

export function ByokForm({ activeIds }: { activeIds: string[] }) {
  return (
    <div className="space-y-3">
      {BYOK_PROVIDERS.map((p) => (
        <ProviderRow
          key={p.id}
          id={p.id}
          label={p.label}
          tagline={p.tagline}
          tier={p.tier}
          badge={p.badge}
          note={p.note}
          keyHint={p.keyHint}
          signupUrl={p.signupUrl}
          active={activeIds.includes(p.id)}
        />
      ))}
    </div>
  );
}

function ProviderRow(props: {
  id: string; label: string; tagline: string; tier: string;
  badge?: string; note?: string; keyHint: string; signupUrl: string; active: boolean;
}) {
  const [value, setValue] = useState("");
  const [open, setOpen] = useState(false);
  const [pending, start] = useTransition();

  function save() {
    if (!value.trim()) return toast.error("Colle ta clé.");
    const fd = new FormData();
    fd.append("provider", props.id);
    fd.append("apiKey", value);
    start(async () => {
      const r = await saveApiKey(fd);
      if (r?.error) toast.error(r.error);
      else { toast.success("Clé enregistrée et chiffrée."); setValue(""); setOpen(false); }
    });
  }

  function remove() {
    const fd = new FormData();
    fd.append("provider", props.id);
    start(async () => {
      const r = await removeApiKey(fd);
      if (r?.error) toast.error(r.error);
      else toast.success("Clé supprimée.");
    });
  }

  return (
    <div className="rounded-xl border border-border p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="font-medium">{props.label}</span>
          <Badge variant={TIER_VARIANT[props.tier] ?? "muted"}>{props.tier}</Badge>
          {props.badge && <Badge variant="default">{props.badge}</Badge>}
          {props.active && (
            <span className="flex items-center gap-1 text-xs text-green-700">
              <ShieldCheck className="h-3.5 w-3.5" /> clé active
            </span>
          )}
        </div>
        {props.active ? (
          <Button variant="ghost" size="sm" onClick={remove} disabled={pending}>
            <Trash2 className="h-4 w-4 text-destructive" /> Retirer
          </Button>
        ) : (
          <Button variant="outline" size="sm" onClick={() => setOpen((o) => !o)}>
            <KeyRound className="h-4 w-4" /> {open ? "Annuler" : "Ajouter une clé"}
          </Button>
        )}
      </div>

      <p className="mt-1 text-xs text-muted-foreground">{props.tagline}</p>
      {props.note && <p className="mt-1 text-xs text-amber-600">{props.note}</p>}

      {open && !props.active && (
        <div className="mt-3 space-y-2">
          <div className="flex gap-2">
            <Input
              type="password" placeholder={props.keyHint}
              value={value} onChange={(e) => setValue(e.target.value)}
            />
            <Button onClick={save} disabled={pending}>Enregistrer</Button>
          </div>
          {props.signupUrl && (
            <a href={props.signupUrl} target="_blank" rel="noreferrer"
               className="inline-flex items-center gap-1 text-xs text-plum-600 hover:underline">
              Obtenir une clé <ExternalLink className="h-3 w-3" />
            </a>
          )}
          <p className="text-xs text-muted-foreground">
            Chiffrée côté serveur (AES-256-GCM), jamais renvoyée au navigateur.
          </p>
        </div>
      )}
    </div>
  );
}
