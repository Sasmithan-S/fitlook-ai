# FitLook AI
Projet en cours 
Transforme une photo de vêtement posé à plat en photo **portée réaliste sur mannequin IA**, prête pour Vinted, TikTok Shop ou Etsy. Génère aussi le titre, la description et les hashtags de l'annonce.

> ⚠️ **Usage honnête.** L'IA aide à présenter le vêtement. L'annonce doit rester fidèle au produit réel : couleur, coupe, matière, défauts. Ne génère pas d'images trompeuses.

---

## Stack

- **Next.js** (App Router) + **TypeScript**
- **Tailwind CSS** + **shadcn/ui** (primitives incluses dans le repo, pas de CLI requise)
- **Framer Motion** (animations légères)
- **Supabase** — Auth (magic link + Google), Postgres, Storage privé
- **Multi-providers d'images IA** (au choix de l'utilisateur), serveur uniquement :
  - **Google Gemini / Nano Banana** (`gemini-2.5-flash-image`) — *recommandé*, 300 $ de crédits offerts
  - **OpenAI** (`gpt-image-2`) — très performant, payant, org vérifiée requise
  - **fal.ai** (FLUX Kontext) — crédits offerts
  - **Replicate** (FLUX Kontext) — crédits d'essai
  - **Hugging Face** (Qwen-Image-Edit) — gratuit, file d'attente (expérimental)
- **Mode MOCK** intégré : interface 100 % testable sans aucune clé
- **Mode BYOK par provider** : l'utilisateur renseigne ses propres clés (chiffrées AES-256-GCM)

## Choix du fournisseur

- L'opérateur renseigne dans `.env.local` les clés « système » qu'il possède (une ou plusieurs). Chaque clé présente débloque son fournisseur et compte dans le **quota gratuit** (`FREE_GENERATIONS_LIMIT`).
- Chaque utilisateur peut ajouter **ses propres clés** par fournisseur dans **Paramètres** (BYOK) → générations **illimitées** sur son crédit, sans toucher au quota.
- Dans l'écran **Générer**, un sélecteur « Fournisseur d'IA » liste tous les providers, indique lesquels sont disponibles, et propose d'ajouter une clé si besoin.
- Sans aucune clé → tout fonctionne en **mode démo** (image placeholder).
- La génération de **texte** (annonce Vinted) utilise OpenAI si dispo, sinon Gemini, sinon un brouillon mock.

---

## 7. Notes sécurité

- Clés API (système + BYOK) **jamais exposées au client** : les clés BYOK sont chiffrées (AES-256-GCM) et la vue `my_profile` n'expose qu'un booléen `has_byok`.
- Validation upload : JPG/PNG/WebP, 10 MB max.
- Modération serveur : blocklist + `omni-moderation-latest` (si clé dispo).
- Rate limit : 6 requêtes/min/utilisateur (en mémoire — voir améliorations futures pour Upstash).
- RLS activé sur toutes les tables ; le storage est privé, accès via URLs signées (1 h).

Les pages `/legal`, `/privacy`, `/terms` contiennent des textes de départ **à faire valider juridiquement** avant lancement commercial.
