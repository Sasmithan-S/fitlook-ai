import { Camera, Wand2, FileText, Tag, History, Square } from "lucide-react";

const features = [
  { icon: Camera, title: "Photo portée réaliste", text: "Rendu type selfie miroir, pas éditorial luxe." },
  { icon: Wand2, title: "Fond propre", text: "Chambre, miroir, tapis rond ou drap au choix." },
  { icon: FileText, title: "Description Vinted", text: "Texte vendeur naturel généré automatiquement." },
  { icon: Tag, title: "Titres SEO", text: "Titres optimisés pour être trouvés dans les recherches." },
  { icon: History, title: "Historique", text: "Retrouve et réutilise toutes tes créations." },
  { icon: Square, title: "Format carré 1:1", text: "Et aussi 4:5 et 3:4 selon la plateforme." },
];

export function Features() {
  return (
    <section id="fonctionnalites" className="container py-16">
      <h2 className="font-display text-3xl font-semibold">Tout pour vendre plus vite</h2>
      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {features.map((f) => (
          <div key={f.title} className="rounded-2xl border border-border bg-card p-6 shadow-sm">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-plum-100 text-plum-700">
              <f.icon className="h-5 w-5" />
            </span>
            <h3 className="mt-4 font-medium">{f.title}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{f.text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
