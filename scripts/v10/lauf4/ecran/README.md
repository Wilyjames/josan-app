# LAUF 4, le joueur de l'écran (lot K9)

Wortlaut 540 et 541. Concept : `docs/KONZEPT-VOLLUNTERNEHMENSTEST-LAUF-4-2026-10-11.md`, §4.2, §5, §12 décisions 2 et 8.

Ce dossier joue à l'écran, dans Chrome par Playwright, les gestes structurés du Drehbuch (`docs/AUTOPILOT/VT2609/LAUF-4/drehbuch/`, lus par `liesDrehbuch` de `scripts/v10/lauf4/geste-schema.mjs`), contre la base du staging, sur une copie figée du paquet en ligne. Il écrit une ligne de preuve par geste dans `docs/AUTOPILOT/VT2609/LAUF-4/BEWEIS-<jour>.jsonl`, au format du LAUF 2.

Rien ici ne se lance au cloud de construction : le jeu d'écran se fait sur le PC de le propriétaire, où vivent les comptes de test, ou dans l'environnement du cloud « Josan LAUF 4 Écran » quand le propriétaire y a rangé le mot de passe de campagne.

## Les fichiers

| Fichier | Rôle |
|---|---|
| `spielen.mjs` | Le joueur : un jour, à blanc ou pour de bon |
| `tagesplan.mjs` | L'ordre d'un jour : `uhr`, puis `nach`, puis l'histoire avant les essais |
| `uhr.mjs` | L'horloge de la maison (celle de `schirm.mjs`), posée par `addInitScript`, avec le `pointerdown` du correctif du LAUF 3 ; jamais `page.clock` |
| `konten.mjs` | Un contexte par compte, trois au plus, états de session hors du dépôt, répartition `--konten` |
| `seite.mjs` | Agir et lire par les ancres de la maison ; JosanWahl ; adresses de l'app ; relevé de la page |
| `schritte.mjs` | Les pas d'un geste, en données |
| `verbot.mjs` | L'essai interdit : par l'interface, puis par la base avec la session du profil |
| `ursache.mjs` | La cause d'un échec, dans l'ordre : session, écran, couche, objet, valeur |
| `beweis.mjs` | La ligne BEWEIS (clés du LAUF 2, puis celles du LAUF 4), jamais un secret |
| `kopie.mjs` | La copie figée : figer, vérifier, servir, ou télécharger depuis le staging |
| `anmelden.mjs` | L'état de session d'un compte, créé une fois par la porte de connexion de la maison, sous la garde réseau de M3 |
| `pruefen.mjs` | « L'écran saura-t-il jouer ce geste ? », sans navigateur ni base : pour les lots qui écrivent des gestes |
| `chromium-resoudre.mjs` | Le Chromium déjà installé, trouvé sans réseau (`PLAYWRIGHT_BROWSERS_PATH`) |
| `rezepte.mjs`, `rezepte/` | Les gabarits de pas, un par famille de recette : un geste sans pas propres prend ceux de sa famille |
| `p5.mjs` | Les écrans P5 n'ont pas d'adresse : leur vue hôte et les ancres de leur porte, lues dans l'app |
| `leseplan.mjs` | Qui lit quel P5, à quel passage, après quel geste : le plan de lecture de la fenêtre, pour la phase F |
| `schirmnamen.mjs` | Les noms d'écran du Drehbuch, lus dans l'inventaire de l'app : l'id, le titre allemand, l'onglet, le P5, la cloche |
| `probe.mjs` | La répétition à sec, SANS navigateur : des jours entiers joués sur la doublure, pour arriver au PC sans faute évitable |
| `netz.mjs` | La garde réseau du jeu à blanc, scellée : seule la copie figée répond, tout le reste est abandonné et noté |
| `kamera.mjs` | La fausse caméra du Material (vidéo de QR, BarcodeDetector par jsQR) |
| `doublure.mjs` | La doublure de navigateur des bancs purs (aucun Chrome) |
| `code-servi.mjs` | Les ancres du code que la copie figée SERT (révision de `LAUF-4/CODE-SERVI.json`, ou `--code-servi <rev>`) : littéraux et préfixes bâtis, lus par `git grep`. La couverture minimale n'y prend que des gestes dont l'ancre d'action est servie |
| `couverture-minimale.mjs` | L'ensemble minimal de gestes jouables qui touche chaque cellule du registre et chaque fonction une fois, dépendances `nach` comprises : `LAUF-4/ECRAN-COUVERTURE-MINIMALE.json`, joué par `spielen.mjs --tag <jour> --liste <ce fichier>` |

## Le premier jeu sur le PC

Toutes les commandes se tapent depuis la racine du dépôt, dans PowerShell, avec `$env:TZ = "Europe/Berlin"` posé dans la fenêtre. Le navigateur est le Chrome installé (canal `chrome`) : Playwright ne télécharge rien (`$env:PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD = "1"` avant `npm ci`).

### 1. Figer la copie du paquet

Le paquet joué est celui qui est en ligne au J0, octet pour octet. Deux chemins, au choix de la coordination :

```
node scripts/v10/lauf4/ecran/kopie.mjs herunterladen --von https://josan-app-staging.josan-cockpit.workers.dev --erwartet index-B5qs7fIN.js
```

ou, si le `dist` du commit déployé est déjà construit sur la machine :

```
node scripts/v10/lauf4/ecran/kopie.mjs einfrieren --von dist --erwartet index-B5qs7fIN.js
```

`--erwartet` est le nom du morceau d'entrée lu sur les deux mondes. La copie va sous `%USERPROFILE%\JosanV10\lauf4-kopie\index-B5qs7fIN\`, avec `KOPIE-MANIFEST.json` (l'empreinte de chaque fichier). Puis, dans une fenêtre à part qui reste ouverte :

```
node scripts/v10/lauf4/ecran/kopie.mjs servieren --kopie "$env:USERPROFILE\JosanV10\lauf4-kopie\index-B5qs7fIN" --port 4609
```

Avant chaque journée, ou après un arrêt, la copie se revérifie seule, sans la servir :

```
node scripts/v10/lauf4/ecran/kopie.mjs pruefen --kopie "$env:USERPROFILE\JosanV10\lauf4-kopie\index-B5qs7fIN"
```

Sortie 0 si toutes les empreintes concordent, 1 au premier écart, chaque écart nommé (ajouté, modifié, absent).

Le serveur relit chaque empreinte avant de servir : une copie touchée n'est pas servie. Il refuse toute requête dont l'hôte ne mène pas au staging selon `umgebungVonHost` : `http://localhost:4609` brancherait l'app sur la PRODUCTION. L'adresse est `http://lauf4.staging.localhost:4609/` (Chrome envoie `*.localhost` sur la machine elle-même). Deux écarts au Worker, voulus : ni `Strict-Transport-Security` ni `upgrade-insecure-requests`, parce que l'adresse locale est en http.

Le port est fixe : un état de session vaut pour UNE origine (`http://lauf4.staging.localhost:4609`). Changer de port demande de reconnecter tous les comptes.

### 2. Enregistrer les états de session, une fois

Les profils Chrome de `scripts/v10/oeil/vt2609-profile.mjs` portent la session des comptes sur l'adresse du staging, pas sur celle de la copie. Playwright a besoin d'un état (`storageState`) par compte, pour l'origine de la copie. `anmelden.mjs` le crée par la porte de la maison, `anmeldenVt2609ImFenster` (`scripts/v10/oeil/vt2609-anmeldung.mjs`), qui lit le mot de passe dans le coffre DPAPI du PC (ou dans `JOSAN_V10_KAMPAGNE_PASSWORT` au cloud) et le tape dans le formulaire :

```
node scripts/v10/lauf4/ecran/anmelden.mjs --pruefen
node scripts/v10/lauf4/ecran/anmelden.mjs
```

Le premier dit, pour chacun des trente comptes (quinze rôles et M01 à M15), si son état porte une session et jusqu'à quand. Le second connecte ceux qui n'en ont pas. `--konten p-rolle-lohn,p-vt2609-m03` limite la liste, `--neu` reconnecte même un état vivant, `--sichtbar` montre la fenêtre.

Les états vivent dans `%USERPROFILE%\JosanV10\lauf4-state\<compte>.json` (`--state-dir` ou `JOSAN_LAUF4_STATE` pour changer). Un état porte un jeton : le joueur refuse un dossier d'états qui serait dans le dépôt. La connexion se fait dans un contexte sans trace, refermé avant le jeu ; `anmelden.mjs` refuse de démarrer si `DEBUG` demande les journaux de Playwright ou si `PWDEBUG` est posé (ils écriraient le texte tapé).

Après chaque geste, le joueur réécrit l'état du compte : le refresh token tourne à chaque chargement de l'app, et le prochain contexte doit repartir du jeton vivant. Un compte ne s'ouvre jamais sur deux machines à la fois ni dans deux navigateurs.

### 2 bis. Juger les gestes avant tout navigateur (depuis le cloud aussi)

```
node scripts/v10/lauf4/ecran/pruefen.mjs [--tag 2026-11-26] [--drehbuch D] [--banc-anker F]
```

Il lit les gestes et dit, geste par geste, ce qui empêcherait l'exécuteur générique de les jouer : une porte sans un seul pas, un pas sans ancre ou sans valeur, un écran qui n'est pas une adresse de l'app ou dont l'id n'est pas une vue (« wochenplan » est le libellé du menu, la vue est « plan »), un compte d'acteur ou de lecteur inconnu, un essai interdit sans ancre d'action ou dont `eingabe.basis` est fautif, une caméra mal décrite. Sortie 0 si tout est jouable, 1 sinon, chaque faute nommée avec l'id du geste.

