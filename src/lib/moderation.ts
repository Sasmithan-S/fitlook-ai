import OpenAI from "openai";

// Filtre basique d'instructions personnalisées : bloque les détournements évidents
// (contrefaçon, contenu adulte, tromperie). Complété par l'API moderation OpenAI si dispo.
const BLOCKLIST = [
  "contrefa", "fake brand", "faux logo", "replica", "réplique",
  "nude", "naked", "nu ", "porn", "sexuel", "explicit",
  "mineur", "enfant nu", "child",
];

export interface ModerationResult { allowed: boolean; reason?: string }

export async function moderateInstructions(text: string): Promise<ModerationResult> {
  const lower = text.toLowerCase();
  const hit = BLOCKLIST.find((w) => lower.includes(w));
  if (hit) return { allowed: false, reason: "Instruction non autorisée (contrefaçon ou contenu interdit)." };

  // Modération OpenAI optionnelle (best-effort, n'échoue jamais bloquant).
  const key = process.env.OPENAI_API_KEY;
  if (key && text.trim().length > 0) {
    try {
      const openai = new OpenAI({ apiKey: key });
      const res = await openai.moderations.create({ model: "omni-moderation-latest", input: text });
      if (res.results[0]?.flagged) {
        return { allowed: false, reason: "Contenu signalé par la modération." };
      }
    } catch {
      /* tolérant : on n'empêche pas la génération si la modération est indisponible */
    }
  }
  return { allowed: true };
}
