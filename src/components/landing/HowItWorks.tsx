import { Upload, SlidersHorizontal, Download } from "lucide-react";

const steps = [
  { icon: Upload, title: "Upload ta photo du vêtement", text: "JPG, PNG ou WebP, posé à plat sur un fond neutre." },
  { icon: SlidersHorizontal, title: "Choisis mannequin, fond et style", text: "Silhouette, pose, fond, format : tout est paramétrable." },
  { icon: Download, title: "Télécharge ta photo portée IA", text: "Image prête à publier sur tes annonces." },
];

export function HowItWorks() {
  return (
    <section id="comment" className="container py-16">
      <h2 className="font-display text-3xl font-semibold">Comment ça marche</h2>
      <p className="mt-2 text-muted-foreground">Trois étapes, moins d&apos;une minute.</p>
      <div className="mt-10 grid gap-6 md:grid-cols-3">
        {steps.map((s, i) => (
          <div key={s.title} className="rounded-2xl border border-border bg-card p-6 shadow-sm">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-plum-100 text-plum-700">
                <s.icon className="h-5 w-5" />
              </span>
              <span className="font-display text-2xl text-plum-300">{i + 1}</span>
            </div>
            <h3 className="mt-4 font-medium">{s.title}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{s.text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
