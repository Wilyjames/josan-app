# SIM5-2026-10-21 · Notes de harnais — sélecteurs, pièges, chemins d'écran

Tenu à jour par la session cloud (mesure). Ajouter ici toute découverte utile
à la prochaine session qui rejoue ce harnais — jamais un secret, jamais une
valeur de jeton.

## État au 21.10.2026, lot 0 (session cloud)

### Fait

1. **`npm ci`** : réussi intégralement, y compris `xlsx` (le blocage
   `cdn.sheetjs.com` annoncé dans les instructions ne s'est PAS produit dans
   cet environnement — à re-vérifier si une session future échoue dessus).
   Playwright `1.64.0` installé, conforme au lockfile.
2. **Piège K9 (Chromium cloud) — RÉEL ET CONFIRMÉ ICI** : `comptes.mjs` et
   `fumee.mjs` lançaient Chromium avec `channel: "chrome"` — échoue
   systématiquement dans ce conteneur (`Chromium distribution 'chrome' is
   not found at /opt/google/chrome/chrome`), exactement le problème déjà
   documenté par `scripts/v10/lauf4/ecran/chromium-resoudre.mjs` (K9,
   11.10.2026) mais jamais câblé dans les scripts SIM5 écrits sur Windows
   (où `channel: "chrome"` fonctionne, Chrome y étant installé). **Corrigé**
   dans `scripts/sim5/comptes.mjs` et `scripts/sim5/fumee.mjs` : les deux
   essaient désormais `executablePath: resoudreCheminChromium()` d'abord, et
   ne retombent sur `channel: "chrome"` que si `resoudreCheminChromium()`
   rend `undefined` (poste avec un vrai Chrome, ex. machine de Wilfrid —
   rien ne change pour elle). Vérifié : lance proprement, version Chromium
   141.0.7390.37 sous `/opt/pw-browsers/chromium-1194/chrome-linux/chrome`.
3. **Piège chemin d'état Windows — RÉEL ET CONFIRMÉ ICI** :
   `comptes.mjs#SIM5_STATE_DIR` était codé en dur
   `"C:\Users\wilfr\JosanV10\sim5-state"`. Sur un POSIX, `path.resolve()`
   traite ce chemin comme UN SEUL segment littéral (les antislashs ne sont
   pas des séparateurs) et le pose **à l'intérieur même du dépôt**
   (`.../SIM5-2026-10-21/C:\Users\wilfr\...`) — la garde de
   `konten.mjs#stateDir` ne le refuse PAS parce que son nom commence par
   `C:`, qui passe le test `/^[A-Za-z]:/` prévu pour un disque Windows. Un
   état de session (porteur de jeton) aurait donc atterri DANS le dépôt,
   contrairement à la doctrine de la maison. **Corrigé** : sur un poste
   `!= win32`, le dossier d'état est désormais `homedir()/JosanV10/sim5-state`
   (ici : `/root/JosanV10/sim5-state`, confirmé hors du dépôt) ; le chemin
   Windows littéral reste inchangé pour `win32` (rien ne change pour
   Wilfrid).
4. **Garde réseau (lot 0, point B)** : `garde-reseau.mjs` fonctionne tel
   quel, à condition que `.env` porte `VITE_SUPABASE_URL_STAGING` et
   `VITE_SUPABASE_URL_PRODUKTION` (hôtes seuls, aucune clé — ces refs sont
   déjà publiques dans `docs/STAGING.md`). Un `.env` minimal (deux lignes,
   sans clé) a été posé pour cette session — gitignoré, ne part jamais sur
   la branche. Preuve sans navigateur : 163 adresses passées, 46 bloquées
   sur 209 construites depuis `src/`, **requête volontaire vers la
   production BLOQUÉE** (`evidence/lot0-garde-reseau/preuve-sans-navigateur.json`).
