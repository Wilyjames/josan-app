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
