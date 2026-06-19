const examples = [
  { label: "Top", from: "from-rose-100 to-rose-200", to: "from-plum-200 to-plum-400" },
  { label: "Robe", from: "from-sky-100 to-sky-200", to: "from-plum-300 to-plum-500" },
  { label: "Jupe", from: "from-amber-100 to-amber-200", to: "from-plum-200 to-plum-500" },
];

export function BeforeAfter() {
  return (
    <section id="avant-apres" className="bg-plum-50/50 py-16">
      <div className="container">
        <h2 className="font-display text-3xl font-semibold">Avant / après</h2>
        <p className="mt-2 text-muted-foreground">Le vêtement reste fidèle. Seule la mise en scène change.</p>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {examples.map((e) => (
            <div key={e.label} className="rounded-2xl border border-border bg-card p-4 shadow-sm">
              <div className="grid grid-cols-2 gap-3">
                <div className={`aspect-[3/4] rounded-xl bg-gradient-to-br ${e.from}`} />
                <div className={`aspect-[3/4] rounded-xl bg-gradient-to-br ${e.to}`} />
              </div>
              <div className="mt-3 flex justify-between text-xs text-muted-foreground">
                <span>Posé · {e.label}</span><span className="font-medium text-plum-700">Porté IA</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
