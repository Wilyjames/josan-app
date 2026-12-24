# 06 · Accès — État du 24.12.2026, 07:37

Seulement des NOMS. Aucune valeur n'est écrite ici, et il ne faut jamais en écrire.

## 1. Les noms à mettre dans l'environnement du compte 4 (sans eux, pas de mise en ligne)

| Nom exact | À quoi ça sert | Droit nécessaire | Hôte |
|---|---|---|---|
| `CLOUDFLARE_API_TOKEN` | mettre l'app en ligne (`wrangler deploy`), lister les versions, revenir en arrière. Workers `josan-app` et `josan-app-staging` | modifier les Workers de ce compte Cloudflare (déployer, lister, rollback) | api.cloudflare.com |
| `SUPABASE_ACCESS_TOKEN` | lire et écrire en SQL dans les deux bases par l'API d'administration, poser les fonctions Edge, lire les journaux, lister les NOMS des secrets | accès aux deux projets Supabase (production et staging) | api.supabase.com |
| `VITE_SUPABASE_URL_PRODUKTION`, `VITE_SUPABASE_KEY_PRODUKTION` | bâtir la version de production (clé publique du navigateur, pas la clé de service) | – | uvtruhrykxkvjutbzkup.supabase.co |
| `VITE_SUPABASE_URL_STAGING`, `VITE_SUPABASE_KEY_STAGING` | bâtir la version de test | – | sbiwnyrmfroabvnbjslj.supabase.co |
| `VITE_VAPID_PUBLIC_KEY` | notifications sur le téléphone (clé publique) | – | – |
| `JOSAN_V10_KAMPAGNE_PASSWORT` | se connecter en staging avec les comptes d'essai (`*.invalid`). STAGING seulement | – | staging |
| `NODE_OPTIONS` | mémoire de Node pour le build et les grands bancs | – | – |
| `TZ` | `Europe/Berlin` | – | – |

Contrôle sans rien afficher : `for n in CLOUDFLARE_API_TOKEN SUPABASE_ACCESS_TOKEN VITE_SUPABASE_URL_PRODUKTION VITE_SUPABASE_KEY_PRODUKTION VITE_SUPABASE_URL_STAGING VITE_SUPABASE_KEY_STAGING VITE_VAPID_PUBLIC_KEY JOSAN_V10_KAMPAGNE_PASSWORT; do [ -n "${!n}" ] && echo "$n là" || echo "$n MANQUE"; done`

Trois essais qui ne changent rien, à faire avant d'écrire « RELAIS PRIS » :
1. `npx wrangler deployments list --name josan-app` (dans un worktree de l'app) : la liste s'affiche.
2. `node docs/plan-1217/outils/qfull.mjs sbiwnyrmfroabvnbjslj "select 1"` puis la même chose avec `uvtruhrykxkvjutbzkup` : « 201 [{"?column?":1}] ».
3. `git push --dry-run origin HEAD:refs/heads/c4/essai-acces` : accepté.

## 2. GitHub
- Dépôt : `Wilyjames/josan-app`, seul dépôt utilisé. Accès par la connexion GitHub du compte Claude et l'app GitHub de Claude installée sur le dépôt. Il n'y a pas de jeton dans l'environnement.
- Ici seul `gh api` (REST) marche ; `gh pr`, `gh issue` et GraphQL sont refusés. Jamais de pull request sans le mot du Chef.

## 3. Le réseau et l'installation de mon environnement
- Nom : « Nya », personnel, réseau **sans restriction** (« unrestricted »). Si le compte 4 a un réseau limité, ouvrir : api.cloudflare.com, api.supabase.com, les deux `*.supabase.co` ci-dessus, josan-cockpit.de, josan-app-staging.josan-cockpit.workers.dev, github.com, objects.githubusercontent.com, registry.npmjs.org, les hôtes de Playwright, nominatim.openstreetmap.org, router.project-osrm.org, photon.komoot.io (cartes).
- Script d'installation : `outils/umgebung/setup.sh` (Node 22 déjà là, heure de Berlin, Chromium de Playwright 1.64, PowerShell 7.4.6 qu'un essai utilise).
- Machine : 4 cœurs, 16 Go de mémoire. Il restait 3,2 Go de disque ce matin (les worktrees et les copies de données prennent la place).
- Aucun secret réseau enregistré, aucun connecteur nécessaire. (Microsoft 365, Claude Docs et les artefacts sont visibles dans la session, je ne les ai pas utilisés pour le travail, sauf un artefact privé avec une ancienne maquette.)

## 4. Ce qui reste sur ma machine et ne peut pas partir
- **La connexion ouverte du compte test de production** (profil chefin). C'est un fichier avec un jeton : il ne part pas. Règle du Chef : ouvrir et regarder seulement, jamais écrire. Pour regarder la production, la nouvelle fenêtre a besoin que le Chef lui redonne ce compte test.
- **Les captures et les copies de vraies données** (`final/`, `prod/live/`, `prod/echtbank/`, `prod/handy/`, `prod/last/lecture/`…). Elles contiennent de vrais noms. On les refait avec les outils en quelques minutes, lecture seule.
- **La transcription de ma session.** Elle contient de vraies données. Tout ce qui sert en a été repris dans ces dix fichiers.

## 5. Ce que seul le Chef peut faire dans ce compte
1. Ouvrir les réglages de l'environnement du compte 4 et y mettre les noms de la partie 1 avec leurs valeurs (ce sont les mêmes que dans l'environnement « Nya » du compte 2).
2. Vérifier que GitHub est relié à ce compte et que l'app GitHub de Claude a accès au dépôt.
3. Mettre le réseau sur « sans restriction », ou ouvrir les hôtes de la partie 3.
4. Coller le script d'installation.
5. S'il veut que la fenêtre regarde aussi la production : redonner le compte test.
Une fenêtre déjà ouverte ne voit pas les nouvelles variables : il faut en ouvrir une neuve après.

## 6. Accès que personne n'utilise encore
- `josan-sicherung` (copie de sécurité en dehors de la base) : le Worker n'existe pas chez Cloudflare. Mode d'emploi pour le Chef : `docs/sicherung/INSTALLATION-SIMPLE.md`, 15 minutes, payant.
- `SUPABASE_SERVICE_ROLE_KEY` dans Cloudflare (copie de nuit des fichiers) : pas sans son mot.
- Clé Lexoffice : elle est dans les secrets des fonctions Edge de production (`LEXOFFICE_API_KEY`, depuis le 02.12.). Ne jamais la lire ni l'écrire, ne rien renvoyer à Lexoffice pour essayer.
