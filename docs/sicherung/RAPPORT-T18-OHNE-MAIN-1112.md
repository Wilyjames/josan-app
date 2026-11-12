# RAPPORT · T18 (copie chaque nuit vers R2) : peut-on la planifier sans toucher à `main` ?

12.11.2026 · M2.chef-serveur-2, pour M2, qui portera la décision au propriétaire.
Étude seule : rien lancé, rien touché, aucun appel réseau vers staging, prod, GitHub Actions ou Cloudflare.
Base lue : prod `coord/train-ecrans-5` @ed7fbec01e, T18 v3 `m2/t18-sicherung-1112` @5f49bd5e95, `origin/main` @96c9acc95a.

## 1. Les faits

- **Branche par défaut** : `main` (`git ls-remote --symref origin HEAD` → `refs/heads/main`).
- **État de `main`** : dernier commit le 02.11.2026 (« RESTAURATION PROD : main reprend le track de production »).
  - Il est **7 801 commits derrière** la prod. `main` est un ancêtre de `coord/train-ecrans-5`.
  - Aucun train n'arrive sur `main` : les trains se fusionnent sur `coord/train-*`.
  - `main` n'a **ni `.github/`, ni `scripts/sicherung/`**.
- **Déploiement de la prod** : `npm run deploy:beide` (package.json l.19). Il fait build, `deploy-guard` staging, `wrangler deploy` staging, témoin, `deploy-guard` produktion, puis `wrangler deploy`.
  - Il part de l'arbre local de la personne qui déploie (A), sur le train.
  - `deploy-guard.mjs` ne vérifie **aucune branche**.
  - L'app est un Worker Cloudflare **d'assets seuls** (`wrangler.jsonc` : `assets.directory = ./dist`, pas de `main`, pas de `triggers`).
  - **Ni la prod ni le déploiement ne passent par `main`.**
- **Planificateur GitHub** : un `on: schedule` ne part que du fichier de workflow présent sur la **branche par défaut**.
  - `workflow_dispatch` et `repository_dispatch` exigent aussi que le fichier existe sur la branche par défaut.
  - Sur `m2/t18-sicherung-1112`, `.github/workflows/sicherung-taeglich.yml` **ne partira jamais**.
- **Deuxième défaut du workflow v3** : même posé sur `main`, il échouerait.
  - L'étape `actions/checkout@v4` n'a pas de `ref:`, elle récupère donc **`main`**.
  - Or `main` n'a ni `scripts/sicherung/exportieren.mjs`, ni `hochladen.mjs`, ni `wiederherstellen.mjs`, que l'étape « export chiffré et envoi » appelle.
- **Côté base**, ce qui existe déjà dans T18 v3 sans `main` (migration 20261112401800) :
  - `pg_cron` fait la photo du jour dans la base (`sicherung_taeglich`, 01:17 UTC) ;
  - `sicherung_export_buendel()` rend l'export ;
  - `sicherung_r2_bestaetigen` et `sicherung_archiv_leeren` sont réservés à service_role.
  - Ce qui manque sans `main`, c'est **le transport hors de Supabase** : export, chiffrement, envoi vers R2, relecture, preuve.

## 2. Les voies possibles

### (A) GitHub Actions, avec une EXCEPTION à « on ne touche pas à main »
Poser le workflow sur `main`, avec soit `ref:` vers une branche portant les scripts, soit les scripts eux-mêmes sur `main`.
- **Secrets** : `SICHERUNG_DB_URL` (accès complet à la base), clé de chiffrement et jeton R2 dans les secrets du dépôt.
  - **Risque propre à ce dépôt** : des dizaines de sessions automatiques poussent des branches. Un workflow `on: push` posé sur N'IMPORTE QUELLE branche du même dépôt reçoit les secrets du dépôt.
  - Pour l'éviter, il faut un **Environment GitHub** limité à la branche `main` (secrets d'environment, règle de branche).
  - Encore `main`, donc.
- **`ref:` vers le train** : chaque poussée sur le train change le code qui tourne avec l'accès complet à la base. C'est une surface de chaîne d'approvisionnement.
- **Banc** : celui d'aujourd'hui (t18 pglite et r2-hochladen) ; le workflow lui-même ne se teste pas en local.
- **T18 v3** : ajout de `with: ref:` ou des scripts sur `main`, plus un Environment protégé. **Décision du propriétaire** (exception à la règle).

