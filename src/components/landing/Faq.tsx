const qa = [
  { q: "Est-ce que le vêtement reste fidèle à l'original ?", a: "Oui. Le prompt force la préservation de la couleur, la coupe, les motifs et les détails. Tu peux ajouter des consignes (ex : garder les pois blancs)." },
  { q: "C'est gratuit ?", a: "3 générations offertes par compte. Ensuite, tu peux renseigner ta propre clé OpenAI (BYOK) pour générer avec ton crédit, ou passer à un plan payant plus tard." },
  { q: "Mes images sont-elles privées ?", a: "Oui. Chaque utilisateur n'accède qu'à ses propres images, stockées dans un espace privé et sécurisé." },
  { q: "Puis-je cacher le visage du mannequin ?", a: "Oui : visage caché par téléphone (selfie miroir) ou cadrage sans visage visible." },
  { q: "Quels formats puis-je télécharger ?", a: "1:1 (Vinted/TikTok), 4:5 et 3:4." },
];

export function Faq() {
  return (
    <section id="faq" className="container py-16">
      <h2 className="font-display text-3xl font-semibold">Questions fréquentes</h2>
      <div className="mt-8 divide-y divide-border rounded-2xl border border-border bg-card">
        {qa.map((item) => (
          <details key={item.q} className="group p-5">
            <summary className="cursor-pointer list-none font-medium marker:hidden">
              <span className="flex items-center justify-between">
                {item.q}
                <span className="text-plum-400 transition-transform group-open:rotate-45">+</span>
              </span>
            </summary>
            <p className="mt-2 text-sm text-muted-foreground">{item.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
