import { LegalShell } from "@/components/site/LegalShell";

export const metadata = { title: "Mentions légales — FitLook AI" };

export default function LegalPage() {
  return (
    <LegalShell title="Mentions légales">
      <p><strong>Éditeur :</strong> FitLook AI — [Raison sociale], [adresse], [SIREN]. Contact : [email].</p>
      <p><strong>Directeur de la publication :</strong> [Nom].</p>
      <p><strong>Hébergement :</strong> Vercel Inc. et Supabase Inc.</p>
      <p><strong>Nature du service :</strong> outil de génération d&apos;images par intelligence artificielle destiné à présenter des vêtements d&apos;occasion sur des plateformes de revente.</p>
      <p className="text-sm text-muted-foreground">Modèle de document à compléter et faire valider juridiquement avant mise en production.</p>
    </LegalShell>
  );
}
