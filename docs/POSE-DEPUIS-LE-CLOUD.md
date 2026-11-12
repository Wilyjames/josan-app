# Poser depuis une session cloud

26.10.2026 · demande de le propriétaire : « régler tout de telle sorte qu'il soit possible de
déployer depuis une session cloud ».

Ce fichier dit ce qui empêchait la pose depuis un conteneur, ce qui a été posé pour la
rendre possible, et les deux choses que le propriétaire seul peut faire. Tout ce qui est affirmé
ici a été mesuré sur l'arbre du 26.10, sauf ce qui est explicitement nommé comme non
mesuré.

---

## 1. Ce qui l'empêchait, et qui n'était pas une question de droits

Trois murs techniques, et un quatrième qui n'est pas technique.

**① Le `.env` ne voyage pas.** Les identifiants Supabase sont CUITS dans le build :
c'est le `.env` présent au moment du `npm run build` qui décide à quelle base l'app
parlera, et rien ensuite ne le rappelle (c'est l'en-tête de `scripts/deploy-guard.mjs`
qui le dit). Or `.env` est ignoré par git (`.gitignore:16` et `:17`) ; seul
`.env.example` est suivi. Un conteneur qui clone depuis GitHub n'en a donc pas,
compile un paquet sans adresse ni clef, et le garde-fou le refuse avant wrangler :
« Le build ne porte pas les DEUX mondes », puis « AUCUNE CLEF ».

**② `wrangler` n'est nulle part dans le dépôt.** Ni dans `package.json`, ni dans
`package-lock.json`. Sur le poste de le propriétaire il vit dans le cache npx
(versions 4.129.0 et 4.152.0), ce qui ne voyage pas davantage. Et `npx wrangler` sans
`--yes` s'arrête sur sa question d'installation dans un conteneur sans terminal.

**③ L'accès à Cloudflare.** `npx wrangler login` passe par un navigateur, donc par
le propriétaire. Le dépôt porte déjà la mesure du refus en non interactif : n°235, « wrangler
refuse en environnement non interactif faute de `CLOUDFLARE_API_TOKEN` »
(`docs/TEST-ULTIME/RETEST-QUEUE.md:41`), puis `EXIT=0` le jour où le jeton fut
disponible.

**③bis Le réseau de l'environnement**, trouvé en lisant la documentation des
environnements cloud le 26.10 : au niveau **Trusted**, qui est le défaut,
`api.cloudflare.com` n'est pas dans la liste autorisée. Un conteneur peut donc tout
compiler et ne joindre personne. Le remède est au §3c.

**④ Et la porte qui n'est pas technique.** La production ne part que sur l'ordre de
le propriétaire donné DANS la fenêtre qui exécute. Une session cloud ne se joint pas depuis une
autre session : le canal enfant vers parent est refusé, et la veille sur sa branche est
son seul retour. Un ordre relayé par un document ou par une autre session n'est pas une
approbation. Ce mur ne se démonte pas avec un jeton : il se franchit en ouvrant la
session cloud et en lui parlant.

Il n'y a par ailleurs aucune voie automatique : `.github/workflows/` n'existe pas. La
pose est une commande jouée par une fenêtre, jamais une intégration continue.

---

## 2. Ce qui a été posé

### `scripts/pose/cloud-secrets.mjs`

Il écrit le `.env` que le build attend, à partir des variables d'environnement du
conteneur. Il n'imprime aucune valeur de clef, ni entière, ni tronquée, ni sa longueur.

Il refuse, **avant** la compilation plutôt qu'après :

| refus | pourquoi |
|---|---|
| une variable manquante, nommée | un `.env` à moitié juste est pire qu'un `.env` absent |
| une adresse qui n'a pas la forme d'un hôte Supabase | sinon dix minutes de build pour s'entendre dire « base INCONNUE » |
| deux mondes à la même adresse | le staging écrirait dans la base de production |
| deux mondes à la même clef | un monde parlerait avec les identifiants de l'autre |
| `VITE_VAPID_PUBLIC_KEY` vide | sans elle, `push.js:121` rend « kein_schluessel » et Profil > Benachrichtigungen dit « noch nicht eingerichtet » : la pose retirerait le push à tout le monde, en silence |