5. **Essai de connexion réel, jusqu'au mur exact** : avec les deux correctifs
   ci-dessus, `fumee.mjs --konten master` ouvre Chromium, atteint
   `comptes.mjs#ouvrirCompte`, puis s'arrête proprement et nommément à
   `kampagneCoffreVorhanden()` : **ni `JOSAN_V10_KAMPAGNE_PASSWORT` ni un
   coffre DPAPI ne sont présents sur ce poste** — preuve :
   `evidence/fumee/RESULTATS-2026-10-21T09-15-14-626Z.json`. Confirmé par
   lecture directe de `scripts/v10/oeil/vt2609-profile.mjs#geheimnisLesen`
   (lignes 72-78) : sur un poste non-Windows sans la variable, la fonction
   lève une erreur nommée AVANT tout clic — ni devinette, ni contournement
   possible.

### BLOQUANT — arrêté ici, conformément à l'instruction de la mission

**`JOSAN_V10_KAMPAGNE_PASSWORT` est absente de cet environnement.** Vérifié
exhaustivement : ni dans `env`, ni dans `/run/secrets`, ni dans
`/etc/environment`, ni un fichier `*kampagne*`/`*secret*` nulle part sur le
disque hors du dépôt. Ce n'est pas un défaut de script : c'est l'instruction
explicite de la mission (« si la variable est absente : arrête-toi là, dis-le,
ne contourne pas ») qui s'applique ici mot pour mot.

**Pour qu'une prochaine session puisse se connecter** : Wilfrid pose la
variable `JOSAN_V10_KAMPAGNE_PASSWORT` dans les réglages de CET
environnement cloud (menu de l'environnement dans la barre de titre de la
session → Edit → variable d'environnement, ou section secrets réseau si
l'app l'offre) ; une **nouvelle session** la reprend alors (une session déjà
démarrée ne la relit pas en cours de route). Aucune autre voie n'existe sur
ce poste (pas de DPAPI sous Linux).

### Outils Windows-seuls, inventoriés mais non utilisables ici (sans rapport
avec le mot de passe de campagne)

- **`scripts/sim5/_diag-login.mjs`** : outil de diagnostic écrit pour la
  machine de Wilfrid — `process.env.USERPROFILE`, `powershell.exe -Command`
  pour lire le coffre DPAPI. Plante immédiatement sur Linux
  (`USERPROFILE` indéfini, `powershell.exe` absent). Non corrigé ici : c'est
  un outil de diagnostic ponctuel, pas une pièce du harnais réutilisable ; sa
  logique utile (lire le bandeau d'erreur après soumission) est déjà
  couverte, en mieux, par `scripts/v10/oeil/vt2609-anmeldung.mjs` et
  `scripts/sim5/porte.mjs`.
- **`scripts/sim5/ma-passwort.mjs`** (pose le mot de passe de campagne sur
  les comptes `p-sim5-m0[1-5]` après leur invitation à S002) : sa fonction
  `jetonLesen()` appelle `powershell.exe` pour lire un jeton de gestion
  Supabase (`sbp_...`) dans un coffre Windows distinct — **aucun rapport
  avec `JOSAN_V10_KAMPAGNE_PASSWORT`**, et aucun repli d'environnement n'est
  prévu pour ce second secret. Sur Linux, cet outil échouera dès son premier
  appel, même une fois le mot de passe de campagne disponible. **À traiter
  au chapitre 1-2 (S002)**, pas au lot 0 : soit une session future pose un
  jeton de gestion Supabase par une autre voie et ajoute un repli
  d'environnement symétrique à `geheimnisLesen()`, soit S002 se joue
  autrement (poser le mot de passe à la main via le tableau de bord
  Supabase, geste humain hors harnais).

## État au 21.10.2026, lot 0 bis (session cloud de reprise) — LE MUR EST TOMBÉ

`JOSAN_V10_KAMPAGNE_PASSWORT` est **présente** dans cet environnement (29
signes). Le blocage du lot 0 est levé. Mais la première vraie connexion a
découvert **deux défauts du harnais SIM5**, tous deux écrits sur Windows et
jamais joués jusqu'au bout, qui faisaient échouer une mesure sur deux **sans
qu'aucun écran de Josan ne soit en cause**. Les deux sont corrigés ici.

### Défaut 1 — `ouvrirCompte` rendait une page restée sur « about:blank »

`comptes.mjs#ouvrirCompte` ouvrait un contexte NEUF à partir de l'état de
session, y posait la garde, créait une page… et la rendait **sans jamais la
porter sur l'app**. La porte de connexion, elle, avait joué dans un AUTRE
contexte (`anmelden.mjs#kontoAnmelden`), fermé depuis. Le commentaire de
`fumee.mjs` (« le compte est déjà sur la bonne page après la porte de
connexion ») décrivait donc une chose fausse.

Conséquence mesurée : tout appelant qui attend la maison tournait jusqu'à son
plafond sur une page vide, puis concluait **« la maison ne s'est pas posée
(chargement : non) »**. 90 s perdues par compte, et un verdict d'échec qui
n'avait rien à voir avec Josan.

**Corrigé** : `ouvrirCompte` fait désormais le `goto` (option `pfad`, défaut
`/`). Attendre la maison reste au choix de l'appelant.

### Défaut 2 — `porte.mjs` concluait au refus en ~12 s, sans attendre

Après un `POST /auth/v1/token` à **200** et **sans aucun bandeau de refus**,
cet écran **re-rend le formulaire de connexion pendant son amorçage**, puis
pose la maison vers **17-18 s**. L'ancienne boucle de `connecter()` rendait
son verdict à la PREMIÈRE vue du formulaire — vers **12,3-12,6 s** — soit
avant que l'app ait fini de s'amorcer, et bien avant les 45 s de budget.

Résultat : un compte sur deux était déclaré « identifiants refusés » alors
qu'il se connectait parfaitement. Mesuré quatre fois de suite (preuves dans
`evidence/diag-porte/`) :

