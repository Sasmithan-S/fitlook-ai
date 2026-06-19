# FitLook AI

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

## 1. Architecture

```
fitlook-ai/
├── src/
│   ├── app/
│   │   ├── (app)/                  # Espace connecté (URLs: /dashboard, /generate…)
│   │   │   ├── layout.tsx          # Garde d'auth + Sidebar
│   │   │   ├── dashboard/page.tsx
│   │   │   ├── generate/page.tsx
│   │   │   ├── history/page.tsx
│   │   │   └── settings/
│   │   │       ├── page.tsx
│   │   │       └── actions.ts      # server actions BYOK (save/remove clé)
│   │   ├── api/
│   │   │   ├── generate-image/route.ts
│   │   │   ├── generate-listing/route.ts
│   │   │   └── generations/[id]/route.ts   # DELETE
│   │   ├── auth/
│   │   │   ├── callback/route.ts   # échange code OAuth/magic link
│   │   │   └── signout/route.ts
│   │   ├── login/page.tsx
│   │   ├── legal|privacy|terms/page.tsx
│   │   ├── page.tsx                # Landing
│   │   ├── layout.tsx              # Fonts + Toaster
│   │   └── globals.css
│   ├── components/
│   │   ├── ui/                     # shadcn-style: button, card, input, select…
│   │   ├── landing/                # Hero, HowItWorks, BeforeAfter, Features, Ethics, Faq…
│   │   ├── dashboard/              # Sidebar, GenerationCard, GenerationGrid
│   │   ├── generate/               # GenerationForm, GenerationProgress
│   │   ├── settings/ByokForm.tsx
│   │   └── site/                   # Logo, LegalShell
│   └── lib/
│       ├── supabase/{client,server,admin,middleware}.ts
│       ├── providers/
│       │   ├── registry.ts         # métadonnées providers (client-safe, sans secret)
│       │   ├── keys.ts             # résolution clés système/BYOK + disponibilité
│       │   ├── image.ts            # dispatcher image (gemini/openai/fal/replicate/hf/mock)
│       │   └── text.ts             # dispatcher annonce (openai/gemini/mock)
│       ├── prompts.ts              # prompt image EN + version FR lisible
│       ├── crypto.ts               # chiffrement BYOK (map JSON par provider)
│       ├── moderation.ts           # blocklist + modération optionnelle
│       ├── ratelimit.ts            # limite en mémoire (6/min/user)
│       ├── validation.ts           # type/taille fichier
│       ├── constants.ts            # options FR (types, poses, fonds, formats…)
│       ├── data.ts                 # lectures DB côté serveur + état providers
│       └── types.ts
├── supabase/migrations/
│   ├── 0001_init.sql               # tables + trigger profil
│   ├── 0002_rls.sql                # RLS + vue my_profile (sans clé)
│   └── 0003_storage.sql            # bucket privé + policies
├── middleware.ts
├── .env.example
└── package.json
```

---

## 2. Installation

```bash
# 1. Dépendances
npm install

# 2. Variables d'environnement
cp .env.example .env.local
# puis remplis .env.local (voir section 3)

# 3. Clé de chiffrement BYOK (32 octets base64)
openssl rand -base64 32
# colle le résultat dans APP_ENCRYPTION_KEY
```

> Les primitives shadcn/ui sont **déjà dans `src/components/ui/`**. Aucune commande `npx shadcn` n'est nécessaire.

---

## 3. Variables d'environnement

| Variable | Requise | Rôle |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | ✅ | URL du projet Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | ✅ | Clé publique (client) |
| `SUPABASE_SERVICE_ROLE_KEY` | ✅ | Clé service_role — **serveur uniquement** |
| `APP_ENCRYPTION_KEY` | ✅ | Base64 32 octets — chiffre les clés BYOK |
| `NEXT_PUBLIC_SITE_URL` | ✅ | Ex. `http://localhost:3000` |
| `FREE_GENERATIONS_LIMIT` | ❌ | Défaut `3` |
| `GEMINI_API_KEY` | ❌ | Clé système Google AI Studio (recommandé) |
| `OPENAI_API_KEY` | ❌ | Clé système OpenAI |
| `FAL_KEY` | ❌ | Clé système fal.ai |
| `REPLICATE_API_TOKEN` | ❌ | Clé système Replicate |
| `HUGGINGFACE_API_KEY` | ❌ | Clé système Hugging Face |

Les modèles sont surchargeables : `GEMINI_IMAGE_MODEL`, `OPENAI_IMAGE_MODEL`, `FAL_IMAGE_MODEL`, `REPLICATE_IMAGE_MODEL`, `HUGGINGFACE_IMAGE_MODEL`, plus `GEMINI_TEXT_MODEL` / `OPENAI_TEXT_MODEL` pour les annonces.