**Qui fait foi, et dans quel ordre.** Le fichier, quand il existe ; l'environnement
n'est que la source dont on le fabrique quand il manque. Mon premier jet demandait
l'environnement d'abord, et la chaîne jouée sur le poste est morte à l'étape ① en
réclamant cinq variables dont elle n'avait aucun besoin, le `.env` étant là. Un `.env`
déjà présent n'est donc jamais écrasé sans `--ueberschreiben`, et un conteneur au second
passage est dans le même cas que le poste.

Mais « présent » n'est pas « complet » : un `.env` auquel manque la clef du staging
passerait et se ferait refuser dix minutes plus tard, après la compilation. Les **noms**
qu'il porte sont donc relus tout de suite, et ceux qui manquent sont dits. Aucune valeur
n'est lue à voix haute, ni ici ni ailleurs.

Deux détails de doctrine. Les deux anciennes variables (`VITE_SUPABASE_URL` et `_KEY`,
repli du monde de production lu par `src/supabase.js:40-42`) sont **dérivées** de celles
de production, pas redemandées à l'environnement : deux sources pour une même valeur,
c'est un jour où elles divergent. Et le fichier écrit est **relu avec le motif du
garde-fou** (`envWert`) avant qu'on le déclare bon : sans cela, un `.env` que le garde ne
sait pas lire le ferait retomber en silence sur son contrôle de repli, plus faible, et
personne ne le saurait.

### `scripts/pose/pose-cloud.sh`

La chaîne, en trois modes.

```bash
scripts/pose/pose-cloud.sh pruefen
```
Pose le `.env`, installe les dépendances si elles manquent, compile, juge le paquet et
joint Cloudflare. **Ne publie rien.** C'est le geste à jouer en premier dans un
conteneur neuf : il dit si la chaîne tiendra, sans rien poser.

```bash
scripts/pose/pose-cloud.sh staging
```
Compile, joue le garde-fou, publie `josan-app-staging`, écrit le témoin.

```bash
scripts/pose/pose-cloud.sh produktion
```
Joue le garde-fou de production (qui compare les deux mondes par le témoin) et publie
`josan-app`. C'est une **invocation séparée**, et ce n'est pas une commodité : on ne
passe pas une autorisation en argument. Le script dit lui-même qu'il ne vérifie pas
l'ordre de le propriétaire, parce qu'il ne peut pas, et il ne fait pas semblant.

### `src/__tests__/pose-depuis-le-cloud.test.js`

Un outillage qui ne se joue que les jours de pose n'a aucun témoin naturel : un droit de
production sans banc disparaît en silence. Huit cas gardent les ruines qui seraient
muettes, dont trois qui ne se verraient autrement jamais :

- **toute variable `VITE_` du `.env.example` est connue du poseur.** Le jour où quelqu'un
  ajoute une ligne au modèle sans l'ajouter au poseur, un build de conteneur partirait
  sans elle. Rien ne rougirait : l'app servirait une fonction en moins.
- **le poseur lit le `.env` avec le même motif que le garde-fou.** C'est une copie ; le
  jour où le garde change sa lecture, il retomberait sans un mot sur son contrôle de
  repli, plus faible. Ce cas rougit ce jour-là.
- **le mode `pruefen` ne publie rien.** Son nom dit qu'il juge ; une édition qui y
  glisserait une publication ferait poser « pour voir ».

