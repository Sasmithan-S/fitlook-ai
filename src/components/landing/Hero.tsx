"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Sparkles } from "lucide-react";

export function Hero() {
  return (
    <section className="container grid gap-10 py-16 md:grid-cols-2 md:py-24">
      <motion.div
        initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
        className="flex flex-col justify-center"
      >
        <span className="mb-4 inline-flex w-fit items-center gap-1.5 rounded-full bg-plum-100 px-3 py-1 text-xs font-medium text-plum-700">
          <Sparkles className="h-3.5 w-3.5" /> Photo posée → photo portée en quelques secondes
        </span>
        <h1 className="font-display text-4xl font-semibold leading-tight md:text-5xl">
          Transforme tes photos de vêtements en photos portées réalistes
        </h1>
        <p className="mt-5 max-w-md text-lg text-muted-foreground">
          Upload ton vêtement, choisis un style de mannequin, génère une photo prête pour Vinted,
          TikTok Shop ou Etsy.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button asChild size="lg"><Link href="/login">Générer gratuitement</Link></Button>
          <Button asChild size="lg" variant="outline"><a href="#avant-apres">Voir un exemple</a></Button>
        </div>
        <p className="mt-4 text-xs text-muted-foreground">3 générations offertes · sans carte bancaire</p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5, delay: 0.1 }}
        className="grid grid-cols-2 gap-4"
      >
        <div className="rounded-2xl border border-border bg-card p-3 shadow-sm">
          <div className="aspect-square rounded-xl bg-gradient-to-br from-plum-50 to-plum-100" />
          <p className="mt-2 text-center text-xs text-muted-foreground">Photo posée à plat</p>
        </div>
        <div className="mt-8 rounded-2xl border border-border bg-card p-3 shadow-sm">
          <div className="aspect-square rounded-xl bg-gradient-to-br from-plum-200 to-plum-400" />
          <p className="mt-2 text-center text-xs font-medium text-plum-700">Photo portée IA</p>
        </div>
      </motion.div>
    </section>
  );
}