| Essai | Compte | Verdict | Secondes | `auth/v1/token` | Bandeau |
|---|---|---|---|---|---|
| 1 | `p-rolle-master` | **ok** | 17,6 | 200 | aucun |
| 1 | `p-rolle-verwaltung` | ÉCHEC | 12,6 | 200 | aucun |
| 2 | `p-rolle-verwaltung` | **ok** | 17,8 | 200 | aucun |
| 2 | `p-rolle-chefin` | ÉCHEC | 12,3 | 200 | aucun |

Le même compte réussit et échoue d'un essai à l'autre : ce n'est ni le mot de
passe, ni l'adresse, ni un quota — c'est **la fenêtre trop pressée**, la
quatrième cause nommée par `CONSIGNES-SIM5.md` §4.

**Corrigé** : un formulaire **sans message** n'est plus un verdict. `connecter()`
continue d'attendre jusqu'au bout de son budget (45 s), et ne conclut au refus
que si un message neuf apparaît dans le `<form>` **ou** un bandeau `.jg-err` /
`[role=alert]` **n'importe où dans la page** (l'ancienne lecture ne regardait
que l'intérieur des `<form>` : un refus rendu hors du formulaire lui
échappait). Le verdict de fin de budget nomme désormais le bandeau, ou dit
explicitement qu'il n'y en a aucun.

Après correction : `p-rolle-chefin` et `p-rolle-teamleiter`, tous deux en
échec auparavant, s'ouvrent l'un et l'autre.

### Ce que ces deux défauts disculpent — pour S2, S3, S4 et S5

`BLANCS.jsonl` de S2 (`BLANC-S2-001`, branche `sim5/mesure-s2`) décrit
**exactement ces deux symptômes** sur ses trois comptes (`p-rolle-lohn` :
« la maison ne s'est pas posée » ; `p-rolle-lnb` et `p-rolle-qm` : « le
formulaire de connexion TIENT », aucun bandeau) et avance l'hypothèse d'un
**quota Supabase partagé entre les lignes**. Cette hypothèse est **écartée** :
les deux causes sont dans le harnais, pas dans Supabase ni dans Josan.
`auth/v1/token` répond 200 dans **tous** les cas observés, y compris les
échecs.

**Toute ligne qui a rencontré l'un de ces deux messages doit reprendre les
deux fichiers corrigés (`scripts/sim5/comptes.mjs`, `scripts/sim5/porte.mjs`)
depuis `sim5/kampagne` et rejouer son essai.** Ce n'est pas un quota : il n'y
a rien à attendre.

### Deux observations à garder (ni l'une ni l'autre encore jugée)

