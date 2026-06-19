import Link from "next/link";
import { Logo } from "@/components/site/Logo";
import { Button } from "@/components/ui/button";

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur">
      <div className="container flex h-16 items-center justify-between">
        <Logo />
        <nav className="hidden items-center gap-7 text-sm text-muted-foreground md:flex">
          <a href="#comment" className="hover:text-foreground">Comment ça marche</a>
          <a href="#fonctionnalites" className="hover:text-foreground">Fonctionnalités</a>
          <a href="#faq" className="hover:text-foreground">FAQ</a>
        </nav>
        <div className="flex items-center gap-2">
          <Button asChild variant="ghost" size="sm"><Link href="/login">Connexion</Link></Button>
          <Button asChild size="sm"><Link href="/login">Générer gratuitement</Link></Button>
        </div>
      </div>
    </header>
  );
}
