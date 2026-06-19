# Checklist de tests & améliorations futures

## J. Checklist de tests

### Setup
- [ ] `npm install` sans erreur
- [ ] `.env.local` rempli, `APP_ENCRYPTION_KEY` généré via `openssl rand -base64 32`
- [ ] Migrations `0001 → 0002 → 0003` exécutées sans erreur
- [ ] Bucket `generations` visible et **privé** dans Supabase Storage
- [ ] `npm run dev` démarre sur `http://localhost:3000`

### Landing (`/`)
- [ ] Hero, Comment ça marche, Avant/Après, Fonctionnalités, Éthique, FAQ, Footer s'affichent
- [ ] CTA « Générer gratuitement » → `/login` (ou `/generate` si connecté)
- [ ] Lien « Voir un exemple » scrolle vers `#avant-apres`
- [ ] Responsive mobile OK (header, sections, footer)

### Auth
- [ ] Magic link email reçu et connexion réussie → redirection `/dashboard`
- [ ] Google OAuth (si activé) fonctionne
- [ ] Accès direct à `/dashboard` sans session → redirigé vers `/login`
- [ ] Déconnexion (Sidebar) → retour `/` et session effacée
- [ ] Un profil est auto-créé en base à la 1ʳᵉ connexion (trigger)

### Dashboard (`/dashboard`)
- [ ] Quota restant affiché (ex. « 3 générations restantes »)
- [ ] Si BYOK actif → état « illimité / via ta clé »
- [ ] Grille d'historique récent (vide = état vide propre)

### Génération (`/generate`) — MODE MOCK (sans clé)
- [ ] Upload JPG/PNG/WebP → aperçu affiché
- [ ] Refus d'un fichier > 10 MB ou format non supporté (message clair)
- [ ] Tous les selects fonctionnent (type, taille, style, pose, fond, format)
- [ ] Champ instructions personnalisées pris en compte
- [ ] Progression animée : Analyse → Préservation → Création → Finalisation
- [ ] Résultat : image placeholder + badge « mock »
- [ ] Bouton télécharger fonctionne
- [ ] « Générer l'annonce » → titre/description/hashtags/prix mock affichés

### Génération — MODE RÉEL (avec clé vérifiée)
- [ ] Image portée générée et stockée (Storage `{user_id}/{generation_id}/result.png`)
- [ ] Source uploadée et stockée
- [ ] Génération enregistrée en base avec statut `succeeded`
- [ ] Quota décrémenté (uniquement si **pas** BYOK)
- [ ] Erreur OpenAI → statut `failed` + message propre (pas de crash)

### Quota & BYOK
- [ ] Après 3 générations gratuites → 402 / blocage + invitation à passer en BYOK
- [ ] `/settings` : saisie clé OpenAI → sauvegardée chiffrée (vérifier en base : `api_key_encrypted` non lisible)
- [ ] Avec BYOK : générations illimitées, quota non décrémenté
- [ ] Suppression de la clé BYOK fonctionne
- [ ] La vue `my_profile` n'expose **jamais** `api_key_encrypted` (seulement `has_byok`)

### Historique (`/history`)
- [ ] Liste les générations de l'utilisateur
- [ ] Bouton supprimer → ligne + fichiers Storage supprimés
- [ ] Bouton « réutiliser » → pré-remplit le formulaire `/generate`
- [ ] Un user ne voit pas les générations d'un autre (tester avec 2 comptes)

### Sécurité
- [ ] Appel `/api/generate-image` sans session → 401
- [ ] Rate limit : > 6 requêtes/min → 429
- [ ] Clé service_role absente des bundles client (recherche dans le code source navigateur)
- [ ] URLs Storage signées expirent (≈ 1 h)

### Déploiement
- [ ] Build Vercel réussi
- [ ] Variables d'env présentes en prod (dont `APP_ENCRYPTION_KEY` identique)
- [ ] Redirect URL `/auth/callback` ajoutée dans Supabase pour le domaine de prod
- [ ] Parcours complet rejoué en prod (login → génération mock → annonce)

---

## K. Améliorations futures

**Produit**
- Plans payants (Stripe) : crédits ou abonnement, au lieu du seul BYOK
- Génération multi-images (plusieurs poses/fonds en un clic)
- Édition guidée : régénérer en gardant le même mannequin
- Galerie publique d'exemples (opt-in) + templates de fonds
- Export direct vers Vinted/TikTok Shop (brouillon d'annonce)
- Watermark optionnel « photo générée par IA » pour la transparence

**IA / qualité**
- Comparateur avant/après superposé pour vérifier la fidélité du vêtement
- Détection automatique du type de vêtement et de la couleur dominante (pré-remplissage)
- Score de fidélité (embedding image source vs résultat) + alerte si dérive
- Support de plusieurs fournisseurs d'images (fallback si `gpt-image-2` indispo)
- Compatibilité **ChatGPT Apps SDK** (architecture déjà isolée côté serveur)

**Technique / scalabilité**
- File d'attente + jobs asynchrones (générations longues) au lieu d'attente synchrone
- Rate limit distribué via **Upstash Redis** (remplacer la limite en mémoire)
- Webhooks Supabase / notifications quand une génération est prête
- Cache des URLs signées + nettoyage périodique du Storage
- Tests automatisés (Playwright e2e + tests unitaires sur `lib/`)
- Observabilité : logs structurés + Sentry

**Conformité**
- CGU / confidentialité validées juridiquement (RGPD, droit à l'effacement)
- Consentement explicite sur l'usage honnête + journal des générations
- Modération renforcée (marques contrefaites, contenu adulte) avant stockage
