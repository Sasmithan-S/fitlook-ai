import { ShieldCheck } from "lucide-react";

export function Ethics() {
  return (
    <section className="container py-12">
      <div className="rounded-2xl border border-plum-200 bg-plum-50 p-8">
        <div className="flex items-start gap-4">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-plum-100 text-plum-700">
            <ShieldCheck className="h-6 w-6" />
          </span>
          <div>
            <h2 className="font-display text-xl font-semibold text-plum-800">Une aide à présenter, pas à tromper</h2>
            <p className="mt-2 max-w-2xl text-sm text-plum-900/80">
              L&apos;IA aide à présenter le vêtement, mais l&apos;annonce doit rester fidèle au produit réel.
              Les images sont générées par IA et doivent être utilisées honnêtement : le vêtement réel doit
              correspondre à l&apos;annonce. Ne génère pas d&apos;images trompeuses.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
