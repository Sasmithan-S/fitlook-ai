"use client";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Check, Loader2 } from "lucide-react";

const STEPS = [
  "Analyse du vêtement…",
  "Préservation des détails…",
  "Création de la photo portée…",
  "Finalisation de l'image…",
];

// Progression "esthétique" : avance jusqu'à l'avant-dernière étape tant que la requête tourne.
export function GenerationProgress() {
  const [active, setActive] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setActive((a) => Math.min(a + 1, STEPS.length - 2)), 1600);
    return () => clearInterval(t);
  }, []);
  return (
    <div className="space-y-3 rounded-2xl border border-border bg-card p-6">
      {STEPS.map((label, i) => (
        <div key={label} className="flex items-center gap-3 text-sm">
          {i < active ? (
            <Check className="h-4 w-4 text-green-600" />
          ) : i === active ? (
            <Loader2 className="h-4 w-4 animate-spin text-plum-600" />
          ) : (
            <span className="h-4 w-4 rounded-full border border-border" />
          )}
          <span className={i <= active ? "text-foreground" : "text-muted-foreground"}>{label}</span>
        </div>
      ))}
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
        <motion.div
          className="h-full bg-plum-500"
          initial={{ width: "8%" }}
          animate={{ width: `${((active + 1) / STEPS.length) * 100}%` }}
          transition={{ duration: 0.6 }}
        />
      </div>
    </div>
  );
}
