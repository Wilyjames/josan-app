# Guide staging — environnement de test pour la refonte v2

*Pour Wilfrid — aucune compétence technique requise, il suffit de suivre les étapes dans l'ordre.*

> **État au 08.08.2026 : le staging n'existe PAS encore.**
> Il y a aujourd'hui **un seul projet Supabase** (`josan`) et **un seul Worker
> Cloudflare** (`josan-app` → josan-cockpit.de). Tout ce que je déploie part
> donc directement en production. Ce document décrit ce qu'il faudrait faire
> pour changer cela.
>
> *La première version de ce guide passait par un branch-deploy Netlify. Netlify
> a été abandonné : l'hébergement est Cloudflare Workers, et `netlify.toml` a
> été supprimé le 08.08.2026.*

## Pourquoi un staging ?

La refonte v2 (branche `v2-socle`) ne doit **jamais** toucher aux données réelles de l'équipe tant qu'elle n'est pas validée. Il faudrait donc :

1. un **second projet Supabase** (la « base de données de test »), vide au départ ;
2. un **second Worker Cloudflare**, publié à une adresse de test, construit avec les identifiants de cette base de test.

La production (josan-cockpit.de, base Supabase actuelle) resterait strictement inchangée.

---

## Étape 1 — Créer le second projet Supabase (staging)

1. Va sur https://supabase.com/dashboard et connecte-toi avec le compte habituel.
2. Clique sur **« New project »**.
3. Renseigne :
   - **Name** : `josan-staging` (par exemple) ;
   - **Database password** : laisse Supabase en générer un et **enregistre-le dans ton gestionnaire de mots de passe** (on n'en aura besoin que rarement) ;
   - **Region** : choisis la même que le projet actuel (Europe, p. ex. Frankfurt).
4. Clique sur **« Create new project »** et attends 1 à 2 minutes que le projet soit prêt.
5. Une fois prêt, ouvre **Settings → API** (icône engrenage, puis « API »). Tu y trouveras :
   - **Project URL** — une adresse du type `https://xxxxxxxx.supabase.co` ;
   - **anon / publishable key** — une clé publique (elle est faite pour être visible dans le navigateur, ce n'est pas un secret).

> ⚠️ Sur cette même page il existe aussi une clé **service_role** : celle-là est **secrète**. Ne la colle **jamais** dans le chat — elle ne servira que plus tard, pour les scripts de migration, et sera manipulée autrement.

*Note : la base de staging est vide pour l'instant, c'est normal. Un jeu de données de démonstration (seed SQL) sera fourni pour la remplir.*

## Étape 2 — Le second Worker Cloudflare (côté technique, je m'en charge)

Contrairement à Netlify, **Cloudflare Workers ne connaît pas de « contextes de
déploiement »** : les variables `VITE_*` sont **cuites dans le build** au moment
du `npm run build`, à partir du fichier `.env` local. Il n'y a donc rien à
configurer dans un dashboard — l'environnement se choisit au moment où l'on
compile.

Concrètement, il faudra :

1. un second fichier de configuration (`wrangler.staging.jsonc`) : même contenu que
   `wrangler.jsonc`, mais avec un **autre `name`** (p. ex. `josan-app-staging`),
   **sans `routes`** et avec `workers_dev: true` — l'app de test vit alors sur une
   adresse `…workers.dev`, sans toucher au domaine josan-cockpit.de ;
2. un second fichier d'environnement (`.env.staging`) contenant l'URL et la clé
   du projet Supabase créé à l'étape 1 ;
3. deux commandes distinctes :

```bash
npm run build && npx wrangler deploy
```

pour la **production** (josan-cockpit.de), et la variante staging qui compile
avec `.env.staging` et publie avec `wrangler.staging.jsonc`.

> **Le piège à connaître** : puisque les identifiants sont cuits dans le build,
> compiler avec le mauvais `.env` envoie la production sur la base de test — ou
> l'inverse. C'est la seule chose à vérifier avant chaque déploiement.

## Étape 3 — Ce que tu me transmets

Dans le chat, envoie-moi simplement :

- l'**URL du projet Supabase staging** (`https://xxxxxxxx.supabase.co`) ;
- la **clé anon / publishable** du staging (clé publique, sans danger).

**Ne m'envoie jamais la clé `service_role` en clair dans le chat.** Si un script en a besoin plus tard, on la mettra directement dans un fichier local ou dans un coffre, jamais dans la conversation.

## Comment ça fonctionnerait au quotidien

- Je pousse du code sur `v2-socle`, puis je publie **le Worker de staging** → la version de test se met à jour sur son adresse `…workers.dev`, branchée sur la base **staging**.
- Tu testes tranquillement là-bas : aucune action ne touche les vraies données.
- Quand une phase est validée, je publie **le Worker de production** → josan-cockpit.de se met à jour, toujours branché sur la base de production.

> Tant que l'étape 1 n'est pas faite, ce cycle n'existe pas : chaque
> `npx wrangler deploy` va directement en production.

## À venir

- **Seed de démonstration SQL** : un script remplira la base staging avec des données réalistes et pseudonymisées pour la recette de chaque phase.
- Migrations SQL versionnées : la structure de la base staging sera créée et mise à jour par des fichiers de migration, jamais à la main. Les fichiers existent déjà dans `supabase/migrations/`.