### (B) `pg_cron` + `pg_net` + une Edge Function Supabase qui envoie vers R2
- **Secrets** : jeton R2 et clé de chiffrement dans les secrets des Edge Functions ; secret d'appel de la fonction dans la base (Vault).
  - La copie de secours est fabriquée et chiffrée **chez le même fournisseur que les données**.
  - Si le projet Supabase est compromis, la clé (symétrique aujourd'hui) l'est aussi.
  - Le verrou d'objets R2 empêche quand même d'effacer les copies.
- **`pg_net`** : le dépôt documente déjà un trou de droits (`docs/AUTOPILOT/PG-NET-LE-TROU-QUI-NE-SE-REFERME-PAS.md` : PUBLIC a l'usage du schéma `net`, le retrait écrit ne mord pas). S'appuyer dessus pour la sauvegarde ajoute une dépendance sensible.
- **Limites des Edge Functions** : temps de mur limité (de l'ordre de 150 à 400 s selon le plan), mémoire limitée.
  - L'export entier passe en mémoire.
  - **Taille de `sicherung_export_buendel()` en prod : inconnue**, à mesurer (lecture seule, par A).
- **Banc** : la fonction se teste en Deno/Node avec un R2 factice ; la partie base reste dans le banc PGlite de T18.
- **T18 v3** : réécrire `exportieren`, `hochladen` et le chiffrement pour Deno ; ajouter le `cron.schedule` qui appelle `net.http_post`, une migration et un déploiement de fonction (gestes d'A).

### (C) **Un Worker Cloudflare planifié, séparé de l'app** (recommandé)
Un second Worker, par exemple `josan-sicherung`, avec son propre `wrangler.sicherung.jsonc` : `triggers.crons = ["17 1 * * *"]` et une **liaison R2 native**.
- Il est déployé par A avec `wrangler deploy --config wrangler.sicherung.jsonc`, comme l'app aujourd'hui, depuis le train.
- **Aucun `main`, aucun GitHub Actions.** L'app (Worker d'assets) n'est pas touchée.
- **Secrets** :
  - **pas de jeton R2** : la liaison native remplace la clé S3 ;
  - accès à la base par un **rôle Postgres dédié et minimal** (login `sicherung_robot`, avec seulement l'`execute` sur les 4 fonctions T18), au lieu de l'URL complète. Connexion par Hyperdrive ou socket TCP ;
  - les secrets sont dans `wrangler secret`, jamais dans un fichier.
- **Séparation des fournisseurs** : les données sont chez Supabase, le transport et la copie chez Cloudflare. Une compromission de Supabase ne donne pas la copie.
- **Limites** : un cron Worker dispose de plusieurs minutes de mur, et le CPU se règle selon le plan. La mémoire est de l'ordre de 128 Mo : la **taille de l'export doit être mesurée d'abord** ; au-delà de quelques dizaines de Mo, il faut découper l'export par table.
  - Le **plan Cloudflare du compte** est à confirmer : le temps CPU des tâches planifiées en dépend.
- **Banc, sans réseau ni navigateur** :
  - le cœur du handler est un module pur (export → gzip → chiffrement → `put` → relecture → somme → preuve) ;
  - il se teste sous Vitest avec une liaison R2 factice (`put`/`get`) et le banc PGlite T18 existant pour les fonctions de base ;
  - plus un banc « le rôle minimal ne peut rien d'autre ».
- **T18 v3** :
  - le workflow `.github/…` est retiré ;
  - `hochladen.mjs` (SigV4) devient l'appel à la liaison R2 ;
  - le chiffrement passe en WebCrypto (voir ci-dessous) ;
  - migration : rôle `sicherung_robot` et ses `grant execute` ;
  - `wiederherstellen.mjs` (Node, chez le propriétaire) reste.

### (D) Un planificateur extérieur (service cron tiers) qui appelle un point d'entrée
Il faut quand même un point d'entrée qui exécute le travail (Worker ou Edge Function), plus un tiers qui détient l'URL et un secret d'appel. Cela n'apporte rien par rapport à (C) et ajoute un acteur. **Écartée.**

## 3. Pour toutes les voies : le chiffrement
Aujourd'hui (`krypto.mjs`), c'est de l'AES-256-GCM **symétrique** : la machine qui chiffre la nuit détient la clé qui DÉCHIFFRE toutes les copies.
- **Recommandation** : un chiffrement **hybride à clé publique**. Chaque copie reçoit une clé AES aléatoire, enveloppée par la clé PUBLIQUE du propriétaire (RSA-OAEP-4096 ou X25519).
  - La clé privée reste hors ligne chez le propriétaire.
  - Le Worker, l'Edge Function ou le CI ne peuvent plus lire les copies qu'ils produisent.
- WebCrypto le fait nativement, dans les Workers comme dans Node, pour `wiederherstellen.mjs`.

## 4. Recommandation
**(C) : un Worker Cloudflare planifié, séparé, avec liaison R2 native, rôle Postgres minimal et chiffrement à clé publique.**
- Pas de `main`.
- Pas de secret de la base dans GitHub, dans un dépôt où toute branche peut porter un workflow.
- Pas de `pg_net`.
- Les copies sont hors de Supabase et illisibles par le robot qui les écrit.
- Le déploiement suit le geste qu'A fait déjà (`wrangler deploy`).

Préalables, à faire par A, en lecture seule, avant d'écrire T18 v3 :
1. Mesurer en prod `select octet_length(public.sicherung_export_buendel()::text)`. Cela décide d'un export en un bloc ou par table.
2. Confirmer le plan Workers du compte (temps CPU des crons).
3. Confirmer que R2 est sur **le même compte** Cloudflare que l'app : la liaison native l'exige, sinon il faut garder le jeton S3.

Si le propriétaire préfère (A) : c'est une exception écrite à la règle `main`, avec un Environment protégé limité à `main` et les scripts SUR `main`, pas un `ref:` vers le train.
