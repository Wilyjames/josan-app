# Réglages Supabase — mise en ligne de la v2

But : brancher la vraie base Supabase pour que l'app v2 soit « online » avec des données réelles (aujourd'hui elle tourne sur le stockage local/KV + mode démo).

## ⚠️ Répartition des rôles (honnête)
- **Toi seul** (compte / secrets) : créer/choisir le projet Supabase, récupérer la clé **service_role** (secrète), `supabase login`, poser les **secrets** (VAPID privé, service_role), activer les réglages Auth/Realtime. Ne colle JAMAIS la clé service_role ni la VAPID privée dans le chat.
- **Moi** (une fois que tu me donnes l'**URL** + la **clé anon/publishable** — publiques) : câbler `VITE_SUPABASE_URL` / `VITE_SUPABASE_KEY`, vérifier le build, t'aider à appliquer les migrations, basculer le flag `read_from=tables`, vérifier à l'écran.

## Décision préalable : quel projet ?
- **Recommandé — nouveau projet STAGING** : on applique et on teste sans toucher l'app v1 que tes employés utilisent. Une fois validé, on applique à la prod.
- Alternative : appliquer directement au projet Supabase existant (celui de la v1). Les migrations sont **additives** (la baseline est idempotente/no-op sur `app_state` et `profiles` existants), mais les nouvelles RLS peuvent impacter la v1 → à ne faire qu'après validation en staging.

## Étapes

### 1. Créer le projet (toi)
1. Sur https://supabase.com → New project (région EU, ex. Frankfurt). Note le mot de passe DB.
2. Project Settings → API : copie **Project URL** et **anon/public key** → transmets-les moi (publiques, OK).
3. Garde la **service_role key** pour toi (secrète).

### 2. Variables d'environnement — HÉBERGEMENT = Cloudflare Workers (wrangler)
⚠️ Canal unique — Netlify a été abandonné et `netlify.toml` supprimé (08.08.2026). Les `VITE_*` sont **cuites au moment du `npm run build`** (pas de dashboard runtime).
- Le fichier **`.env` local** (`VITE_SUPABASE_URL` + `VITE_SUPABASE_KEY`) suffit : `npm run build` les embarque dans `./dist`, puis `npx wrangler deploy` publie.
- ⚠️ Il n'existe **qu'un seul projet Supabase** (`josan`) : ce `.env` est donc celui de la **production**. Le staging décrit dans `docs/STAGING.md` n'a jamais été créé.
- Ajouter au `.env` avant le build de prod : `VITE_VAPID_PUBLIC_KEY` (push), et optionnel SharePoint (`VITE_MS_CLIENT_ID`, `VITE_MS_TENANT_ID`, `VITE_SHAREPOINT_FILE_URL`).
- Déploiement : `npx wrangler login` (toi, navigateur) puis `npm run build && npx wrangler deploy`.
- 26.10.2026 — **depuis un conteneur**, où il n'y a ni `.env` ni navigateur pour `wrangler login` :
  `scripts/pose/pose-cloud.sh`, et le mode d'emploi dans `docs/POSE-DEPUIS-LE-CLOUD.md`.
  (Les deux puces ci-dessus datent du 08.08 et parlent d'un seul monde ; depuis le 10.09 un
  seul build sert les DEUX et `.env` porte les quatre `VITE_SUPABASE_*_PRODUKTION/_STAGING`.)

### 3. Appliquer les migrations (23 fichiers) + seed
Option A — Supabase CLI (recommandé) :
```
npm i -g supabase        # ou npx supabase
supabase login           # toi (jeton perso)
supabase link --project-ref <ref-du-projet>
supabase db push         # applique supabase/migrations/ dans l'ordre
# puis le seed :
psql "<connection string>" -f supabase/seed.sql   # ou via SQL editor
```
Option B — Dashboard SQL Editor : coller le contenu de chaque fichier `supabase/migrations/*.sql` dans l'ordre (du plus ancien au plus récent), puis `supabase/seed.sql`.
Les migrations sont testées sur PGlite (Postgres) — ordre garanti. La baseline (`20260717000000_baseline_dev.sql`) est inoffensive si auth/app_state/profiles existent déjà.

### 4. Auth — claim de rôle (toi, dashboard)
- Renseigner `profiles.rolle` pour chaque compte (mapping depuis l'ancien `drole`).
- **Multi-profils (nouveau, migration `20260719000000_p8_profiles_droles.sql`)** : pour un compte qui porte PLUSIEURS rôles, remplir `profiles.droles` = tableau, ex. `{"einsatzleiter","lohn"}` (SQL : `update profiles set droles = '{einsatzleiter,lohn}' where email='…';`). Vide = mono-rôle (utilise `drole`). Après connexion, l'app affiche alors la page de choix du profil. Le client lit `droles` en best-effort — aucune régression si la colonne n'existe pas encore.
- Custom Access Token Hook : copier `profiles.rolle` dans le claim JWT `user_role` (les RLS s'en servent). Auth → Hooks.
- TTL access token 10 min ; révocation des refresh tokens sur `aktiv=false`/changement de rôle.

### 5. Push (VAPID) — la chaîne push (toi)
```
node scripts/v10/balayage/push-schluessel-setzen.mjs beide --anwenden
node scripts/v10/balayage/rz-fonction-deployer.mjs <monde> push-dispatch --no-verify-jwt
supabase functions deploy admin-accounts
```
Le premier geste génère la paire VAPID dans le processus, pose `VAPID_PUBLIC_KEY`,
`VAPID_PRIVATE_KEY` et `VAPID_SUBJECT` en secrets des deux projets sans jamais les
imprimer, et écrit la seule ligne `VITE_VAPID_PUBLIC_KEY` de `.env` (cuite au
build, qui est unique pour les deux mondes).

**Aucun secret d'appel à poser.** Depuis le 24.09.2026 l'horloge signe un
horodatage lu par `push_dispatch_tor` ; `PUSH_DISPATCH_SECRET` n'existe plus.
La chaîne complète (les deux migrations, l'interrupteur, la vérification) est
décrite dans `supabase/functions/push-dispatch/README.md`.

### 6. Realtime & cron
- Realtime : activer Broadcast privé (Realtime → Policies). Les topics sont `plan:{jahr}-{kw}`, `chat:{id}`, `user:{id}`, etc.
- pg_cron/pg_net : activer les extensions (Database → Extensions) pour les relances/digests/prévisions (blocs conditionnels déjà dans les migrations).

### 7. Bascule vers les tables
- Une fois migrations + seed OK et testés en staging : mettre le flag `read_from=tables` (app_config ou localStorage `v2:read_from`) par domaine, en double-écriture d'abord, puis coupure du KV (voir PLAN-V2 §6).
- Câbler le mapping clé KV ↔ id (pour activer les RPCs) — je m'en occupe côté code.

### 8. Migration des données v1
- Scripts de reprise KV `app_state` → tables (voir PLAN-V2 §6), rejouables, rapport d'écart à zéro avant coupure. À lancer quand le staging est prêt.

## Ce qu'il me faut de toi pour avancer
1. **URL du projet + clé anon** (publiques) → je câble et je vérifie le build.
2. Me dire : **nouveau staging** ou **projet existant** ?
3. Le reste (service_role, VAPID privé, secrets, hook Auth) : tu le poses toi-même en suivant les §4-§6 ; je te guide pas à pas.
