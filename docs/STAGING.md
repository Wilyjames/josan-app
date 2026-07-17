# Guide staging — environnement de test pour la refonte v2

*Pour Wilfrid — aucune compétence technique requise, il suffit de suivre les étapes dans l'ordre.*

## Pourquoi un staging ?

La refonte v2 (branche `v2-socle`) ne doit **jamais** toucher aux données réelles de l'équipe tant qu'elle n'est pas validée. On crée donc :

1. un **second projet Supabase** (la « base de données de test »), vide au départ ;
2. un **branch deploy Netlify** : chaque mise à jour de la branche `v2-socle` publie automatiquement une version de test de l'app, branchée sur cette base de test.

La production (branche `main`, base Supabase actuelle) reste strictement inchangée.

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

> ⚠️ Sur cette même page il existe aussi une clé **service_role** : celle-là est **secrète**. Ne la colle **jamais** dans le chat ni dans Netlify côté site — elle ne servira que plus tard, pour les scripts de migration, et sera manipulée autrement.

*Note : la base de staging est vide pour l'instant, c'est normal. Un jeu de données de démonstration (seed SQL) sera fourni en phase P1 pour la remplir.*

## Étape 2 — Activer le branch deploy de `v2-socle` dans Netlify

1. Va sur https://app.netlify.com et ouvre le site Josan.
2. Menu **Site configuration → Build & deploy → Branches and deploy contexts** (parfois nommé « Continuous deployment → Branches »).
3. Clique sur **« Edit settings »** et, sous **Branch deploys**, choisis :
   - soit **« All »** (toutes les branches),
   - soit **« Let me add individual branches »** et ajoute `v2-socle`.
4. Enregistre.

À partir de là, chaque mise à jour de la branche `v2-socle` sera publiée automatiquement à l'adresse :

```
https://v2-socle--NOM-DU-SITE.netlify.app
```

(remplace `NOM-DU-SITE` par le nom du site tel qu'il apparaît dans Netlify). La production, elle, continue de se mettre à jour uniquement depuis `main`.

## Étape 3 — Renseigner les variables d'environnement dans Netlify

C'est ici qu'on dit à chaque version de l'app quelle base de données utiliser.

1. Toujours dans Netlify : **Site configuration → Environment variables**.
2. Clique sur **« Add a variable »** → **« Add a single variable »**.
3. Crée la variable **`VITE_SUPABASE_URL`** :
   - choisis l'option **« Different value for each deploy context »** ;
   - **Production** : l'URL du projet Supabase **actuel** (celui de production) ;
   - **Branch deploys** : l'URL du nouveau projet **staging** (étape 1.5) ;
   - **Deploy previews** : la même URL que Branch deploys (staging).
4. Recommence avec la variable **`VITE_SUPABASE_KEY`** :
   - **Production** : la clé anon/publishable du projet de production ;
   - **Branch deploys** et **Deploy previews** : la clé anon/publishable du projet **staging**.
5. Enregistre. Au prochain déploiement, chaque contexte utilisera la bonne base.

> Où trouver l'URL et la clé du projet de **production** ? Même endroit que pour le staging : dashboard Supabase → projet actuel → Settings → API.

> Filet de sécurité : si une variable manque, l'app retombe automatiquement sur la base de production actuelle (comportement d'aujourd'hui) et affiche un simple avertissement dans la console du navigateur. Rien ne casse.

## Étape 4 — Ce que tu me transmets ensuite

Dans le chat, envoie-moi simplement :

- l'**URL du projet Supabase staging** (`https://xxxxxxxx.supabase.co`) ;
- la **clé anon / publishable** du staging (clé publique, sans danger) ;
- l'**adresse du branch deploy** Netlify une fois le premier déploiement passé.

**Ne m'envoie jamais la clé `service_role` en clair dans le chat.** Si un script en a besoin plus tard, on la mettra directement dans un fichier local ou dans un coffre, jamais dans la conversation.

## Comment ça fonctionne au quotidien

- Je pousse du code sur `v2-socle` → Netlify reconstruit et publie automatiquement la version de test sur son adresse `v2-socle--…netlify.app`, branchée sur la base **staging**.
- Tu testes tranquillement sur cette adresse : aucune action là-bas ne touche les vraies données.
- Quand une phase est validée, on fusionne dans `main` → la production se met à jour, toujours branchée sur la base de production.

## À venir (phase P1)

- **Seed de démonstration SQL** : un script remplira la base staging avec des données réalistes et pseudonymisées pour la recette de chaque phase.
- Migrations SQL versionnées : la structure de la base staging sera créée et mise à jour par des fichiers de migration, jamais à la main.
