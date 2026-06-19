import { LegalShell } from "@/components/site/LegalShell";

export const metadata = { title: "CGU — FitLook AI" };

export default function TermsPage() {
  return (
    <LegalShell title="Conditions générales d'utilisation">
      <h2>Objet</h2>
      <p>FitLook AI permet de générer des photos portées par IA à partir d&apos;une photo de vêtement.</p>
      <h2>Usage honnête</h2>
      <p>Tu t&apos;engages à utiliser les images de façon honnête. Le vêtement vendu doit correspondre au vêtement réel de l&apos;annonce. Il est interdit de générer des images trompeuses, de la contrefaçon, du contenu adulte ou illégal.</p>
      <h2>Quota et BYOK</h2>
      <p>Le compte dispose d&apos;un quota gratuit. Au-delà, l&apos;utilisateur peut fournir sa propre clé OpenAI (BYOK) et reste responsable de la consommation associée.</p>
      <h2>Responsabilité</h2>
      <p>Les images sont générées automatiquement et peuvent comporter des imperfections. L&apos;utilisateur reste seul responsable du contenu de ses annonces.</p>
      <p className="text-sm text-muted-foreground">Modèle à compléter et faire valider juridiquement.</p>
    </LegalShell>
  );
}