`wrangler` est appelé en version épinglée avec `--yes`
(`WRANGLER_VERSION=4.152.0` par défaut, celle du cache du poste ; une autre se passe par
la variable d'environnement). `TZ=Europe/Berlin` est posé, le conteneur tournant en UTC.

---

## 3. Les trois choses que le propriétaire seul peut faire

### a. Coller six valeurs dans l'environnement cloud

Ce sont des identifiants : je ne les lis pas, je ne les transporte pas, je ne les écris
pas dans le dépôt. Ils vont dans l'environnement qui sert les sessions cloud, jamais dans
un fichier suivi par git.

L'environnement s'appelle **Nya** (le seul, et celui par défaut). Le chemin, avec les
libellés de l'interface : sur l'écran de nouvelle session de `claude.ai/code`, le premier
contrôle de la rangée sous la boîte de message ouvre le sélecteur d'environnements ;
survoler la ligne de **Nya** sous **Cloud**, cliquer l'icône de réglages à sa droite, puis
la ligne **Environment variables**. Depuis une session cloud déjà ouverte : le chevron
après le titre, puis **Edit cloud environment**. On enregistre avec **Save changes**.

Le champ prend le format `.env`, une paire `KEY=value` par ligne :

```text
VITE_SUPABASE_URL_PRODUKTION=https://<ref-produktion>.supabase.co
VITE_SUPABASE_KEY_PRODUKTION=sb_publishable_…
VITE_SUPABASE_URL_STAGING=https://<ref-staging>.supabase.co
VITE_SUPABASE_KEY_STAGING=sb_publishable_…
VITE_VAPID_PUBLIC_KEY=…
CLOUDFLARE_API_TOKEN=…
```

**Les six vont en « Environment variables », aucune en « Network secrets »**, et ce n'est
pas un choix de commodité. Un network secret ne descend jamais dans la machine : le
mandataire d'Anthropic l'accroche aux requêtes qui sortent, après coup. Or les cinq
`VITE_*` doivent être **cuites dans le paquet** par vite, à la compilation, et wrangler
lit son jeton **dans l'environnement** : sans jeton il ne tente même pas de requête, donc
il n'y a aucune requête à décorer.

⚠ La conséquence est à connaître, et la documentation d'Anthropic la dit en propre :
*« Anyone who uses the environment can read the values »*. Le jeton Cloudflare sera donc
lisible par toute session qui tourne dans Nya. C'est précisément pourquoi la portée du
jeton doit être étroite (§b) : il doit pouvoir publier ces deux Workers, et rien d'autre.

| nom | ce que c'est |
|---|---|
| `VITE_SUPABASE_URL_PRODUKTION` | adresse du monde de production |
| `VITE_SUPABASE_KEY_PRODUKTION` | sa clef publiable |
| `VITE_SUPABASE_URL_STAGING` | adresse du monde de test |
| `VITE_SUPABASE_KEY_STAGING` | sa clef publiable |
| `VITE_VAPID_PUBLIC_KEY` | moitié publique de la paire VAPID (le push) |
| `CLOUDFLARE_API_TOKEN` | l'accès Cloudflare, en remplacement de `wrangler login` |

Les cinq premières sont exactement les lignes du `.env` du poste, et les quatre
premières sont **publiables** : elles partent dans le paquet servi au navigateur, c'est
la RLS qui protège les données. Le sixième, lui, est un vrai secret.

Si le jeton Cloudflare donne accès à plusieurs comptes, wrangler demandera lequel :
ajouter alors `CLOUDFLARE_ACCOUNT_ID`.

### b. Fabriquer le jeton Cloudflare

La documentation de Cloudflare pour une intégration continue extérieure ne demande
**qu'une seule portée** : **Edit Cloudflare Workers**, choisie dans le menu **Custom**
sous **Permission policies**. Elle ajoute un conseil qu'on suit ici à la lettre : limiter
les ressources de compte et de zone au plus étroit.

Le chemin : `dash.cloudflare.com` → **My Profile** → **API Tokens** → **Create Token** →
**Create Custom Token**, puis sous **Permissions** la politique **Edit Cloudflare
Workers** ; **Account Resources** = le seul compte qui porte `josan-app` ;
**Zone Resources** = la seule zone `josan-cockpit.de`.

**Mesuré le 26.10 dans le tableau de bord : le modèle porte TREIZE permissions**, pas six
comme des sources tierces le disaient. Au compte : Workers KV Storage *Edit*, Workers
Scripts *Edit*, Account Settings *Read*, Workers Tail *Read*, Workers R2 Storage *Edit*,
Cloudflare Pages *Edit*, Workers Builds Configuration *Edit*, Workers Agents
Configuration *Edit*, Workers Observability *Edit*, Containers *Edit* ; à la zone :
Workers Routes *Edit* ; à l'utilisateur : User Details *Read* et Memberships *Read*.

Un jeton qui sera lisible par toute session de Nya n'a pas à pouvoir écrire dans KV, R2,
Pages et Containers. **Neuf lignes ont donc été retirées**, et il en reste quatre, qui
sont celles dont `wrangler deploy` a besoin pour ce Worker à ressources statiques, sans
aucun binding dans `wrangler.jsonc` :

| portée | ressource | niveau |
|---|---|---|
| Account | Workers Scripts | Edit |
| Zone | Workers Routes | Edit |
| Account | Account Settings | Read |
| User | User Details | Read |

Deux pièges rencontrés en le faisant, pour qui recommencera. Retirer une ligne **vide la
ressource des lignes suivantes** : il faut les reposer une à une, et reposer aussi leur
niveau, que le formulaire remet à zéro à chaque fois. Et la liste de **Specific zone**
est revenue vide (« No labels found ») : la portée de zone a donc été posée en
**All zones from an account**, limitée au seul compte, ce qui inclut `josan-cockpit.de`.

**L'écran de résumé, juste avant de créer le jeton, reste la seule autorité.** Celui du
26.10 disait : *Entire Wilfried_r@yahoo.fr's Account* → Workers Scripts Edit, Account
Settings Read ; *User* → User Details Read ; *All zones in Wilfried_r@yahoo.fr's Account*
→ Workers Routes Edit. Expiration : **No expiration**, le défaut du formulaire, et c'est
un choix à assumer : un jeton sans terme ne s'oublie pas tout seul, un jeton à terme
casse une pose dans un an avec un message que personne ne reliera à sa date.

**Le domaine propre, le seul point douteux.** La page de Cloudflare sur les Custom
Domains ne nomme aucune portée : elle dit seulement que Cloudflare crée un enregistrement
DNS. `wrangler.jsonc` déclare `josan-cockpit.de` et `www` en `custom_domain: true`, et ces
deux domaines **existent déjà** — la production est en ligne. Il est donc probable qu'une
publication n'ait rien à créer. Si la jambe de production refuse quand même en parlant du
domaine ou du DNS, ajouter **Zone → DNS → Edit** sur `josan-cockpit.de`, et rien de plus.

C'est pour cela que l'ordre compte : `pruefen` puis `staging` ne touchent aucune zone
(le worker de test vit sur `workers.dev`). Si ces deux passent et que seule la production
bute, le diagnostic est déjà fait.

Et si le jeton donne accès à plusieurs comptes, wrangler demandera lequel : ajouter alors
`CLOUDFLARE_ACCOUNT_ID` aux variables.

### c. Ouvrir le réseau de l'environnement

C'est le piège discret de cette affaire. Un environnement cloud porte un niveau d'accès
réseau, et le niveau par défaut, **Trusted**, n'autorise qu'une liste de domaines
d'outillage. **`api.cloudflare.com` n'y est pas** : la liste porte
`*.r2.cloudflarestorage.com` et `production.cloudflare.docker.com`, qui sont autre chose.
Les deux hôtes de l'app n'y sont pas non plus.

**Mesuré le 26.10 dans le volet : Nya est sur « Vollständig » (Full). Il n'y a donc rien
à faire pour elle.** Ce qui suit vaut pour toute autre, et pour le jour où quelqu'un
resserre ce réglage : c'est alors ici qu'il faudra revenir, et le symptôme sera un
wrangler qui ne joint personne.

Donc : ouvrir la ligne **Network access** de Nya. Si elle est déjà sur **Full**, il n'y a
rien à faire. Si elle est sur **Trusted**, passer à **Custom**, cocher **Also include
default list of common package managers** (sans quoi `npm ci` et `npx` ne joignent plus
rien), et lister dans **Allowed domains** :

```text
api.cloudflare.com
josan-app-staging.josan-cockpit.workers.dev
josan-cockpit.de
```

Les deux derniers ne sont pas du luxe : la porte de production **lit le staging** par
HTTP quand le témoin n'est plus frais (`deploy-guard.mjs`, `STAGING_URL`), et l'A/B
d'après pose lit les deux mondes. Sans ces hôtes, la porte refuserait pour une raison qui
n'a rien à voir avec la pose.

**Non mesuré** : le niveau que porte Nya aujourd'hui, que cette fenêtre ne voit pas, et
les autres hôtes que wrangler joindrait (sa télémétrie, par exemple ; `WRANGLER_SEND_METRICS=false`
la ferme, mais je ne l'ai pas vérifié ici). Un refus nomme son hôte : on l'ajoute alors à
la liste.

---

## 4. Ce qui ne change pas, et ne doit pas changer

- **Le témoin vaut trente minutes.** `scripts/deploy-zeuge.mjs` écrit `.deploy-zeuge.json`
  seulement après un wrangler de staging rendu sans erreur, et
  `scripts/lib/divergenz.mjs:49` ne l'accepte que pendant `ZEUGE_FRIST_MS`. Les deux
  mondes se posent donc d'affilée, depuis le même `dist`. Un conteneur qui poserait la
  production seule serait refusé, et il aurait raison.
- **Un seul build sert les deux mondes.** Ne jamais recompiler entre le staging et la
  production : ce serait deux paquets, et le témoin ne vaudrait plus rien.
- **L'A/B se juge sur le contenu**, jamais sur un code HTTP : le worker rend le repli SPA
  sur tout chemin inconnu, donc 200 avant comme après. Et une sonde jouée trop tôt
  mesure le cache du bord : attendre 45 s.
- **Cette chaîne publie l'app, et rien d'autre.** Elle ne touche pas à `supabase/` : un
  train qui porte une migration garde son geste séparé, et les identifiants de base ne
  sont pas parmi les six secrets ci-dessus. L'en-tête que la coordination envoie à la
  poseuse commence d'ailleurs par « ① migration oui/non », et la réponse reste la même
  depuis un conteneur.
- **Rien n'a été pré-autorisé.** Je n'ai ajouté aucune règle de permission pour ces
  commandes : une session cloud demandera, comme ici, et une permission accordée d'avance
  à un script qui publie la production serait exactement le genre de droit qui s'oublie.
- **La production reste une fenêtre où le propriétaire parle.** Avec les six secrets posés, une
  session cloud peut poser le staging de bout en bout, seule. Pour la production, il faut
  ouvrir cette session et lui donner l'ordre dedans.

---

## 5. Ce qui a été éprouvé, et ce qui ne l'a pas été

Éprouvé sur le poste, le 26.10 vers 14 h 30 :

- **`cloud-secrets.mjs`, sept cas**, avec des valeurs **fausses** écrites hors du dépôt :
  environnement vide (refus nommant les cinq variables), même clef pour les deux mondes
  (refus), même adresse (refus), cas normal (fichier écrit, relu à l'identique par le
  motif du garde-fou), second passage sans `--ueberschreiben` (ne touche à rien),
  `--ohne-push` (écrit la ligne vide et dit ce qu'elle coûte), fichier présent mais
  incomplet (refus nommant la ligne que le garde ne lirait pas). Le `.env` réel du poste
  est resté intact, 818 octets avant comme après.
- **Le banc : 8 cas, 8 verts.** Joué avec un vitest apporté par npx et une configuration
  nue, hors du dépôt, parce que cet arbre n'a pas les dépendances de la maison. Il
  n'a donc **pas** été joué dans la composition de la maison (ses `setupFiles`) : c'est à
  la prochaine passe de bancs de le dire.
- **Témoin de mutation : le banc mord.** On a cassé, une à une, les trois choses qu'il
  garde, et il a rougi chaque fois : une variable neuve de `.env.example` ignorée du
  poseur (① rouge), le garde-fou changeant sa lecture du `.env` (② rouge), une
  publication glissée dans le mode `pruefen` (⑦ rouge). Les quatre fichiers touchés sont
  revenus à l'identique, md5 par md5.
- **`pose-cloud.sh`** : syntaxe, refus des modes inconnus, et le refus nommé de l'étape ②
  sur cet arbre.

Et deux défauts trouvés **en la jouant**, pas en la relisant : l'ordre des autorités
entre le fichier et l'environnement (la chaîne mourait sur un poste qui a son `.env`), et
une étape qui mesurait la présence d'un dossier au lieu de celle de l'outil (le build
mourait trois lignes plus bas sur un « vite introuvable » en allemand). Les deux sont
corrigés, et le pourquoi est écrit dans les deux fichiers.

**Pas éprouvé, et pourquoi :**

- **le build et le garde-fou dans cette chaîne.** Cet arbre n'a aucune dépendance :
  `node_modules` y est un lien vers `/c/Users/wilfr/josan-pose/node_modules`, qui est
  vide. La chaîne s'arrête donc à l'étape ②, en le disant, et je n'ai pas joué de
  `npm ci` à travers ce lien.
- **`wrangler whoami` et toute publication.** Il n'y a pas de jeton Cloudflare dans cette
  fenêtre, et je n'ai pas cherché à en lire un.
- **la chaîne dans un vrai conteneur cloud.** Impossible avant que les six secrets soient
  posés, et ils n'appartiennent qu'à le propriétaire.

Le premier `pose-cloud.sh pruefen` joué dans un conteneur est donc la vraie mesure. Tant
qu'il n'a pas été joué, ce fichier décrit une chaîne éprouvée par morceaux, pas une pose
cloud réussie.