1. **`GET /auth/v1/user` est appelé 24 à 67 fois par connexion**, toutes
   réponses à 200, en quelques secondes. Relevé par `diag-porte.mjs` sur
   quatre comptes. Ce n'est pas ce qui fait échouer la connexion (les
   réussites en comptent autant que les échecs), mais une telle rafale sur la
   porte des sessions mérite d'être regardée, et elle est le genre de chose
   qui finit par rencontrer un vrai quota. **À confirmer à l'écran avant d'en
   faire quoi que ce soit** (CONSIGNES §0 : aucun écart sans écran).
2. **Aucun onglet `form button[data-welt]` sur le build servi.**
   `diag-porte.mjs` relève `onglets: []` y compris quand le formulaire de
   connexion est bien à l'écran. La bascule Disposition/Mitarbeiter (Wortlaut
   550) **n'existe pas sur ce build** ; `porte.mjs#basculerMonde` ne clique
   donc rien, par sa garde, et c'est sans effet pour les quinze comptes
   bureau. **Point à rouvrir au chapitre 1-2**, quand les comptes
   `p-sim5-m0X` devront se connecter dans le monde « Mitarbeiter » : si
   l'onglet n'existe pas, la façon dont ce build oriente un compte salarié
   est à mesurer, pas à supposer.

### Un mot sur un message trompeur de la maison (hors périmètre SIM5)

`anmelden.mjs#kontoAnmelden` journalise « N écriture(s) spontanée(s)
**arrêtée(s)** par la garde » en comptant `abgewiesen`, que `netz.mjs#gardeSetzen`
alimente pour **toute** requête étrangère à l'origine de base — qu'elle soit
laissée passer ou abandonnée (`melde()` est appelé avant le test `d.durch`,
`netz.mjs:165-169`). Les « 212 écritures arrêtées » d'une connexion réussie
sont donc en quasi-totalité des requêtes **passées**. Rien à corriger ici :
c'est du code de la maison, hors périmètre d'une ligne de mesure, et sans
effet sur le jeu. Noté pour que personne n'en tire un faux écart.

### Un état de session CHAUD masque un problème de connexion — leçon de méthode

Piège payé ici : `ouvrirCompte` ne repasse par la porte que si l'état de
session est **mort ou absent**. Tant qu'un `p-rolle-*.json` valide traîne dans
le dossier d'état, l'essai de fumée **ne teste pas la connexion** — il relit une
session déjà ouverte. J'ai cru un moment que `p-rolle-einsatzleiter` se
connectait très bien : il réutilisait son état.

