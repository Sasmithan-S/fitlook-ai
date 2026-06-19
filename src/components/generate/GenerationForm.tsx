"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { GenerationProgress } from "./GenerationProgress";
import {
  GARMENT_TYPES, SIZES, MODEL_STYLES, POSES, BACKGROUNDS, FORMATS,
  ACCEPTED_MIME, MAX_FILE_BYTES,
} from "@/lib/constants";
import type { GenerationParams, ListingOutput } from "@/lib/types";
import type { ProviderAvailability } from "@/lib/providers/keys";
import type { ProviderId } from "@/lib/providers/registry";
import { Upload, Download, FileText, Sparkles, Settings2 } from "lucide-react";

type Listing = Omit<ListingOutput, "id" | "user_id" | "generation_id" | "created_at">;

function defaults(provider: ProviderId): GenerationParams {
  return {
    provider,
    garmentType: "top", mainColor: "", size: "M", modelStyle: "natural",
    pose: "mirror-front", background: "white-room", format: "1024x1024", customInstructions: "",
  };
}

export function GenerationForm({
  providers, defaultProvider, freeLeft,
}: {
  providers: ProviderAvailability[];
  defaultProvider: ProviderId;
  freeLeft: number;
}) {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [params, setParams] = useState<GenerationParams>(defaults(defaultProvider));
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ url: string; mock: boolean } | null>(null);
  const [listing, setListing] = useState<Listing | null>(null);
  const [listingLoading, setListingLoading] = useState(false);
  const [generationId, setGenerationId] = useState<string | null>(null);

  const current = useMemo(
    () => providers.find((p) => p.id === params.provider),
    [providers, params.provider]
  );

  useEffect(() => {
    const reuse = sessionStorage.getItem("fitlook:reuse");
    if (reuse) {
      try { setParams((prev) => ({ ...defaults(prev.provider as ProviderId), ...JSON.parse(reuse) })); } catch {}
      sessionStorage.removeItem("fitlook:reuse");
    }
  }, []);

  function set<K extends keyof GenerationParams>(key: K, value: GenerationParams[K]) {
    setParams((p) => ({ ...p, [key]: value }));
  }

  function onPick(f: File | null) {
    if (!f) return;
    if (!ACCEPTED_MIME.includes(f.type)) return toast.error("Format non supporté (JPG, PNG, WebP).");
    if (f.size > MAX_FILE_BYTES) return toast.error("Fichier trop lourd (10 Mo max).");
    setFile(f);
    setPreview(URL.createObjectURL(f));
  }

  async function generate() {
    if (!file) return toast.error("Ajoute une photo du vêtement.");
    setLoading(true); setResult(null); setListing(null);
    try {
      const fd = new FormData();
      fd.append("image", file);
      fd.append("params", JSON.stringify(params));
      const res = await fetch("/api/generate-image", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Erreur de génération");
      setResult({ url: data.result_image_url, mock: data.mock });
      setGenerationId(data.id);
      if (data.mock) toast.info("Mode démo : image factice (aucune clé pour ce fournisseur).");
      else toast.success("Photo générée !");
      router.refresh();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Erreur");
    } finally {
      setLoading(false);
    }
  }

  async function generateListing() {
    setListingLoading(true);
    try {
      const res = await fetch("/api/generate-listing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ params, generationId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setListing(data);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Erreur");
    } finally {
      setListingLoading(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_minmax(320px,420px)]">
      <Card>
        <CardContent className="space-y-6 p-6">
          {/* Choix du fournisseur IA */}
          <div className="space-y-2">
            <Label>Fournisseur d&apos;IA</Label>
            <Select value={params.provider} onChange={(e) => set("provider", e.target.value)}>
              {providers.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label} · {p.tier}{p.available || p.id === "mock" ? "" : " — clé manquante"}
                </option>
              ))}
            </Select>
            {current && (
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="text-muted-foreground">{current.tagline}</span>
                {!current.available && current.id !== "mock" && (
                  <Link href="/settings" className="inline-flex items-center gap-1 text-plum-600 hover:underline">
                    <Settings2 className="h-3 w-3" /> Ajouter ma clé
                  </Link>
                )}
                {current.source === "system" && (
                  <Badge variant="warning">{freeLeft} gratuite(s)</Badge>
                )}
                {current.source === "byok" && <Badge variant="success">ta clé · illimité</Badge>}
              </div>
            )}
            {current?.note && <p className="text-xs text-amber-600">{current.note}</p>}
          </div>

          {/* Upload */}
          <div className="space-y-2">
            <Label>Photo du vêtement (posé à plat)</Label>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="flex aspect-video w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-border bg-muted/40 text-muted-foreground transition-colors hover:border-plum-300"
            >
              {preview ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={preview} alt="Aperçu" className="h-full w-full rounded-xl object-contain p-2" />
              ) : (
                <><Upload className="h-6 w-6" /><span className="text-sm">Clique pour choisir une image (JPG, PNG, WebP · 10 Mo max)</span></>
              )}
            </button>
            <input
              ref={fileRef} type="file" accept={ACCEPTED_MIME.join(",")} className="hidden"
              onChange={(e) => onPick(e.target.files?.[0] ?? null)}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Type de vêtement">
              <Select value={params.garmentType} onChange={(e) => set("garmentType", e.target.value)}>
                {GARMENT_TYPES.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </Select>
            </Field>
            <Field label="Couleur principale">
              <Input placeholder="ex : violet" value={params.mainColor} onChange={(e) => set("mainColor", e.target.value)} />
            </Field>
            <Field label="Taille">
              <Select value={params.size} onChange={(e) => set("size", e.target.value)}>
                {SIZES.map((s) => <option key={s} value={s}>{s}</option>)}
              </Select>
            </Field>
            <Field label="Style mannequin">
              <Select value={params.modelStyle} onChange={(e) => set("modelStyle", e.target.value)}>
                {MODEL_STYLES.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </Select>
            </Field>
            <Field label="Pose">
              <Select value={params.pose} onChange={(e) => set("pose", e.target.value)}>
                {POSES.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </Select>
            </Field>
            <Field label="Fond">
              <Select value={params.background} onChange={(e) => set("background", e.target.value)}>
                {BACKGROUNDS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </Select>
            </Field>
            <Field label="Format" className="sm:col-span-2">
              <Select value={params.format} onChange={(e) => set("format", e.target.value)}>
                {FORMATS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </Select>
            </Field>
          </div>

          <Field label="Instructions personnalisées (optionnel)">
            <Textarea
              placeholder="ex : garder exactement les pois blancs, ne pas modifier la coupe, cacher le visage avec un téléphone, lumière naturelle"
              value={params.customInstructions}
              onChange={(e) => set("customInstructions", e.target.value)}
            />
          </Field>

          <p className="rounded-xl bg-plum-50 p-3 text-xs text-plum-800">
            Ne génère pas d&apos;images trompeuses : le vêtement vendu doit correspondre au vêtement réel.
          </p>

          <Button size="lg" className="w-full" onClick={generate} disabled={loading}>
            <Sparkles className="h-4 w-4" /> Générer
          </Button>
        </CardContent>
      </Card>

      <div className="space-y-4">
        {loading && <GenerationProgress />}

        {result && !loading && (
          <Card>
            <CardContent className="space-y-3 p-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={result.url} alt="Résultat" className="w-full rounded-xl border border-border" />
              {result.mock && <p className="text-center text-xs text-amber-600">Aperçu mock (sans clé API).</p>}
              <div className="grid grid-cols-2 gap-2">
                <Button asChild variant="outline"><a href={result.url} download target="_blank" rel="noreferrer"><Download className="h-4 w-4" /> Télécharger</a></Button>
                <Button variant="secondary" onClick={generateListing} disabled={listingLoading}>
                  <FileText className="h-4 w-4" /> {listingLoading ? "…" : "Générer l'annonce"}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {listing && (
          <Card>
            <CardContent className="space-y-3 p-4 text-sm">
              <div><span className="text-xs text-muted-foreground">Titre</span><p className="font-medium">{listing.title}</p></div>
              <div><span className="text-xs text-muted-foreground">Description</span><p>{listing.description}</p></div>
              <div className="flex flex-wrap gap-1.5">{listing.hashtags.map((h) => <span key={h} className="rounded-full bg-plum-100 px-2 py-0.5 text-xs text-plum-700">#{h}</span>)}</div>
              <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground">
                <span>Catégorie : {listing.category}</span>
                <span>Prix conseillé : {listing.suggested_price}</span>
                <span>État : {listing.condition}</span>
              </div>
              <p className="rounded-lg bg-muted p-2 text-xs text-muted-foreground">💡 {listing.photo_tips}</p>
            </CardContent>
          </Card>
        )}

        {!loading && !result && (
          <Card><CardContent className="grid place-items-center gap-2 p-10 text-center text-muted-foreground">
            <Sparkles className="h-7 w-7 text-plum-300" />
            <p className="text-sm">Ton image portée s&apos;affichera ici.</p>
          </CardContent></Card>
        )}
      </div>
    </div>
  );
}

function Field({ label, children, className }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={`space-y-1.5 ${className ?? ""}`}>
      <Label>{label}</Label>
      {children}
    </div>
  );
}
