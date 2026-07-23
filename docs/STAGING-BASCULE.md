# Bascule STAGING → tables Supabase — guide pas à pas (23.07.2026)

> **Principe de sécurité** : tu fais toi-même tout ce qui touche aux secrets
> (mot de passe DB, `service_role`, SMTP). Claude ne les voit jamais.
> Les migrations sont **déjà prêtes** dans `supabase/migrations/` (20 fichiers
> P0→P7) et les Edge Functions dans `supabase/functions/`.

## Étape 0 — Ce qu'il te faut
- Un compte sur https://supabase.com (gratuit pour commencer).
- Le repo local à jour (`git pull origin v2-socle`).
- La CLI Supabase : `npm i -g supabase` (ou `npx supabase …` partout).

## Étape 1 — Créer le projet STAGING (5 min, dashboard)
1. https://supabase.com/dashboard → **New project**.
2. Nom : `josan-staging` · Région : `eu-central-1` (Francfort) · génère un
   **mot de passe DB fort** → range-le dans ton gestionnaire de mots de passe
   (ne le colle jamais dans le chat).
3. Une fois le projet créé : **Settings → API** — note :
   - `Project URL` (forme `https://xxxx.supabase.co`)
   - `anon public` key (celle-ci est PUBLIQUE, tu peux me la donner)
   - ⚠ la `service_role` key ne sert PAS à l'app — ne la copie nulle part.

## Étape 2 — Appliquer les migrations (10 min, terminal)
Dans le dossier du repo :
```bash
npx supabase login              # ouvre le navigateur, connecte ton compte
npx supabase link --project-ref <ref-du-projet>   # ref = partie xxxx de l'URL
npx supabase db push            # applique supabase/migrations/ dans l'ordre
```
Vérifie ensuite dans le dashboard → **Table editor** : les tables
(`profiles`, `fahrzeuge`, `notifications`, `todos`, `konversationen`, …)
doivent exister, et **Authentication → Policies** doit lister les RLS.

## Étape 3 — Les comptes (dashboard, 10 min)
1. **Authentication → Users → Add user** : crée ton compte admin
   (ton e-mail + mot de passe) et les premiers comptes de test.
2. **Table editor → profiles** : pour chaque user créé, une ligne
   `profiles` avec `role` (`disposition` ou `mitarbeiter`), `drole`
   (master/chefin/einsatzleiter/…), `droles` (array pour multi-profils),
   `aktiv = true`, et `mitarbeiter_id` pour les MA.

## Étape 4 — Brancher l'app STAGING (5 min)
Deux options :
- **Local (recette)** : crée `.env.local` à la racine (jamais commité) :
  ```
  VITE_SUPABASE_URL=https://xxxx.supabase.co
  VITE_SUPABASE_KEY=<anon key>
  ```
  puis `npm run dev` → login réel sur le staging.
- **Worker de staging** (recette partagée) : `wrangler.jsonc` → un 2ᵉ
  environnement (je peux le préparer) avec ces deux `vars`, déployé sur
  `staging.josan-cockpit.de`.

## Étape 5 — La bascule de LECTURE (quand tu veux tester les tables)
L'app lit le KV par défaut. Pour qu'un navigateur lise les TABLES :
console du navigateur → `localStorage.setItem("v2:read_from","tables")`
puis recharger. (`localStorage.removeItem("v2:read_from")` pour revenir.)
→ On testera module par module (bestätigung, chat, fuhrpark, …) ; le KV
reste la vérité tant que tout n'est pas validé.

## Étape 6 — Push & e-mails (optionnel, après la recette)
- **Web Push** : `supabase/functions/push-dispatch` → `npx supabase functions deploy push-dispatch`
  + générer les clés VAPID (`npx web-push generate-vapid-keys`) et les mettre
  dans **Edge Functions → Secrets** (toi seul).
- **SMTP** (mails d'invitation/reset) : Authentication → SMTP Settings —
  tes identifiants Strato, à saisir toi-même dans le dashboard.

## Ce que tu me donnes ensuite (rien de secret)
- L'URL du projet + la clé **anon** → je prépare `.env.example`, l'env
  Worker staging, et on déroule la recette module par module ensemble.

## Ordre de recette conseillé (quand le staging répond)
1. Login réel + multi-profils (profiles.droles + Profil wechseln).
2. `v2:read_from=tables` sur UN navigateur : Bestätigung → Notifications →
   Chat (fils par table, fini les ids par index) → Fuhrpark → Kraftstoff.
3. Comparaison KV ↔ tables sur une semaine réelle, puis bascule d'écriture.
