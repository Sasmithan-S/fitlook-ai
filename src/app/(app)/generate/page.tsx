import { getMyProfile, getProviderState } from "@/lib/data";
import { GenerationForm } from "@/components/generate/GenerationForm";

export default async function GeneratePage() {
  const [profile, state] = await Promise.all([getMyProfile(), getProviderState()]);
  const freeLeft = profile ? profile.free_generations_limit - profile.free_generations_used : 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold">Nouvelle génération</h1>
        <p className="text-muted-foreground">Choisis ton fournisseur d&apos;IA, upload, paramètre, génère.</p>
      </div>
      <GenerationForm
        providers={state.providers}
        defaultProvider={state.defaultProvider}
        freeLeft={freeLeft}
      />
    </div>
  );
}
