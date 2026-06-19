import { Header } from "@/components/landing/Header";
import { Footer } from "@/components/landing/Footer";

export function LegalShell({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <>
      <Header />
      <main className="container max-w-3xl py-16">
        <h1 className="font-display text-3xl font-semibold">{title}</h1>
        <div className="prose-sm mt-8 space-y-4 [&_h2]:mt-6 [&_h2]:font-display [&_h2]:text-lg [&_h2]:font-semibold [&_p]:text-muted-foreground">
          {children}
        </div>
      </main>
      <Footer />
    </>
  );
}
