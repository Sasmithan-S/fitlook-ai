import { getMyProfile, getProviderState } from "@/lib/data";
import { ByokForm } from "@/components/settings/ByokForm";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default async function SettingsPage() {
  const [profile, state] = await Promise.all([getMyProfile(), getProviderState()]);
  const hasAnyByok = state.byokIds.length > 0;

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold">Paramètres</h1>
        <p className="text-muted-foreground">Gère ton quota et tes clés API par fournisseur.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Quota gratuit</CardTitle>
          <CardDescription>
            {hasAnyByok
              ? "Tu as au moins une clé personnelle : générations illimitées avec ces fournisseurs (ton crédit)."
              : `${(profile?.free_generations_limit ?? 0) - (profile?.free_generations_used ?? 0)} génération(s) gratuite(s) restante(s) sur ${profile?.free_generations_limit ?? 0} (via la clé système).`}
          </CardDescription>
        </CardHeader>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Fournisseurs d&apos;images (BYOK)</CardTitle>
          <CardDescription>
            Ajoute ta propre clé pour chaque fournisseur que tu veux utiliser. Une clé personnelle = générations illimitées sur ton crédit, sans toucher au quota gratuit.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ByokForm activeIds={state.byokIds} />
        </CardContent>
      </Card>
    </div>
  );
}
