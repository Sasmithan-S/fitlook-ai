import { LegalShell } from "@/components/site/LegalShell";

export const metadata = { title: "Confidentialité — FitLook AI" };

export default function PrivacyPage() {
  return (
    <LegalShell title="Politique de confidentialité">
      <h2>Données collectées</h2>
      <p>Email (authentification), images uploadées et générées, paramètres de génération, et éventuellement une clé API OpenAI chiffrée si tu choisis le mode BYOK.</p>
      <h2>Usage</h2>
      <p>Les images servent uniquement à produire ta photo portée. Les clés API sont chiffrées (AES-256-GCM) et ne sont jamais renvoyées au navigateur ni partagées.</p>
      <h2>Sous-traitants</h2>
      <p>Supabase (auth, base de données, stockage), Vercel (hébergement), OpenAI (génération, lorsque tu fournis une clé ou utilises le quota gratuit).</p>
      <h2>Conservation et suppression</h2>
      <p>Tu peux supprimer tes générations à tout moment depuis l&apos;historique. La suppression efface la ligne et les fichiers associés.</p>
      <h2>Tes droits</h2>
      <p>Accès, rectification, suppression (RGPD). Contact : [email].</p>
      <p className="text-sm text-muted-foreground">Modèle à compléter et faire valider juridiquement.</p>
    </LegalShell>
  );
}