> Renseigne **au moins une** clé image pour générer de vraies photos. Aucune clé = mode démo. Les utilisateurs peuvent aussi apporter leurs propres clés (BYOK) sans config opérateur.

---

## 4. Base de données (Supabase)

Dans le **SQL Editor** de Supabase, exécute les migrations **dans l'ordre** :

1. `supabase/migrations/0001_init.sql` — tables `user_profiles`, `generations`, `listing_outputs` + trigger de création de profil
2. `supabase/migrations/0002_rls.sql` — RLS (chaque user voit ses lignes) + vue `my_profile` (expose `has_byok` sans la clé)
3. `supabase/migrations/0003_storage.sql` — bucket privé `generations` (10 MB, jpeg/png/webp) + policies par dossier `{user_id}/…`

*(Ou via CLI : `supabase db push` après `supabase link`.)*

### Auth

- **Authentication > Providers** : active **Email** (magic link) et, si voulu, **Google**.
- **Authentication > URL Configuration** : ajoute `http://localhost:3000/auth/callback` et l'URL de prod (`https://ton-domaine/auth/callback`) dans les **Redirect URLs**.

---

## 5. Lancer en local

```bash
npm run dev
# http://localhost:3000
```

- **Sans `OPENAI_API_KEY`** → mode mock : les générations renvoient une image placeholder SVG et un listing factice. Tout le parcours UI est testable.
- **Avec une clé** → générations réelles via `gpt-image-2`.

> `gpt-image-2` nécessite une **organisation OpenAI vérifiée**. Sans vérification, l'appel image échoue : reste en mock ou utilise BYOK avec une clé vérifiée.

---

## 6. Déploiement gratuit (sans Netlify)

La base de données reste sur **Supabase** (gratuit). Tu n'héberges que l'app Next.js. Deux options 100 % gratuites :

### Option A — Vercel Hobby *(le plus simple pour Next.js)*

1. Pousse le repo sur GitHub.
2. `vercel.com` → **Add New > Project** → importe le repo (framework Next.js auto-détecté).
3. **Environment Variables** : recopie toutes les variables de `.env.local` (mets `NEXT_PUBLIC_SITE_URL` = ton domaine de prod, et garde le **même** `APP_ENCRYPTION_KEY` que partout, sinon les clés BYOK déjà chiffrées deviennent illisibles).
4. **Deploy.**
5. Supabase → **Auth > URL Configuration** → ajoute `https://ton-domaine.vercel.app/auth/callback`.

- ✅ Gratuit, fonctions jusqu'à **60 s** (la génération image a `maxDuration = 60`, ça rentre tout juste).
- ⚠️ Le plan Hobby est réservé à un usage **personnel/non commercial** (ToS Vercel). Parfait pour tester/MVP ; pour une activité génératrice de revenus, passe en Pro ou utilise l'option B.

### Option B — Render *(alternative gratuite, usage commercial autorisé)*

1. Pousse le repo sur GitHub. Le fichier **`render.yaml`** est déjà inclus.
2. `render.com` → **New > Blueprint** → sélectionne le repo → Render lit `render.yaml`.
3. Remplis les variables marquées `sync: false` dans le dashboard (les mêmes que `.env.local`).
4. **Apply / Deploy.**
5. Supabase → ajoute `https://ton-app.onrender.com/auth/callback` dans les Redirect URLs.

- ✅ Gratuit, sans carte bancaire, build Next.js auto.
- ⚠️ Le service **se met en veille après 15 min d'inactivité** → premier chargement suivant en **30-60 s** (cold start). 750 h/mois incluses. Pour supprimer la veille : plan payant (~6 $/mois) ou un cron qui ping l'URL toutes les 10 min.

> Autres pistes gratuites : Cloudflare Workers (`@opennextjs/cloudflare`) ou Koyeb — plus de configuration. Vercel ou Render couvrent 99 % des besoins ici.

### Note timeout
La route `/api/generate-image` a `maxDuration = 60`. Si un provider lent dépasse 60 s, la requête est coupée : privilégie **Gemini** (rapide) sur les offres gratuites, ou un plan payant pour des durées plus longues.

---

## 7. Notes sécurité

- Clés API (système + BYOK) **jamais exposées au client** : les clés BYOK sont chiffrées (AES-256-GCM) et la vue `my_profile` n'expose qu'un booléen `has_byok`.
- Validation upload : JPG/PNG/WebP, 10 MB max.
- Modération serveur : blocklist + `omni-moderation-latest` (si clé dispo).
- Rate limit : 6 requêtes/min/utilisateur (en mémoire — voir améliorations futures pour Upstash).
- RLS activé sur toutes les tables ; le storage est privé, accès via URLs signées (1 h).

Les pages `/legal`, `/privacy`, `/terms` contiennent des textes de départ **à faire valider juridiquement** avant lancement commercial.