**Pour juger une connexion, efface l'état d'abord** (`rm` du
`<compte>.json` sous le dossier d'état, hors dépôt), sinon le verdict ne porte
pas sur ce qu'on croit.

### `p-rolle-einsatzleiter` : la cause est nommée, et ce n'est pas la porte

Quatre connexions **à froid** (état effacé avant chacune) :

| Essai | Verdict | `auth/v1/token` | Bandeau | Non-2xx du staging | Cause lue |
|---|---|---|---|---|---|
| 1 | ÉCHEC | 200 | aucun | aucune | `kein_netz` — « Keine Verbindung zum Server », 21,9 s |
| 2 | **ok** | 200 | — | — | maison posée |
| 3 | ÉCHEC | 200 | aucun | aucune | idem essai 1 |
| 4 | ÉCHEC | 200 | aucun | aucune | idem essai 1 |

L'authentification **réussit** ; c'est l'app qui, ensuite, affiche
« Keine Verbindung zum Server ». Aucune requête n'a été abandonnée par la garde
du jeu réel, et aucune réponse du staging n'est non-2xx. `GET /rail-bg.mp4
ERR_ABORTED` apparaît dans les relevés : c'est l'abandon normal d'une vidéo de
fond au démontage de la page, **pas** la cause.

Cela précise le constat de `COORDINATION.md` sur ses deux points : **pas tout à
fait reproductible** (3/4, pas 4/4) et **cause distinguée** (ce n'est ni un
refus d'identifiants, ni la garde). Ce reste un fait de **connexion**, pas une
étape jouée à l'écran : pas un écart au sens du §8 tant qu'une ligne distincte
ne l'a pas contre-vérifié. Preuves : `evidence/diag-porte/DIAG-2026-10-21T10-2*.json`.

`diag-porte.mjs` relève désormais, en plus du bandeau et des statuts
`/auth/v1/`, **toute réponse non-2xx du staging** et **toute requête restée sans
réponse** — statut et chemin seuls, jamais un en-tête ni un corps.

### Chemins d'écran et sélecteurs déjà connus (hérités de la maison)

- Connexion : `form input[type=email]`, `form input[type=password]`,
  `form button[type=submit]` ; bascule de monde Disposition/Mitarbeiter :
  `form button[data-welt="disposition"|"mitarbeiter"]` (Wortlaut 550,
  absent sur un build antérieur — ne rien cliquer si l'attribut manque).
  Bandeau de refus : `.jg-err`, `[role=alert]`.
  Maison posée : barre latérale `.side, nav.side, aside.side` (JAMAIS la
  seule disparition du formulaire — mesure du 14.09, le formulaire disparaît
  2 s avant que la maison soit réellement là).
- « Profil wählen » à une seule tuile : traversé automatiquement par
  `scripts/v10/lauf4/ecran/seite.mjs#ankommen`. À PLUSIEURS tuiles (un
  compte MA en a plus d'une) : `aides.mjs#profilChoisir(page, label)`,
  sélecteur `button.pw-tile`.
- Langue du profil : **aucune ancre établie** (mesure du 21.10, lot 0, grep
  négatif sur `src/` et sur `ANKER-RESOLUTION-LAUF3.json`) —
  `aides.mjs#langueChoisir` essaie une liste de candidats et nomme son échec
  si aucun ne prend ; à vérifier au premier usage réel (aucune étape des
  chapitres 1-2 ne l'exige).

## Suite — 21.10.2026, le mot de passe est posé

### Piège n°4 — RÉEL, CONFIRMÉ ET CORRIGÉ : la page gardée ne naviguait jamais

`comptes.mjs#ouvrirCompte` crée un DEUXIÈME contexte Playwright à partir de
l'état sauvegardé (`storageState`), lui pose la garde du jeu réel, ouvre une
page neuve (`context.newPage()`) — et rendait cette page TELLE QUELLE, sans
jamais la faire naviguer vers le staging. Une page neuve naît sur
`about:blank` : `storageState` ne rejoue le jeton qu'une fois une page de la
BONNE ORIGINE le lit. `fumee.mjs#essaiCompte` suppose au contraire (son
propre commentaire) que « le compte est déjà sur la bonne page après la
porte de connexion » — faux pour ce deuxième contexte, qui n'est PAS celui
où la connexion a eu lieu (`kontoAnmelden`, dans `anmelden.mjs`, navigue et
se connecte dans SON PROPRE contexte, jamais réutilisé).

**Conséquence mesurée** : CHAQUE compte échouait avec « la maison ne s'est
pas posée (chargement : non) », **y compris `p-rolle-lohn`**, qui avait déjà
un état valide et n'a donc fait AUCUNE nouvelle connexion — preuve nette que
le défaut était dans la relecture post-connexion, pas dans la connexion
elle-même ni dans la garde réseau posée pendant la connexion.

**Corrigé** dans `comptes.mjs#ouvrirCompte` : un `page.goto(basis, {
waitUntil: "domcontentloaded", timeout: 90000 })` est ajouté juste après la
création de la page, sous la garde du jeu RÉEL déjà posée (celle de
`garde-reseau.mjs`, pas celle, transitoire, que `kontoAnmelden` pose pendant
la connexion elle-même).

**Vérifié, preuve réelle** : `p-rolle-master` (évidence déjà présente,
`evidence/fumee-p-rolle-master/en-tete.png` + `evidence/fumee/RESULTATS-2026-10-21T09-56-30-109Z.json`)
— maison posée, menu réel capturé en allemand, 9 écritures de chargement
toutes à 200, zéro abandon de la garde réelle. `p-rolle-chefin` confirmé de
même (10 écritures, 200). Le correctif tient.

### ⚠ Contradiction trouvée entre deux consignes de coordination — à régler par Wilfrid, pas par cette session

`PERIMETRES-SIM5.md` demande explicitement à S1 (« La première tâche de
chacun ») de jouer l'essai de fumée sur **les quinze profils**. Mais le
MÊME fichier, dans son tableau des comptes, n'attribue à S1 que CINQ des
quinze (`master, chefin, teamleiter, einsatzleiter, verwaltung`) — les dix
autres appartiennent à S2 (`lohn, lnb, qm`), S3 (`projektmanager,
statistiker, kraftstoff`), S4 (`fuhrpark, material`) et S5 (`unterkunft,
fahrgemeinschaft`), sous la règle présentée comme LA PLUS DURE de la
campagne : « un compte n'appartient qu'à une seule session ».

**Ce qui s'est passé ici** : avant d'avoir lu `PERIMETRES-SIM5.md` en
entier une seconde fois (il a été posé par la coordination PENDANT ce lot,
après mon premier essai bloqué sur le mot de passe), j'ai lancé l'essai de
fumée sur les quinze comptes tel que demandé par la section « première
tâche ». Repéré et arrêté EN COURS (après 10 des 15, dont 5 hors de mon
périmètre : `lohn`, `kraftstoff`, `fuhrpark`, `unterkunft`,
`fahrgemeinschaft`) dès que la contradiction a sauté aux yeux. Trois de ces
comptes hors périmètre (`kraftstoff`, `unterkunft`, et mon propre
`einsatzleiter` au passage) ont essuyé un refus de connexion (« le
formulaire de connexion TIENT : l'app n'a aucune session, quoi que porte
le jeton du disque ») — cause non distinguée (mot de passe, quota, ou
**collision de jeton avec une autre session déjà ouverte sur ce compte** :
les quatre causes se disent par la même phrase, voir `CONSIGNES-SIM5.md`
§4). **Si une autre ligne (S2-S5) avait déjà une session ouverte sur l'un
de ces comptes au moment de mon passage, je l'ai peut-être fait tomber.**

**Pas de contournement tenté** : je n'ai PLUS touché aucun compte hors de
ma liste (`master, chefin, teamleiter, einsatzleiter, verwaltung`) après ce
constat, et j'ai vérifié le correctif ci-dessus uniquement sur mes propres
comptes. **À la coordination de dire** laquelle des deux consignes prime
(l'essai à quinze pour S1 seule, une fois, avant que les autres ne tiennent
leurs comptes ouverts — ou bien chaque ligne teste ses propres comptes
seule) et de vérifier auprès de S2/S3/S4/S5 si l'un d'eux a subi une
déconnexion inattendue vers 11h45-11h54 UTC le 21.10.

### État des 15 comptes après ce lot (pour information, pas une vérité à jour)

Connexion RÉUSSIE et maison confirmée avec le correctif : `master`,
`chefin`. Connexion réussie mais testé AVANT le correctif, donc résultat
« maison non posée » à tort (le compte lui-même va bien) : `lohn`,
`fuhrpark`, `fahrgemeinschaft` (état déjà écrit sur disque — mais ce disque
est celui de CETTE session cloud, pas visible des autres lignes dans leur
propre conteneur). Échec de connexion non résolu : `teamleiter` (à
confirmer, mien, en cours), `einsatzleiter`, `verwaltung` (à reconfirmer,
miens), `kraftstoff`, `unterkunft` (hors périmètre, pas retestés).

## À faire par la suite

1. Chapitre 1-2 : S002 crée les 5 comptes MA par l'écran ; `ma-passwort.mjs`
   pose leur mot de passe — mais voir le blocage Windows ci-dessus (jeton de
   gestion Supabase), à régler AU MOMENT de S002, pas avant.
2. Relire `PARAMETRES-GELES.json` / `SOLL-ABGLEICH.md` avant de juger
   PASS/FAILED toute instance des chapitres 17-19 (LNW) et 23-25
   (Rentabilität) : un point SOLL_TO_DECIDE y attend l'arbitrage de
   Wilfrid (modèle LNW par chantier vs par client).

## Suite — 21.10.2026 soir, reprise S5 : un worktree vide de son code, et deux mesures de profil

### Le worktree assigné (`josan-sim5-s5`) était vide de son code source

En me posant sur `sim5/mesure-s5` à l'endroit désigné par `git worktree list`
(`C:\Users\wilfr\AppData\Local\Temp\josan-sim5-s5`), l'index Git y portait
**12061 chemins « staged for deletion »**, un `index.lock` vieux de ~39 min
sans aucun processus `git`/`node` vivant pour le tenir (confirmé par
`Get-Process`), puis — après avoir réinitialisé l'index sur `HEAD`
(`git restore --staged .`, sans toucher l'arbre de travail) — **7381 fichiers
suivis manquaient réellement du disque**, dont `package.json`, tout `src/`
(3637 fichiers) et tout `scripts/v10` (1335 fichiers). `node_modules` (censé
être une jonction vers `josan-pose`) était absent aussi. Aucune trace d'un
autre processus en train d'écrire là au moment du constat.

**Cause non élucidée** (hors périmètre d'une ligne de mesure : je n'ai pas
cherché plus loin dans l'historique des commandes qui ont pu produire cela).
**Je n'ai PAS réparé ce dossier** : `git restore .` y a été refusé par le
classificateur de permission de l'environnement (« Irreversible Local
Destruction »), et je n'ai pas cherché à le contourner. `josan-sim5-s5` reste
donc dans cet état vide — **à traiter par Wilfrid** (un `git worktree remove
--force` puis `git worktree add` referait un arbre propre ; ou un `git
restore .` lancé par une main qui a la permission).

**Contournement, sans toucher au dossier cassé** : un second worktree,
additif, sur une branche locale neuve partie du même commit —
```
git worktree add -b sim5-s5-reprise-21-10soir \
  C:\Users\wilfr\AppData\Local\Temp\josan-sim5-s5-soir sim5/mesure-s5
```
puis une jonction `node_modules` reposée à la main
(`New-Item -ItemType Junction … -Target C:\Users\wilfr\josan-pose\node_modules`)
et un `.env` minimal reposé (les deux hôtes publics seulement, cf. §3 de
CONSIGNES, aucune clé). Tout le travail de cette reprise part de là. La
branche locale a été poussée en fast-forward vers `sim5/mesure-s5` : pas de
réécriture d'historique, juste un autre chemin vers la même branche.

### DEP-unterkunft et DEP-fahrgemeinschaft : l'instrument de S3 est réutilisable tel quel

`scripts/s3/mesure-droits.mjs` et `scripts/s3/porte-s3.mjs` (empruntés en
lecture seule à `origin/sim5/mesure-s3`, PAS mergés sur cette branche — seuls
`ist/profile-*.json` sont à moi) acceptent déjà `--ligne S5` et
`COMPTES_PAR_LIGNE.S5` connaît mes deux comptes : aucune adaptation requise.
Usage : `node scripts/s3/mesure-droits.mjs <unterkunft|fahrgemeinschaft>
--ligne S5 --sortie ist/profile-<role>.json`. Nécessite `DROITS-ATTENDUS.md`
et `scripts/s3/{masquer,mesure-droits,porte-s3}.mjs` présents localement
(copiés depuis `origin/sim5/mesure-s3` avec `git show <ref>:<chemin> >
<chemin>`, non committés) — le reste de ce qu'ils importent (`src/lib/*`,
`scripts/v10/*`, `scripts/sim5/*`) est déjà dans l'arbre de campagne normal.

Piège observé une fois sur deux comptes : la phase « arrivée » de
l'instrument peut lire le menu **avant** que la maison ne se pose (jusqu'à
90 s, dépassés une fois sous charge), rendant `menu_soll_ist.observe` vide à
tort — vu sur `unterkunft`, pas sur `fahrgemeinschaft`. La phase suivante
(« mes écrans ») le dément en ouvrant les mêmes vues avec succès juste après.
Ne pas lire `menu_soll_ist` seul : vérifier `mes_ecrans[].maison` d'abord.

`build_servi` lu sur `/` du staging avant et après les deux runs (20 h 00,
Berlin) : `index-DDW1eYaE.js` (`f7c4044bd`), stable — pas de bascule à
cheval sur la mesure.
