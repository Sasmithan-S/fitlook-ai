import Link from "next/link";
import { Logo } from "@/components/site/Logo";

export function Footer() {
  return (
    <footer className="border-t border-border bg-card">
      <div className="container flex flex-col gap-6 py-10 md:flex-row md:items-center md:justify-between">
        <div>
          <Logo />
          <p className="mt-2 max-w-xs text-sm text-muted-foreground">
            Photos portées réalistes par IA pour vendeurs Vinted, TikTok Shop et Etsy.
          </p>
        </div>
        <nav className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
          <Link href="/legal" className="hover:text-foreground">Mentions légales</Link>
          <Link href="/privacy" className="hover:text-foreground">Confidentialité</Link>
          <Link href="/terms" className="hover:text-foreground">CGU</Link>
          <Link href="/login" className="hover:text-foreground">Connexion</Link>
        </nav>
      </div>
      <div className="border-t border-border py-4 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} FitLook AI · Images générées par IA, à utiliser honnêtement.
      </div>
    </footer>
  );
}