Il sépare deux états : « jouable pour de bon » et « jouable à blanc, recette à écrire » (une porte sans pas, mais avec ses ancres). Il ne dit pas si une ancre existe dans l'app : cela se mesure à l'écran, ou avec `--banc-anker` quand le banc a rendu son balisage. Ce qu'il ne sait pas, il le compte à part au lieu de le déclarer vert. Il ne demande ni navigateur, ni base, ni état de session : les lots du cloud le lancent en secondes sur leurs propres gestes.

### 3. Jouer un jour à blanc, sans rien écrire

```
node scripts/v10/lauf4/ecran/spielen.mjs --tag 2026-11-26 --trocken
```

À blanc, le joueur ne clique sur aucune action qui agit, ne remplit aucun champ, n'envoie aucune requête vers la base. Il ouvre l'écran de chaque geste (seulement s'il est au menu du profil, parce qu'une adresse refusée s'écrit au Verlauf), lit l'ancre de l'action, puis chaque ancre de `lesen` sous le profil de chaque lecteur, et écrit `docs/AUTOPILOT/VT2609/LAUF-4/TROCKEN-2026-11-26.jsonl` (statuts `ANKER_OK`, `ANKER_FEHLT`, `BLOCKED`, `SKIP`).

**Et rien ne sort de la machine : la garde est SCELLÉE, par construction.** Demande du dirigeant de la phase F le 12.10, après la mesure du lot M3 (le joueur ne cliquait rien et le staging recevait des écritures à la première passe, parce que l'app rejoue sa cascade en se chargeant : les Wächter de la barre, les cloches). Une liste de chemins connus est une promesse, elle vaut ce que valent les mesures de la veille. La garde a donc été renversée :

1. Chaque contexte route **tout** (`**/*`), pas seulement la base.
2. **Une seule origine répond** : celle de la copie figée, servie en local (`http://lauf4.staging.localhost:4609`). Tout le reste est abandonné du côté du navigateur, quel que soit l'hôte, la méthode et le chemin, mesuré ou non, et une adresse illisible aussi.
3. **Chaque refus est noté** sous le geste en cours, et la preuve s'écrit à côté du BEWEIS : `ABGEWIESEN-<jour>.json` (la règle, le mode, les refus groupés par cible avec leur nombre et les gestes, puis la liste entière). La note ne porte **que les NOMS** des paramètres de requête, jamais leurs valeurs ni un en-tête, parce qu'une valeur peut être un jeton ; l'écriture est refusée si la trace d'un secret s'y trouve.
4. **Pas par promesse** : si la garde ne peut pas être posée (un contexte qui n'accepte pas de route), le jeu à blanc **ne démarre pas**, cause `garde`.
5. **Ce qui sortirait malgré elle est mesuré**, pas supposé : une requête abandonnée échoue, une requête servie finit, donc toute fin vers une autre origine que la copie figée est une FUITE. Elle est notée `SORTIE MALGRÉ LA GARDE` et **fait rougir le jour**, même si tous les gestes sont verts.

**La preuve se refait sans navigateur, sans base et sans réseau** — c'est ce qui sépare « par construction » d'une promesse :

```
node scripts/v10/lauf4/ecran/netz.mjs
```

Elle ne soumet pas à la garde une liste choisie par K9 : elle lit dans `src/` tous les hôtes extérieurs que l'app nomme, toutes ses fonctions rpc et toutes ses tables, et demande à la garde ce qu'elle en fait. Mesuré le 12.10 : **208 adresses construites par l'app (46 hôtes extérieurs, 34 fonctions rpc, 23 tables), 206 arrêtées, 2 passées — les deux de la copie figée.** En mode `--lesen-durchlassen` : 139 arrêtées, 69 passées, toutes vers la base et aucune en écriture. Le code de sortie vaut 1 si autre chose que les deux adresses de la copie passe.

**Ce qu'un jeu à blanc scellé ne mesure pas, et il faut le dire :** les écrans arrivent sans leurs données. Il prouve que les écrans s'ouvrent, que les pas se résolvent et que les ancres de la coque existent ; il ne prouve pas l'existence d'une ancre qui n'apparaît qu'une fois les données chargées. Pour cette répétition-là, et **seulement sur demande explicite**, `--lesen-durchlassen` laisse repasser les LECTURES de la base : les lectures HTTP, celles faites en POST (`rpc/…_lesen`, `…_laden`, `…_holen`) et la porte des sessions (`/auth/v1/…`), sans laquelle le jeton ne se rafraîchit plus. Le tri ne se fait jamais par la méthode seule : chez Supabase, `POST /rest/v1/rpc/plan_woche_lesen` est une lecture (36 appels mesurés par M3 sur dix gestes), et la bloquer viderait les écrans qu'on vient vérifier. Aucune écriture ne passe pour autant, et la preuve porte `modus: "trocken-lesen-offen"` : ce mode n'est pas scellé, et il le dit.

**Les service workers sont bloqués à blanc**, parce que Playwright n'intercepte pas leurs requêtes : `context.route` ne voit que le trafic des pages, et l'app enregistre un service worker en build de production (`src/main.jsx:137-141`), donc sur la copie figée. Sans ce blocage, la cascade sortait par cette porte sans qu'aucune route ne la voie — c'est le trou que la mesure de M3 montrait encore après la pose de la garde. Un service worker déjà posé par une session d'avant est retiré dans la page. Au jeu réel, rien de tout cela n'est bloqué : le service worker fait partie de l'app qu'on mesure. Le joueur écrit au démarrage que la garde est posée et les service workers bloqués, pour que la mesure le voie.

Un geste qui ne nomme que sa famille de recette et ses ancres (`rezept`: `{ familie, anker }`, sans `schritte`) est traversé à blanc : chaque ancre nommée est attendue, rien n'est touché, et la preuve dit « ancres seules : les pas restent à écrire ». Le jeu réel, lui, le refuse avec la cause `rezept` : un clic ne se devine pas, l'ancre peut être une ligne ou une carte, et un clic au hasard écrirait dans le monde du test.

C'est la porte de sortie de la phase D : zéro ancre manquante, zéro recette sans geste.

### 3 bis. Donner le fichier au comparateur, et le piège du nom

C'est l'étape qui manquait à ce README, et c'est celle où une course se perd. **Un jeu à blanc n'écrit PAS `BEWEIS-<jour>.jsonl`**, parce qu'une preuve à blanc n'est pas une preuve : il écrit `TROCKEN-<jour>.jsonl`, dans le même dossier. Le comparateur, lui, cherche `BEWEIS-<jour>.jsonl` par défaut. Lancé sans rien dire, il ne trouvera donc rien et annoncera « pas de ligne à l'écran », ce qui ressemble à un échec de l'exécuteur et n'en est pas un.

Il faut le lui nommer :

```bash
node scripts/v10/lauf4/vergleich.mjs --tag 2026-11-26   --ecran docs/AUTOPILOT/VT2609/LAUF-4/TROCKEN-2026-11-26.jsonl
```

Trois choses à savoir avant de lire son verdict :

1. **sans colonne banc, tout sort OFFEN**, et c'est normal : le comparateur confronte DEUX relevés. Sur un jour à blanc sans `BEWEIS-BANC-<jour>.jsonl`, attendez-vous à autant d'OFFEN que de gestes, et ce n'est pas un rouge de l'écran ;
2. **une valeur n'est chiffrée que si le lecteur du geste porte le même `was` que la valeur attendue.** Mesuré au train 33 : 80 valeurs sur 5 129. Le reste sortira en `werteOffen`, et le comparateur n'aura rien à comparer. Ce n'est pas un défaut de la course ;
3. **`herkunft.paket` vaut `null` si la copie figée n'est pas servie.** Au jeu réel, `spielen.mjs` refuse de démarrer sans elle (sortie 2, avec le chemin du manifeste attendu) ; à blanc sur un autre sol, la preuve dira `null` plutôt que de prétendre.

Et l'ordre de passage, si la course doit être relancée : `kopie.mjs servieren` tourne dans sa propre console et ne rend pas la main ; `spielen.mjs` vérifie le paquet servi AVANT d'ouvrir un navigateur et sort 2 si l'empreinte ne correspond pas, donc un démarrage qui échoue tout de suite est presque toujours le serveur de la copie, pas l'exécuteur. `--fortsetzen` reprend un jour sans rejouer ce qui est déjà vert.

### 4. Jouer pour de bon (après le banc vert, phase F)

```
node scripts/v10/lauf4/ecran/spielen.mjs --tag 2026-11-26
```

Une ligne par geste dans `BEWEIS-2026-11-26.jsonl`. Un rouge garde sa trace Playwright sous `%USERPROFILE%\JosanV10\lauf4-traces\2026-11-26\` ; le BEWEIS ne porte que son nom. Une trace contient les en-têtes du réseau, donc le jeton de la session : elle ne se commite pas et ne se partage pas hors de la machine. `--fortsetzen` reprend un jour sans rejouer ses gestes déjà verts.

## Le cloud « Josan LAUF 4 Écran »

Mêmes commandes, sous bash, avec trois différences : `export TZ=Europe/Berlin` ; `NODE_USE_ENV_PROXY=1` devant `kopie.mjs herunterladen` (Node lit alors le proxy du cloud) ; le Chromium de l'image au lieu de Chrome, `--kanal chromium`.

Rien ne se télécharge : avec `--kanal chromium` et sans `--chrome-pfad`, le joueur prend le Chromium déjà installé, trouvé par `chromium-resoudre.mjs` sous `PLAYWRIGHT_BROWSERS_PATH` (la révision la plus récente qui porte un binaire), et il écrit au démarrage le chemin qu'il a pris. Le réseau du cloud peut refuser `cdn.playwright.dev` : c'est ce repli qui sauve la journée. Pour le voir à la main :

```
ls -d /opt/pw-browsers/chromium-*/chrome-linux*/chrome
node -e 'import("./scripts/v10/lauf4/ecran/chromium-resoudre.mjs").then((m) => console.log(m.resoudreCheminChromium()))'
```

`--chrome-pfad <binaire>` reste là pour imposer un autre navigateur. Le mot de passe de campagne vient de `JOSAN_V10_KAMPAGNE_PASSWORT`, posée par le propriétaire dans les réglages de l'environnement, jamais ailleurs.

La répartition des comptes entre le PC et le cloud se donne à chaque commande, par `--konten` (une liste, ou `@fichier` avec un compte par ligne) et `--maschine` (le nom porté au BEWEIS). Un geste dont l'acteur est sur l'autre machine est `SKIP` avec ce motif ; un lecteur sur l'autre machine est noté « autre machine », sans être ouvert.

## Ce que l'exécuteur attend d'un geste

Le schéma est celui de `geste-schema.mjs`. Pour l'écran, quatre champs comptent en plus :

| Champ | Contenu |
|---|---|
| `rezept.schirm` | L'écran de départ : une vue de la coque (`plan`, `loehne`, `datencenter`…, la semaine du jour s'ajoute pour les écrans qui en portent une), un onglet du Mitarbeiter (`ma/plan`, aussi écrit `ma-tab:plan`, `ma-tab-plan` ou `ma-plan`), un chemin (`/plan/kw48-2026/kasten-3`), ou `{ "view": "plan", "objekt": { "art": "kasten", "bi": 3 } }`. La forme de la maison est acceptée telle que les gestes convertis l'écrivent : `durchfuehrung › Zeiterfassung`, `defizit (Wirtschaft)`, `antr (KOMMUNIKATION › Anträge)`. **Un onglet nu est un onglet pour qui n'a que des onglets** : pour un lecteur `mitarbeiter`, `heute`, `plan`, `antr`, `material`, `chat`, `stunden` et `profil` sont ses onglets (804 lectures mesurées) ; pour un profil de bureau, les mêmes mots restent des vues (751 écrans mesurés). C'est le profil qui lit qui tranche, jamais le mot seul. Seule la vue porte l'adresse ; le volet et la précision sont gardés et nommés (ils s'ouvrent par un pas, `klick` sur leur ancre), et un échec les cite au lieu de dire « ancre absente » |
| `rezept.schritte` | Les pas, en données (table ci-dessous) ; `eingabe.schritte` est lu aussi |
| `lesen[].schirm`, `lesen[].anker`, `lesen[].wert`, `lesen[].zustand`, `lesen[].ohne`, `lesen[].zeuge`, `lesen[].konto` | Chaque lecteur, relu sous son compte : le sien s'il le nomme, celui de l'acteur pour le même profil, sinon le compte du profil de bureau. Un lecteur Mitarbeiter qui ne nomme pas son compte prend l'homme que le GESTE nomme (`eingabe.maId`, `mitarbeiterId`, `maIds` à un seul élément, ou le suffixe de l'id du geste, « …|M03 ») : jamais un homme au hasard, et la preuve porte toujours le compte qui a lu (`gelesen[].konto`). `wert` : un nombre (lu à l'allemande, à 0,005 près), un texte (égalité), ou `{ "enthaelt": "…" }`. `zustand` : `disabled`, `selected`, `checked`, `pressed`, `expanded`, `sichtbar`, ou un mot lu dans `data-status`, `data-zustand`, une classe, `aria-label` ou `title`. `ohne` : l'ABSENCE, voir plus bas, et il exclut `wert` et `zustand` sur le même lecteur |
| `eingabe.basis` | Pour le mauvais acteur : `{ "art": "rest", "tabelle": "app_state", "methode": "PATCH", "filter": { "key": "eq.state:lohn" }, "body": { … } }` ou `{ "art": "rpc", "rpc": "…", "args": { … } }` |
| `eingabe.kamera` | `{ "qr": "<texte du QR>" }` ou `{ "folien": [{ "text": "…", "sekunden": 6 }] }` |
| `ecran` | `{ "spielbar": false, "motif": "…" }` : le geste est `SKIP` avec son motif (le push, par exemple, reste sur un vrai Chrome) |

Les pas :

| Pas | Effet | À blanc |
|---|---|---|
| `{ "geh": "<écran>" }` | Aller à un écran, par l'adresse de l'app, par le chemin du bouton Retour (donc par `go`, qui juge les droits) | joué |
| `{ "klick": "<ancre>", "nav": true }` | Un clic de navigation (onglet, volet) | joué |
| `{ "klick": "<ancre>" }` | Un clic qui agit | arrêt : l'ancre doit être offerte |
| `{ "doppelklick": "<ancre>" }` | Le vrai double clic | arrêt |
| `{ "fuelle": "<ancre>", "wert": "…" }` | Un champ, puis on le quitte (les `onBlur` écrivent) | arrêt |
| `{ "waehle": "<ancre>", "text": "…" }` | Une liste, JosanWahl ou native ; ou `"rang": n`, ou `"wert": "…"` (le `data-wert` de l'option) | arrêt |
| `{ "taste": "Enter" }` | Une touche | arrêt |
| `{ "bestaetige": true }` | La boîte de question de l'app : le mot demandé, puis le bouton principal | arrêt |
| `{ "lade": "<ancre>", "name": "<nom.pdf>", "typ": "<type mime>" }` | Déposer un fichier dans un `input[type=file]`, même caché | n'agit pas à blanc |
| `{ "zeichne": "<ancre>" }` | Un trait, pour une signature sur canvas | n'agit pas à blanc |
| `{ "warte": "<ancre>" }` | Attendre une ancre | joué |
| `{ "lies": "<ancre>", "wert": …, "zustand": … }` | Une relecture en cours de geste | présence seule |

**Un pas peut porter une condition**, lue dans la page juste avant lui : `"wenn": "<ancre>"` (le pas ne se joue que si l'ancre montre un élément visible) ou `"wennNicht": "<ancre>"` (seulement si elle n'en montre aucun). C'est une lecture : elle se lit aussi à blanc, avec jusqu'à 4 s d'attente pour ne pas prendre une page encore en chargement pour une absence. Un pas sauté s'écrit au journal du geste (`uebersprungen`), avec l'ancre et ce qui a été lu. Usage : `rz-el-schicht` ouvre la ligne du chantier si elle existe (`wenn`) et ne pose un Kasten neuf que sinon (`wennNicht`) — décision de le propriétaire du 05.11, plus aucun jumeau. Les deux clefs sur un même pas, ou une condition sans ancre, sont refusées par `pruefeSchritte`.

**Un pas peut mesurer** (05.11.2026) : `{ "miss": "<ancre>", "als": "<nom>" }` retient le nombre d'éléments visibles de l'ancre ; avec `"attr": "data-zeile"`, la plus grande valeur numérique de cet attribut parmi eux. Les pas suivants citent la mesure par `${mess.<nom>}` (ou `$mess.<nom>` entier). Avec `"soll"` (un nombre ou une mesure) et `"plus"` (un entier), la mesure est EXIGÉE et attendue jusqu'au délai. C'est une lecture : jouée aussi à blanc. Une mesure citée avant d'être prise est une faute de `pruefeSchritte` ; une mesure absente au jeu (pas sauté) est un rouge `rezept`. `rz-el-schicht` s'en sert pour viser la ligne que « + Mitarbeiter » vient d'ajouter (une ligne de plus, `data-zeile` la plus grande) et exiger une ligne de cet homme de plus qu'avant, au lieu de se satisfaire d'une ancienne ligne du Kasten réutilisé.

Une valeur `"$eingabe.<chemin>"` se lit dans `eingabe` du geste, **dans l'ancre comme dans la valeur** : un gabarit de famille peut donc dire `{ "klick": "$eingabe.antwortAnker" }` sans connaître les trois réponses possibles d'une Schicht.

**Et `${eingabe.<chemin>}` s'interpole À L'INTÉRIEUR de la chaîne**, depuis le 12.10 au soir. Mesure de CET : sur quinze portes sondées, treize étaient bloquées par la **structure** et non par les ancres, parce qu'une ligne de liste se vise par un sélecteur composé — `[data-anker="woerterbuch-vorschlag"][data-id="${eingabe.id}"]` (`WoerterbuchSchirm.jsx:56-64`), `mlv-storno-${eingabe.id}` (`MaterialLageVerbrauch.jsx:421-437`) — et la forme entière ne valait que pour une chaîne entière. Les deux formes coexistent, et elles ne font pas la même chose : `"$eingabe.n"` **garde le type** de la valeur (un nombre reste un nombre), `"${eingabe.n}"` rend une chaîne.

`zustand` se résout comme l'ancre et la valeur, ce qui fait servir **un seul gabarit au retrait et à la rendue** (`{ "lies": "$eingabe.zelle", "zustand": "$eingabe.vorher" }`, la case cochée avant le clic, décochée après), et l'état attendu se dit dans les deux sens : `checked` comme `unchecked` (de même `unselected`, `unpressed`, `unexpanded`), lus dans les attributs et jamais dans un mot seul.

**Un chemin cité qui ne se lit pas ne devient jamais du vide** : une ancre à trou cliquerait la mauvaise ligne, ou rien, et on appellerait ça un vert. Trois gardes : `pruefeSchritte` le dit **avant le premier clic** quand on lui donne `eingabe` ; le joueur transforme le refus en cause `rezept` au lieu de lever au milieu du geste ; et `fehlendeWerte` compte les chemins cités **en plus** de `braucht`, si bien qu'un gabarit qui cite `${eingabe.id}` l'exige sans que son auteur ait à le répéter.

### Ce qui est ouvert par-dessus l'écran mange les clics

Mesuré au navigateur par la fenêtre de la porte 3 le 13.10 : la fiche du Datencenter s'ouvre en **modal** dont le fond `.modal-bg` intercepte **tous** les clics, le menu devient inatteignable, et c'est ce qui a arrêté sa première passe. Sans fermeture, tous les pas suivants échouent sur un sol muet, et on lit ça comme des ancres absentes.

`navigieren` referme donc ce qui est ouvert avant de demander une adresse, par le `×` de la maison (`.m-x`, vingt occurrences dans `src/`), qui est un pur fermer : pour la fiche du Datencenter il appelle `setAnsicht(null)` (`DatencenterView.jsx:740`) et n'écrit rien. Le fait est dit dans le motif du pas, jamais silencieux.

**Une exception, et elle compte : une boîte de question (`.frage-box`) ne se referme jamais ainsi**, parce que son `×` **annulerait** la demande. Une question ouverte se répond par le pas `bestaetige`. Et une fenêtre sans `×` n'est pas forcée : on le dit, au lieu de cliquer au hasard pour sortir.

### Une ancre qui EST le panneau n'est pas le geste

Mesuré par M3 le 13.10 : `plan.import-vorschau` **est** le `div.modal-bg` (`App.jsx:3185`), et son `onClick` **ferme** quand on touche le fond. Cliquer cette ancre referme le panneau qu'on voulait ouvrir, et l'exécuteur conclut « rien ne s'est ouvert ». Pire pour ce lot : cette ancre est **listée comme ancre de volet** dans le registre de l'app (`schirme-nach-abbildung.json`), c'est-à-dire dans la table même que `voletOeffnen` clique.

`klicken` regarde donc **ce qu'est** une ancre avant de la cliquer : un fond de modal est refusé, art `panneau`, avec le motif « sa présence vaut constat, on ne la clique pas ». Un vrai bouton se clique comme avant.

**Mais la balise ne décide de rien, et c'est l'autre moitié de la règle.** Mesuré par la coordination le 13.10 au soir : une case du raster est un `div` à curseur pointeur qui ouvre le détail du Kasten, et la refuser au clic fermait cinq écrans pour rien. `klicken` ne refuse donc jamais sur la balise : seuls `disabled`, `aria-disabled` et `.modal-bg` l'arrêtent.

**Et une ancre de porte est souvent un CONTENEUR dont le geste est un enfant.** `assistent.reiter` est le `nav` (`AssistentFrage.jsx:600`), ses onglets sont `assistent.reiter-<id>` et portent le `onClick` (l. 603) : cliquer le `nav` ne fait rien, et l'exécuteur disait « cliqué ». C'était un faux vert. Quand l'élément n'a ni balise interactive, ni `role="button"`, ni `tabindex`, ni curseur pointeur, `klicken` descend d'**un seul cran** vers l'enfant dont le nom **prolonge** le sien, et le dit dans `statt`. Un cran, parce qu'au-delà ce ne serait plus une descente mais une recherche, et une recherche devine. La ressemblance ne descend pas : il faut un séparateur après le nom du conteneur, donc `assistent.reiterfrage` n'est pas un enfant de `assistent.reiter`. Et si rien ne s'applique, le clic part quand même, parce que React attache ses gestionnaires hors du DOM et qu'un refus fermerait des écrans pour rien, mais le résultat porte un `hinweis` qui le dit. Banc : `ecran-befehle` ⑭.

**Et un verbe qui agit n'ouvre rien.** Le registre donne les ancres d'un volet, et l'une d'elles peut être un bouton d'exécution : `voletOeffnen` refuse de cliquer une ancre dont le dernier segment est l'un des dix-huit verbes que M3 refuse au clic (`AKT_VERBEN` : `ja`, `nein`, `ausfuehren`, `senden`, `speichern`, `anlegen`, `loeschen`, `bestaetigen`, `abrechnen`, `melden`, `freigeben`, `buchen`, `absenden`, `starten`, `uebertragen`, `zuordnen`, `erfassen`, `abschliessen`). La liste est **déclarée, jamais devinée**, et le refus est dit. On ne paie pas une ouverture avec un acte dans les données.

### La liste noire par comportement, à côté de celle par verbe

La liste par verbe laisse passer `aufgabe-panel-pruefen`, et c'est mesuré : `istAktAnker("aufgabe-panel-starten")` rend vrai parce que `starten` est dans les dix-huit, `istAktAnker("aufgabe-panel-pruefen")` rend faux parce que `pruefen` n'y est pas, et ne devrait pas y être (« prüfen » veut dire constater dans la moitié de la maison). Les deux boutons écrivent pourtant au premier clic.

Ce qui décide n'est donc pas le mot, c'est le **comportement**, et l'app le déclare elle-même. Les six commandes du panneau des Aufgaben portent un champ `braucht` qui dit ce que la commande demande **avant** d'agir (`src/modules/todo/aufgabe.js:390-397`), et l'écran en tire tout (`AufgabePanel.jsx:248-260`) : `const offenbar = !!b.braucht;` puis `if (offenbar) { setOffen(…); return; } onBefehl(b, "");`. Avec `braucht` nul, le premier clic appelle la porte. Pas de champ, pas de « Bestätigen », rien à annuler. Avec `braucht` non nul, le clic n'ouvre qu'un champ. Rien à l'écran ne distingue les deux : même rangée, même classe, même libellé court.

Deux lois en sortent, et `befehle.mjs` les tient :

1. **la loi négative** : une ancre de commande sans question ne se clique jamais pour ouvrir un volet ni pour prouver qu'elle existe, au même rang qu'un verbe qui agit. `voletOeffnen` la refuse en nommant le motif ;
2. **la loi positive** : une recette qui **joue** une telle commande doit déclarer son écriture, c'est-à-dire nommer sa porte. Un geste qui clique `aufgabe-panel-pruefen` avec `tor` nul se dit lecture et écrit : le juge le refuse. Et un clic marqué `nav` sur une telle ancre est refusé **toujours**, parce que le jeu à blanc joue les clics de navigation : ce serait une écriture pendant une répétition qui ne doit rien toucher. `schreibt()` le tient aussi du côté de l'exécuteur, pour que la base soit protégée même si un geste passe.

**Et la liste se calcule, elle ne s'apprend pas.** `befehle.mjs` lit la table que l'app exporte, pas une copie : une septième commande à `braucht` nul serait dans la liste noire le jour de son commit. `mechanismusMessen` relit les deux lignes de l'écran qui fondent la loi, et `tabellenMessen` relève dans `src/` toute table de la même forme `{ anker, braucht }` : aujourd'hui une seule, les six commandes du panneau. Le jour où l'app en déclare une seconde, un banc rougit et la nomme.

Mesuré sur le Drehbuch du 13.10, sur 7 279 gestes : **7** jouent une commande sans question (tous `aufgabe-panel-pruefen`), **tous** nomment leur porte, **aucun** ne triche avec `nav`, et **2** essais interdits la visent. Ces deux-là sont légitimes, c'est tout le sujet de l'essai, et le BEWEIS les **déclare** : si l'app laisse passer, l'écriture part au premier clic, sans dialogue à annuler. La loi ne corrige donc rien aujourd'hui ; elle garde.

### Un état écrit en phrase ne se tranche pas sans écran

Trouvé en mesurant la loi ci-dessus. Les trois lecteurs de `aufgabe-panel-pruefen` attendent l'état « erledigt, zu prüfen ». Hors du vocabulaire déclaré (`ZUSTAND_WOERTER`, quatorze mots), `zustandPasst` retombe sur son dernier barreau : il faut que la valeur attendue soit **contenue** dans le `status`, une classe, le libellé ou le `title` de l'élément. Un mot y arrive (« geprüft » est dans la pastille) ; une phrase presque jamais, et ce bouton-là porte « Prüfen » pour libellé, `btn-ghost` pour classe, et un `title` vide quand il n'est pas grisé.

Sur les 2 667 `zustand` déclarés : **aucun** du vocabulaire, **1 524** d'un seul mot, **1 143** de plusieurs, dont 188 sur des gestes déjà écartés avec leur motif. Le juge en compte donc **955** et ne les déclare ni verts ni rouges : savoir si la phrase se trouve quelque part dans la page se mesure à l'écran, et réécrire 955 lecteurs n'est pas la décision de ce lot. Le compte est reproductible (`node scripts/v10/lauf4/ecran/pruefen.mjs --still`), c'est tout ce qu'il peut offrir d'ici.

### Une absence se lit, et elle a besoin d'un témoin

Mesuré le 13.10, en comptant les états écrits en phrase : sur les 955, **362 ne demandaient pas un état du tout, elles demandaient une absence**, dont **275 fois la même** (« aucun avis de ce geste », sur la cloche), 16 sur `schale-glocke`, 7 sur `verlauf-zeile`. Et `lesenPruefen` exige au contraire qu'un élément **colle** : ces 362 lectures ne pouvaient pas passer, quoi qu'on fasse du vocabulaire des états. Ce n'était pas une question de mots, c'était **une capacité qui manquait à cet exécuteur**, et c'était donc ma faute, pas celle des lots qui écrivent les gestes.

Trois formes, sur un lecteur de `lesen` :

| Le lecteur | Ce qu'il demande |
|---|---|
| `{ "anker": "verlauf-zeile", "ohne": true, "zeuge": "verlauf.liste" }` | L'ancre ne montre **aucun** élément visible |
| `{ "anker": "glocke", "ohne": "Vollbackup erstellt" }` | L'ancre est là, et aucun des siens ne porte ce texte (égalité) |
| `{ "anker": "glocke", "ohne": { "enthaelt": "M10" } }` | L'ancre est là, et aucun des siens ne contient ce texte |

**Et le piège est tout le sujet : une absence est vraie sur une page vide.** Elle est vraie sur une page qui n'a pas chargé, sur un écran où l'on n'est jamais arrivé, sur une session expirée. Un vert ne vaut donc rien sans un **témoin** que le sol est là. Pour les deux formes avec un texte, le témoin est l'ancre elle-même : si elle est absente, la lecture est rendue **non concluante** (`ok: null`), jamais verte, et la phrase le dit. Pour `ohne: true`, le témoin est nommé par le lecteur (`zeuge`) ; sans lui, c'est l'arrivée à l'écran qui en tient lieu, et la lecture **le dit** aussi, pour qu'on ne lise pas un vert plus fort qu'il n'est. Le juge compte d'ailleurs les lectures d'absence et celles qui n'ont pas de témoin nommé.

Non concluant n'est pas neutre partout : **à blanc** c'est neutre (il n'y avait rien à prouver, et une lecture d'absence sans témoin n'a pas d'ancre à offrir, donc elle ne rougit pas), **au jeu réel** c'est rouge (on nous a demandé de prouver une absence, et le sol n'était pas là). `voletOeffnen` suit la même règle : il ne sonde jamais l'ancre d'un lecteur d'absence, qui est justement censée manquer, il sonde son témoin, sans quoi une absence réussie se serait lue « le volet ne s'est pas ouvert ».

Deux lectures qui se contredisent sont refusées par le juge : `ohne` avec `wert` ou `zustand` sur le même lecteur dit « rien de cela » et « ceci » à la fois. Le refus propose d'écrire deux lecteurs. Bancs : `ecran-befehle` ⑪, ⑫ et ⑬.

**Personne ne s'en sert encore** : les 362 sont écrits en `zustand`, et les réécrire est la décision des lots qui portent ces fichiers, pas la mienne. La clef est là, benchée, et le compte du juge est à zéro jusqu'au premier qui l'emploie.

### Une preuve d'ancre n'écrit jamais dans le monde

Règle de la porte 3, devenue opposable le 13.10 : une livraison qui montre un bouton d'exécution cliqué pour prouver une ancre est refusée. Elle avait trouvé `assistent.befehl.ja` né et actif à l'écran, l'a compté, et ne l'a jamais cliqué.

Chez cet exécuteur la règle est **câblée, pas documentée** : les pas qui lisent (`lies`, `warte`) ne cliquent pas — `schreibt()` dit qu'ils n'agissent pas, et `lesenPruefen`, `befundLesen`, `zahlLesen`, `wertPasst`, `zustandPasst` n'ont aucun clic dans leur corps. À blanc, aucun pas qui agit ne se joue du tout. Les seules fonctions qui cliquent sont `klicken`, `waehlen`, le choix de profil dans `ankommen`, et la fermeture d'une fenêtre — et un banc le tient en relisant le source (`ecran-schritte` ⑱) : si un clic apparaissait ailleurs, il rougirait.

### Ce qui est servi est confronté au manifeste, avant toute mesure

`manifestPruefen` vérifie la copie **sur le disque**, et ne dit rien de ce qu'un serveur répond. Un Vite oublié sur le port, une copie d'avant, ou un serveur lancé depuis un autre arbre répondent tout aussi bien sur `lauf4.staging.localhost:4609` — et on signerait un vert sur l'app de quelqu'un d'autre. La fenêtre Plugin l'a payé le 13.10 sur son propre terrain : son volet d'aperçu, lancé par NOM, servait l'arbre du checkout principal, **1 477 670 octets contre 1 628 911 attendus**, et quatre marqueurs à zéro occurrence.

Son terrain n'est pas celui de ce lot (un Vite avec `?dev=dispo`, pas la copie figée : `?dev=dispo` y est mort, le build de production fermant `harnischKonto` par `import.meta.env.DEV`), mais la discipline l'est : **on vérifie par marqueur AVANT de mesurer.** Et comme la copie est figée, le marqueur est le meilleur possible — le sha256 du **morceau d'entrée tel qu'il est servi**, confronté à `KOPIE-MANIFEST.json`. Le joueur le fait **avant d'ouvrir un navigateur**, et refuse de démarrer sinon, en nommant les deux empreintes.

**Les deux barres, dans l'ordre.** Le contrôle lit d'abord l'`index.html` servi et compare le **nom** du morceau d'entrée (`index-<empreinte>.js`) à celui du manifeste : le nom porte l'empreinte du contenu, donc il prouve **quel build** répond, et c'est la barre haute du vérificateur. Puis il compare le **sha256 du contenu** de ce morceau. Le nom d'abord parce qu'un autre build doit s'entendre dire « un autre build est servi », et non un 404 qui laisserait croire à un serveur cassé.

**Pourquoi le sha256 et pas un marqueur à compte.** M3 l'a mesuré le 13.10 avec témoin, sur trois paquets construits : `kastenFortsetzen`, `WOCHENPLAN_DICHTE_KEY`, `uebersetzungenLaden` et `zeilenOrdnen` lisent 0, 0, 1, 0 dans **les trois**, parce que le minificateur mâche ces noms. Sur un dist, un contrôle par marqueur à compte ne départage donc rien, et une fenêtre qui lit zéro conclurait « on me sert l'arbre principal » alors que son propre build lit zéro aussi. Ce contrôle est juste sur une **source** ou un Vite non minifié, pas sur un paquet construit. Pour une copie **figée**, qui a son manifeste, le sha256 du morceau d'entrée prouve l'**identité** du build, pas seulement sa lignée : c'est le contrôle le plus fort disponible, et il ne laisse passer aucun octet d'écart. L'outil `scripts/v10/lauf4/harmonie/paquet-servi.mjs` (lot M3) prouve la lignée par les littéraux, ce qui est la bonne réponse quand il n'y a pas de manifeste : les deux sont complémentaires.

Le manifeste porte aussi **le commit de l'arbre d'où sort la copie** (`baum`), et le joueur l'écrit au démarrage à côté du marqueur. Demandé par la coordination le 13.10 : la séance de la porte 3 avait tourné sur un arbre d'un cran en arrière du socle — sans conséquence cette fois, mais l'écart grandit train après train, et une séance qui ne nomme pas l'arbre servi ne se vérifie pas. Un arbre sale au moment du gel est dit comme tel. Hors d'un dépôt, le manifeste porte `null` : « inconnu » est une information, un hash inventé non.

Deux autres précautions tiennent déjà, et il vaut la peine de dire pourquoi : « Profil wählen » n'est pas l'app, donc `ankommen` traverse cette porte quand une seule tuile s'offre et **refuse de deviner** quand il y en a plusieurs (`« Profil wählen » offre N tuiles : le profil à choisir n'est pas nommé`) ; et le premier chargement se paie avant la montre, avec son budget propre (`--erste-ms`, 180 000 par défaut, là où 90 s était un pari — la fenêtre Plugin a mesuré 110 s pour un premier chargement, sur un Vite à froid et non sur la copie servie depuis le disque).

### La répétition à sec, sans navigateur

Le jeu à blanc réel (`spielen.mjs --trocken`) demande trois choses qui vivent sur le PC de le propriétaire et nulle part ailleurs : la copie figée servie en local, les trente états de session, et un Chrome. `probe.mjs` ne les remplace pas : il joue les **mêmes jours sur la doublure**, pour qu'on arrive au PC sans traîner une faute qui n'avait pas besoin d'un navigateur pour se voir.

```
node scripts/v10/lauf4/ecran/probe.mjs --ab 2026-12-10 --bis 2026-12-16
node scripts/v10/lauf4/ecran/probe.mjs --tag 2026-12-14
node scripts/v10/lauf4/ecran/probe.mjs                 # les 28 jours
```

**Ce qu'il prouve** : l'ordre du jour sur le vrai Drehbuch ; un compte par acteur et par lecteur, trois contextes au plus, l'état relu et réécrit ; l'arrivée sur l'écran de chaque geste et de chaque lecteur par les adresses de l'app (les P5 par leur porte) ; les pas résolus et joués dans l'ordre, aucun clic qui agit ; la garde réseau posée sur chaque contexte et **zéro requête sortie** ; une ligne BEWEIS par geste, et la cause de chaque rouge.

**Ce qu'il ne prouve pas, et il faut le lire avant d'y croire** : la scène est construite **depuis le geste lui-même**. Chaque ancre que le geste nomme est déclarée présente, et chaque valeur attendue est déclarée telle quelle. Donc une ancre qui n'existe pas dans la vraie app passe ici, et une valeur fausse passe ici. **Tout rouge rendu par cette répétition est une faute du Drehbuch ou de l'exécuteur, jamais de l'app ; et un vert ne dit rien de l'app.**

Un pas peut nommer un **sélecteur CSS** au lieu d'une ancre de la maison (`.btn-addp`, `.kf-entry.antr-vorschuss`) : l'exécuteur les accepte par construction, et la doublure porte une chaîne de classes sur un élément. Un sélecteur de descendance ou un `:nth-of-type` demanderait de maquetter le DOM de l'app, ce qui ferait de la répétition un décor : ceux-là sont **comptés à part** (`unlesbar` dans le rapport), et les gestes qui les nomment ne sont pas traversés ici.

Mesuré le 12.10 au soir, sur le socle `0e7437f88` : **les sept jours du 10 au 16.12, 761 gestes, 740 traversés (ANKER_OK), 13 SKIP annoncés, 8 BLOCKED**, tous sur le 15.12 et tous de cause `rezept` (les huit que le juge donne déjà à reprendre). **Zéro requête sortie, sur les sept jours.** Sur les 28 jours : 7 267 gestes, 2 487 traversés, 3 121 BLOCKED/`rezept`, 1 455 SKIP annoncés, 204 ANKER_FEHLT, et zéro requête sortie. Le code de sortie vaut 1 tant que ces huit-là n'ont pas leur recette. La sortie est `docs/AUTOPILOT/VT2609/LAUF-4/PROBE-TROCKEN.json`.

### La garde réseau de la connexion, et les jours que les outils balaient

Trois demandes du plan F1 (§5.1 et §4 point 5), mesurées le 12.10 au soir.

**La connexion n'écrit rien par GARDE, et plus par marge.** Le contrôle d'innocuité de M3 avait relevé que `anmelden.mjs` n'écrivait rien, mais que rien ne l'en empêchait : la cascade des sentinelles pouvait partir en même temps que la connexion. La garde y est posée **avant la première page**, et ce n'est pas la garde scellée du jeu à blanc : se connecter exige d'atteindre la base. Elle suit les deux lois mesurées de M3 — passent les lectures, y compris celles faites en POST (`rpc/…_lesen`, `…_laden`, `…_holen`), et toute la porte des sessions (`/auth/v1/…`) ; s'arrête tout le reste, nommé ou non, les six chemins d'écriture mesurés compris. Chaque refus est compté sous `anmeldung:<compte>` et dit en fin de connexion. Et comme ailleurs : **si la garde ne peut pas être posée, la connexion ne commence pas** (la page ne s'ouvre pas).

**Les jours que les outils balaient sont 28, pas 21.** `imFenster` comptait déjà les 21 jours de la fenêtre et les sept jours d'hiver ciblés, mais les outils de l'écran ne balayaient que les 21 : `pruefen.mjs` sans `--tag` jugeait 21 jours sur 28, et les sept derniers ne pouvaient pas être « déclarés fermés comme les autres ». Les jours du test s'appellent **`testTage()`** (21 + 7), et `pruefen.mjs` comme `leseplan.mjs` les prennent. `fensterTage()` garde ses 21 jours, et ce n'est pas un oubli : `joubar.mjs:40` compose ses jours de mesure en `[...fensterTage(), ...WINTERTAGE]`, et les y ajouter les lui compterait **deux fois** (mesuré : 35 entrées pour 28 jours).

**Le jour zéro est un jour du test.** `FENSTER.j0` (2026-11-25) est la veille du jour 1, donc hors de la fenêtre par construction : `pruefeGeste` rend « tag hors de la fenêtre » pour chacun de ses gestes, et M5 l'avait nommée d'avance dans son plan (`J0-PLAN.json`, champ `avertissement_fenetre` : « la SEULE faute attendue, nommée et non corrigée »). Les outils de l'écran retirent donc cette faute, **et elle seule, pour cette date seule** (`ohneJ0Fensterfehler`) : tout le reste du schéma est jugé comme pour n'importe quel jour, et un geste réellement hors fenêtre reste refusé.

```
node scripts/v10/lauf4/ecran/pruefen.mjs --tag 2026-11-25 --drehbuch <dossier J0>
```

Mesuré sur les dix gestes du `J0-PLAN.json` de M5 : **zéro faute de schéma** (la fenêtre ne bloque plus), mais zéro geste jouable, pour deux raisons qui ne sont pas la fenêtre — les dix portent un `akteur.konto` qui n'est pas un compte (« compte exact non relevé par M5 »), et les dix n'ont ni recette ni une seule ancre, donc ils ne se traversent même pas à blanc. La vraie correction de la fenêtre tient d'ailleurs en un mot dans `imFenster` (`geste-schema.mjs`, qui n'est pas un fichier de ce lot) et vaudrait pour tous les lots qui lisent le Drehbuch.

### Un geste sans recette d'écran : refus nommé, pas d'improvisation

Un exécuteur générique qui devine un clic est pire qu'un exécuteur qui s'arrête : il clique dans le monde du test, et son vert ne veut plus rien dire. Quand aucun des trois chemins ci-dessus ne mène à des pas, le geste est **refusé**, cause `rezept`, classe I, et le refus (`rezeptFehlt`) dit lequel a été essayé, pourquoi il n'a pas abouti, et quoi écrire. **Le joueur et le juge le disent mot pour mot** : `pruefen.mjs` rend le même texte, sans navigateur.

Les quatre improvisations sont nommées dans le refus lui-même, pour qu'on ne les propose plus : par l'id du geste, par les mots de son `text`, par le nom de sa porte (hors du cas où **un seul** gabarit la déclare), et par la lecture au vol d'une recette puppeteer de la maison. Une famille nommée et inconnue n'est pas une invitation à choisir : le joueur ne retombe pas sur la recherche par la porte. Une valeur `braucht` qui manque ne devient jamais du vide. Et un geste qui ne nomme pas une seule ancre ne se traverse **même pas à blanc** : le refus le dit.

**L'ancre de l'action retombe sur le gabarit de la porte.** Un essai interdit engendré n'hérite pas de l'ancre du geste de scénario qui joue la même porte : son générateur ne la lui recopie pas. Depuis le 12.10 au soir, `aktionsAnker` la cherche en dernier recours dans le gabarit de sa famille ou de sa porte (`ecran/rezepte/`). Ce n'est pas une devinette : un gabarit qui déclare une porte dans son champ `toren` DIT que ses pas la jouent, le geste garde le dernier mot avec sa propre ancre, et deux gabarits qui se disputent une porte n'en fournissent aucune. La faute nomme désormais ses trois sources.

Le compte du juge ne dépend pas du texte du refus : « ce geste ne se joue qu'à blanc » se décide par les faits (une porte, aucun pas trouvé, au moins une ancre), par `nurTrockenSpielbar`. Un refus peut donc se reformuler sans fausser un compte.

### Le nom que le Drehbuch écrit, et l'écran que l'app connaît

Mesure du 12.10, après la pose des neuf faits de K4 : sur les **13 942 noms d'écran** du Drehbuch, 4 365 ne se résolvaient pas, et ce n'était pas la faute des lots de gestes. Ils écrivent l'écran comme le menu de l'app l'écrit (« Leistungsnachweise », « Unterkunft », « Lohn »), c'est-à-dire par son **titre allemand**, pendant que l'exécuteur ne connaissait que l'**id** (`ln`, `unterkunft`, `lohn`). Demander 4 365 réécritures pour une table que l'app porte elle-même serait du travail pour rien : `schirmnamen.mjs` lit cette table dans `docs/AUTOPILOT/VT2609/LAUF-4/APP-STRUKTUR-LAUF-4.json`.

L'échelle **enrichit, elle ne refuse pas** : l'autorité de ce qui est adressable reste `adresseBauen` (`src/lib/navigation/adresse.js`), qui connaît des vues que l'inventaire ne liste pas (`statistik`, `radar`) et rend « / » pour ce qu'elle ne connaît pas. Un refus de l'échelle est un AVIS, porté au juge pour qu'il nomme ce qu'il faut écrire, jamais une raison d'empêcher le joueur d'arriver. Chaque barreau est **exact**, et l'id passe toujours en premier, donc rien de ce qui se résolvait hier ne change :

| Le nom écrit | Ce que l'exécuteur en fait |
|---|---|
| `durchfuehrung` | L'id d'une vue : tel quel |
| `heute`, `Profil`, `Chat` sous un profil `mitarbeiter` | Un onglet du Mitarbeiter, y compris sous son titre (« Mitarbeiter › Profil ») : `ma/heute`, `ma/profil` |
| `Leistungsnachweise`, `Abweichungen & Maßnahmen` | Le **titre exact** d'une vue, et seulement si une seule le porte : `ln`, `abweichungen` |
| `Projekte`, `Lohn`, `Diagnose` | L'id d'une vue à la casse et aux umlauts près : `projekte`, `lohn`, `diagnose` |
| `Akte`, `Dokument-Ansicht` | L'id (ou le titre exact) d'un écran P5 : le joueur arrive par sa porte |
| `glocke`, `Glocke (en-tête)` | La cloche de la coque, sous ses deux noms : aucune arrivée, le volet s'ouvre par `schale-glocke-knopf` |

**Ce qui ne se devine pas est REFUSÉ en nommant ce qu'il faut écrire**, parce qu'un à-peu-près nous ferait arriver sur le mauvais écran et appeler ça un vert :

| Le nom écrit | Ce que le refus dit |
|---|---|
| `Rentabilität` | Que ce n'est que le DÉBUT d'un titre : écrire « Rentabilität je Baustelle », ou l'id `rentab` |
| `Statistik`, `Qualität` | Que c'est une SECTION du menu, pas un écran, et quelles vues elle contient |
| `Bestätigungen` | Que deux vues portent ce titre (`bestaetigungen`, `unbest`) : nommer l'id |
| `heute` sous un profil qui n'est pas `mitarbeiter` | La forme adressable à écrire : `ma/heute` |
| `QR-Verfolgung` | Que l'app n'en connaît ni l'id, ni le titre, ni l'onglet, ni l'écran P5 |

Mesuré avant et après la pose, dans la même mesure : **9 577 noms résolus sur 13 942 (68,7 %) avant, 13 218 après (94,8 %)**, soit 3 641 noms gagnés et **aucun perdu** (l'id passe en premier, donc rien de ce qui se résolvait ne s'est cassé). Les 724 qui restent tiennent sur **cinq refus nommés** : 192 occurrences où le geste dit lui-même qu'il n'y a pas d'écran (24 formulations), et 532 sur **25 noms distincts**. Le premier refus couvre ces deux cas, d'où six lignes pour cinq raisons : 192 où le geste dit lui-même qu'il n'y a pas d'écran (ils doivent porter `ecran.spielbar: false`), 316 sur 18 noms que l'app ne connaît pas, 118 sections de menu, 43 débuts de titre, 34 titres ambigus, 21 onglets nommés sous un autre profil.

**Déposer un fichier, et signer.** Le DSL n'avait ni dépôt ni trait, et 62 gestes en dépendaient (`belegEinreichen` 35, `dokumentAblage.unterschreiben` 13, `urlaubVorlageSetzen` 8, `belegErgaenzen` 6). `{ "lade": "<ancre>", "name": "Urlaubsantrag-Vorlage-2026.pdf" }` pose le fichier dans le champ **sans boîte de dialogue du système**, et sans chercher un élément visible : l'app cache ses `input[type=file]` derrière un bouton, et un champ caché ne se clique pas. **Le fichier est fabriqué en mémoire** : le geste nomme le nom et le type, l'exécuteur fabrique le plus petit contenu valide de ce type (un PDF d'une page, un PNG de 1×1, sinon du texte). Rien à versionner, rien à trouver sur le PC. `{ "zeichne": "<ancre>" }` trace le plus court trait qui compte comme une signature, en travers du quart central de l'élément, parce qu'un clic ne laisse rien sur un canvas. Les deux **agissent**, donc ne se jouent jamais à blanc.

**Le double clic quand une confirmation suit.** `DOUBLE CLICK` faisait un vrai double clic sur le dernier clic qui agit. Quand ce clic ouvre une boîte de question, le second clic tombe sur le voile de la boîte, et ce voile l'**annule** (`.modal-bg` rend `onAbbrechen` quand la cible est lui-même, `Bestaetigen.jsx:76-77`) : le geste se terminait par une annulation, et on l'appelait un double clic joué. Quand un pas `bestaetige` suit le clic, le « deux fois » se joue donc en **rejouant le clic et sa confirmation** — ce que le contrôle veut savoir de toute façon : une seconde demande, confirmée, double-t-elle le fait ? Quand le dernier clic qui agit est déjà celui de la boîte, rien ne change : c'est bien un vrai double clic.

**`braucht` ne se juge que sur les pas qui seront joués.** Un essai interdit ne joue jamais les pas du gabarit : `verbotSpielen` ne prend que les pas propres du geste et l'ancre de l'action. Lui réclamer les valeurs du gabarit le faisait tomber de jouable à fautif pour des pas que personne ne jouera. Et **une chaîne vide n'est pas une absence** : un contrôle `MISSING REASON` porte exprès `grund: ""` pour prouver que l'app refuse sans motif.

### Un écran P5 n'a pas d'adresse, il a une porte

Réponse au constat du lot M3 (phase H, 12.10) : 42 des 52 écrans P5 n'ont aucune adresse, et 540 lecteurs en nomment un. **La règle est « un lecteur nomme l'écran, et le joueur ouvre » ; les lots de gestes n'ont rien à réécrire.** Donner une adresse à un P5 voudrait dire changer l'app : la clause 407 en donne une aux vues, aux sept onglets du Mitarbeiter et à trois sortes de choses ouvertes, pas aux volets d'un écran. Mais l'app dit elle-même où est la porte de chacun (`src/diagnose/schirme-nach-abbildung.json` : `tueren[].sicht`, la vue hôte, et `tueren[].anker`, les ancres du volet), et `p5.mjs` lit cette table :

| L'écran nommé | Ce que le joueur fait |
|---|---|
| Un P5 dont la porte nomme une vue (39 sur 52, par exemple `zeiterfassung`) | Il arrive sur la vue hôte (`durchfuehrung`) et ouvre le volet par ses ancres (`df-volet-zeit`…) |
| Un P5 dont la porte est l'app du Mitarbeiter (`ln-unterwegs`, `ma-dokument`…) | Il arrive sur l'onglet (`ma/heute`) et ouvre le volet |
| Un P5 présent partout (`menue`, `nav-lupe`, `mobbar`…) | Aucune arrivée : l'écran courant suffit, et le volet s'ouvre par son ancre |
| `cloche` | Aucune arrivée non plus : la cloche est rendue dans la coque (`NotificationBell`, `src/legacy/App.jsx:5536`), et son panneau s'ouvre par `schale-glocke-knopf` |
| Un id qui est à la fois une vue et un P5 (`lage`, `bilanz`) | La vue gagne : elle a son adresse |
| Un P5 dont la porte ne mène à rien de connu (mesuré : `buero-kalender` seul) | Faute nommée : le lecteur doit écrire sa vue hôte, `<vue> › buero-kalender` |

La liste que M3 a levée (`docs/AUTOPILOT/VT2609/LAUF-4/P5-A-OUVRIR.json`, 42 entrées) est ainsi répondue sans être remplie à la main : 41 des 42 se résolvent par le registre, et elle ne garde que `buero-kalender`. Attention en la lisant : M3 y devinait l'hôte pour 30 entrées (`"quelle": "deduit du titre, A CONFIRMER"`), et le registre contredit au moins trois de ces devinettes — `dokument-ansicht` est sous `datencenter`, `baustellen-checkliste` et `kontrolle-vorbereiten` sous `plan`. L'autorité est le registre, jamais le titre.

Un lecteur qui nomme lui-même sa vue (`durchfuehrung › Zeiterfassung`) passe avant toute table : c'est la forme à préférer quand un P5 a plusieurs portes (quatre en ont) et que la bonne importe.

### Qui lit quel P5, à quel passage, après quel geste

Demande du dirigeant de la phase F (12.10) : la règle ci-dessus dit comment on arrive sur un P5, elle ne dit pas dans quel ORDRE la journée les ouvre. `leseplan.mjs` rend cet ordre, et il ne décide rien : **l'autorité est le Drehbuch**, chaque lecteur vit dans le `lesen` d'un geste et l'ordre d'un jour est celui du joueur (`uhr`, puis `nach`, puis la source, par `tagesplan.mjs`).

**Un passage** réunit les lectures d'un même compte sur un même écran d'arrivée, faites d'affilée. La seule règle qui pouvait se tromper est celle-ci : **un geste qui écrit ferme tous les passages ouverts.** Ce qui se lit après lui est une relecture, et elle ne se regroupe jamais avec ce qui précède, sinon le « même fait partout » (§3 bis du concept) ne se vérifierait plus. Un refus attendu n'écrit pas et ne ferme donc rien.

```
node scripts/v10/lauf4/ecran/leseplan.mjs                      # la fenêtre entière
node scripts/v10/lauf4/ecran/leseplan.mjs --tag 2026-11-29     # un seul jour
node scripts/v10/lauf4/ecran/leseplan.mjs --nach <fichier.json> --still
```

Mesuré le 12.10 sur le Drehbuch du socle, **une fois l'échelle des noms posée** (avant elle, les 828 lectures de la cloche ne se voyaient pas) : **1 331 lectures d'écran P5, en 1 176 passages, sur 14 jours, 44 écrans P5 distincts.** 343 passages arrivent par une vue hôte, 825 n'ont aucune arrivée (la cloche et les écrans présents partout : l'écran courant suffit), 8 butent sur `buero-kalender` et 18 lectures ne nomment aucun homme. **936 des 1 176 passages sont des relectures**, ouvertes parce qu'une écriture a fermé le passage précédent ; 97 passages groupent plus d'une lecture. Les écrans les plus lus : `cloche` 828, `telefon-hochformat-474` 70, `akte` 68, `dokument-ansicht` 55. Le jour le plus chargé est le 2026-11-29 (295 lectures). La sortie est `docs/AUTOPILOT/VT2609/LAUF-4/LESEPLAN-P5.json`, et le code de sortie vaut 1 dès qu'un lecteur nomme un écran sans porte connue ou qu'une lecture n'a pas de compte.

Ce que la phase F y trouve, passage par passage : `konto`, `profil`, `wirtSchirm`, `pfad`, `voletAnker` (les ancres à essayer, celle que le lecteur nomme lui-même d'abord), `nach` (l'id du geste après lequel ce passage s'ouvre) et `lesungen` (chaque lecture avec son ancre, sa valeur et son état attendus).

### Un geste sans pas propres prend ceux de sa famille

Réponse à la question de K7 du 12.10, pour K5, K6 et K7. **Non, chaque geste n'a pas à nommer ses propres pas, et il n'a jamais eu à les copier.** Trois chemins, dans cet ordre, et aucun ne devine quoi que ce soit :

1. **Les pas du geste** (`rezept.schritte`, ou `eingabe.schritte`) passent avant tout. Un geste qui les porte ne regarde pas le catalogue.
2. **Le gabarit de sa famille**, dans `rezepte/<familie>.json` (format et gardes : `rezepte/LISEZ-MOI.md`). L'appariement se fait sur `rezept.familie`, exacte ; à défaut de famille, sur `tor` quand un seul gabarit déclare cette porte (deux : aucun des deux ne s'applique, on ne choisit pas). Le gabarit dit ce qu'il exige du geste (`braucht`) ; une valeur qui manque n'est jamais remplacée par du vide, le geste est refusé avec la cause `rezept` et la clef manquante nommée. La preuve porte le gabarit qui a joué (`lu.rezept` vaut `katalog:<familie>`). Le geste, lui, n'apporte que `rezept.familie` et ses valeurs dans `eingabe` : c'est ce que 343 des gestes convertis portent déjà.
3. **Rien d'autre.** Aucune recherche par gabarit d'id, par mot du `text`, ni par la recette `.schirm.mjs` de la maison : une recette puppeteer n'est pas une liste de pas, et la lire au vol serait deviner. Les ancres d'un gabarit se LISENT dans la recette de la maison de sa famille, et son champ `anmerkung` dit où — c'est le seul travail à faire, **seize fois** et non 621.

Ce que cela demande au geste : `rezept.familie` (ou une porte qu'un seul gabarit déclare), et les valeurs que le gabarit exige. Ce que cela ne demande pas : les pas. Pour mesurer ce qu'un gabarit débloque, avant tout navigateur : `node scripts/v10/lauf4/ecran/pruefen.mjs --rezepte scripts/v10/lauf4/ecran/rezepte`. Le contrôle `DOUBLE CLICK` fait du dernier clic qui agit un double clic ; `IDEMPOTENCE` rejoue les pas une fois avant la relecture. Un geste qui a une porte (`tor`) et aucun pas est `BLOCKED` avec la cause `rezept` : l'exécuteur ne devine pas un geste.

L'ancre se cherche sous `[data-anker]`, `[data-testid]` et `#id` (`selektorVon` de `_hauswahl.mjs`) ; une ancre proposée du Drehbuch résolue au LAUF 3 se lit par ses ancres réelles (`ANKER-RESOLUTION-LAUF3.json`). Avec `--banc-anker <fichier.json>` (la table `{ "<jour>|<profil>|<écran>": [ancres] }` que le banc rendra), chaque geste est confronté au balisage du banc avant le premier clic.

## L'essai interdit

Un geste qui attend un refus (`erwartet.ergebnis: "refus"`) se joue d'abord par l'interface : l'action doit être absente, désactivée, ou refusée avec son motif (toast `err` ou `warn`, ancre `-refus`). Pour le mauvais acteur (`WRONG ACTOR`) ou quand `eingabe.basis` est posé, la même écriture part ensuite vers la base, avec le jeton lu dans la page et la clé publique vue dans son trafic, par un client de requête hors de toute trace. Elle part avec `Prefer: tx=rollback` ; si la base laisse passer (classe C), le BEWEIS dit si l'annulation a été honorée. Un `DELETE` ne part que si l'annulation a été constatée sur cette base, ou avec `--basis-loeschen`.

### Ce que le journal du 26.11 a changé

- Les pas d'un essai interdit se résolvent comme ceux du passage. Sans les valeurs que le gabarit cite, chaque sélecteur à trou se réduit à sa famille (`familienAufloesen`) : on juge si l'écran OFFRE l'action, on ne la joue pas (« werte-fehlen »).
- Le bouton gris du DERNIER pas qui écrit, ou la validation grise d'une boîte de question, est le refus « aktion-deaktiviert » — seulement pour un MISSING REASON, ou quand son title (aria à défaut) dit le motif attendu ; sinon non concluant, « aktion-deaktiviert-ohne-motif ».
- Seule l'écriture de la porte compte comme écriture du clic (`torGeschrieben`) ; la coque qui tourne en fond (jeton, cloche, montre, usage) n'en est pas une. Une basis spécifique compte aussi ses écritures jumelles RÉELLES, table fermée `BASIS_ALIASE` (plan_woche_schreiben → plan_woche_schreiben_zeile, planung.js:1556-1559) ; une écriture étrangère ne compte pas. PAS /functions/v1/admin-accounts pour admin_accounts_invite : la liste des comptes (leseAufrufe.js:45) part par le même POST et le fil ne garde pas le corps — un tel clic reste non concluant. Sur le chemin générique (sans basis, ou basis `app_state`), les lectures déclarées par la maison dans `src/lib/leseAufrufe.js` (`istLeseRpc` : règle des noms, LESE_RPCS, VOLATILE_LESER ; et toute Edge-Funktion de LESE_FUNKTIONEN, faute de corps dans le fil) ne comptent pas comme écriture : un clic qui ne lance que `admin-accounts list` ou `eigene_mitarbeiter_id` donne geklickt-ohne-schreiben, pas « angenommen ».
- Le motif attendu se compare tirets ramenés à « - » et gabarits `{nom}` lus comme des trous (`motifPasst`).
- La cloche s'ouvre par son panneau (`schale-glocke-panel`) et une valeur en chaîne s'y lit « contenu dans ».
- Une ligne du Verlauf absente de la fenêtre vive est cherchée dans l'archive (« Archiv einblenden »), mais une ligne trouvée SEULEMENT là est non concluante : BLOCKED « verlauf-archiv » (l'archive porte tout l'historique du même code, rien ne prouve que ce geste a écrit). Chaque lecteur « verlauf-zeile » commence sur la vue SANS archive (« Archiv ausblenden » cliqué s'il est présent, l'état `mitArchiv` survivant d'un lecteur à l'autre sans remount) et la replie après l'avoir lue ; un repli impossible est BLOCKED « verlauf-archiv ». Le bouton se teste et se clique par un LOCALISATEUR : `:has-text` évalué dans la page lève (SyntaxError), et une lecture `document.querySelectorAll` le prenait pour « 0 élément ». Pour la même raison, `ankerLesen`, `sichtbarDa`, `messen`, `befundLesen` et le témoin de portée trouvent leurs éléments par `locator(sel).evaluateAll(…)`. La doublure est fidèle : son API du DOM lève sur `:has-text`, `:text`, `:visible`, `>>` ; seuls ses localisateurs les comprennent.

## La cause d'un rouge

Le joueur relit la page dans l'ordre et rend la première cause qui manque : `sitzung` (formulaire de connexion, jeton absent, file hors ligne), `schirm` (adresse refusée, Profil wählen non traversé), `schicht` (feuille JosanWahl ouverte, fenêtre par-dessus, avertissement de fin de session, voile de chargement), `objekt` (ancre absente, invisible, sans le texte attendu), puis `wert` (tout est là, la valeur diffère). Le joueur pose aussi `umgebung` : la page Chrome a planté (« Target crashed », ressources de la machine) ; l'arrivée s'arrête au premier plantage et le contexte est rouvert au geste suivant. Les quatre premières, `umgebung`, `rezept` et `nach` font un `BLOCKED` (classe I ou M) ; `wert` fait un `FAIL`, que le comparateur classe A ou B.

## Les options du joueur

| Option | Effet |
|---|---|
| `--tag AAAA-MM-JJ` | Le jour (obligatoire) |
| `--trocken` | À blanc, scellé : seule la copie figée répond, tout le reste est abandonné et noté dans `ABGEWIESEN-<jour>.json` |
| `--lesen-durchlassen` | Avec `--trocken` seulement : laisse repasser les LECTURES de la base (jeu à blanc non scellé, dit comme tel dans la preuve) |
| `--basis URL` | L'adresse de la copie (par défaut `http://lauf4.staging.localhost:4609`) ; refusée si elle ne mène pas au staging |
| `--state-dir D` | Le dossier des états de session |
| `--konten liste` ou `@fichier`, `--maschine nom` | La répartition entre machines |
| `--drehbuch D` | Un autre dossier de gestes |
| `--nur fragment`, `--profil p`, `--ab HH:MM`, `--bis HH:MM` | Une partie du jour |
| `--kanal chrome` ou `chromium`, `--chrome-pfad P`, `--sichtbar` | Le navigateur |
| `--trace-dir D`, `--ohne-trace` | Les traces des rouges |
| `--banc-anker F` | La confrontation au balisage du banc |
| `--rezepte D` | Le dossier des gabarits de famille (par défaut `scripts/v10/lauf4/ecran/rezepte`) ; `pruefen.mjs` prend la même option |
| `--basis-loeschen` | Permettre un DELETE sans annulation constatée |
| `--fortsetzen` | Reprendre un jour |
| `--timeout-ms N` | Le délai des assertions qui réessaient (15 000 par défaut) |
| `--erste-ms N` | Le budget du PREMIER chargement de l'app (180 000 par défaut) : il se paie avant la montre |
| `--kopie D` | Le dossier de la copie figée, pour confronter au manifeste ce que le serveur sert |

## Les bancs

```
npx vitest run src/__tests__/lauf4/
```

Les bancs `src/__tests__/lauf4/ecran-*.test.js` jouent le joueur sur `doublure.mjs`, sans navigateur ni réseau : ordre des gestes, choix du contexte, horloge injectée qui épargne la bibliothèque d'authentification, cause d'un échec, format BEWEIS, essai interdit, copie figée, pas d'un geste, fausse caméra, et le juge des gestes.
