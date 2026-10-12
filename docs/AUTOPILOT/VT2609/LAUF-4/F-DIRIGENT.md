# LAUF 4 · lot F1 : le plan de conduite de la phase F — le jeu réel des 21 jours à l'écran

Écrit le 12.10.2026 sur l'ordre de Wilfrid (12.10 : « le maximum d'agents, très vite »), branche `lauf4-f1-dirigent`, partie de `origin/v2-socle` à `9ca2f1ef2`. Concept : `docs/KONZEPT-VOLLUNTERNEHMENSTEST-LAUF-4-2026-10-11.md`, §8 (phase F) et §8 bis.

Ce document et `F-DIRIGENT-PLAN.json` appartiennent au lot F1 seul. F1 n'écrit **aucun code** : `scripts/v10/lauf4/ecran/` appartient à K9 (lu, jamais touché), le Drehbuch aux lots K4 à K8 et K10, l'oracle à K3, le banc et le comparateur à K2, le bilan et la table profil × jour à K13. Ce que F1 demande à un autre lot est nommé comme une demande, jamais fait à sa place.

Ce que la phase F joue : chaque geste du Drehbuch structuré, à l'écran, pour de bon, sous les seize profils (`PROFILE` de `scripts/v10/lauf4/geste-schema.mjs`), avec Playwright sur la machine de Wilfrid, contre la base du staging, sur la copie figée du paquet en ligne (concept §12, décisions 2 et 8). Au 12.10, le Drehbuch du socle porte **3 835 gestes sur 28 jours** (mesuré par `liesDrehbuch`, 0 faute de schéma) ; la cible de l'ordre est **7 228 gestes** — l'écart est le travail des lots du Drehbuch encore en route, et la porte 2 du §4 ne devient verte que sur le jeu complet.

Sources lues par F1, intégralement : le concept (§8, §8 bis) ; `scripts/v10/lauf4/ecran/README.md` (K9) ; `RAPPORTS/M3-PHASE-D.md` et `RAPPORTS/M3-HARMONIE.md` (ce dernier sur `origin/claude/lauf4-m3-phase-d-d97f3c`, commit `1c36d8749`, pas encore au socle) ; `geste-schema.mjs` (FENSTER, WINTERTAGE, PROFILE) ; `J0-PLAN.json` et `J0-WELT.json` (M5) ; `PROFIL-TAGE.json` (K13, `origin/lauf4-k13-bilan`, commit `d3bbb37c0`, pas encore au socle) ; `vergleich.mjs` (K2) ; `VERLAUF-SOL-2026-11-26.json` (M3) ; `P5-A-OUVRIR.json` (M3) ; les rapports K2, K3, K9, K13, M5.

## 1. L'ordre de conduite

### 1.1 La suite des jours

| Rang | Jours | Source |
|---|---|---|
| 0 | **J0, le 25.11.2026** : les 10 gestes de Rückweg de `J0-PLAN.json` (M5), puis l'instantané de référence | `geste-schema.mjs` (`FENSTER.j0`), `RAPPORTS/M5-J0.md` |
| 1 à 21 | **Les 21 jours**, du jeudi 26.11 au mercredi 16.12.2026, dans l'ordre du calendrier, sans saut | `FENSTER` ; concept §12, décision 1 |
| 22 à 28 | **Les 7 jours d'hiver ciblés** : 24.12, 25.12, 26.12, 31.12, 04.01, 06.01, 07.01 ; les jours entre deux ne sont pas joués | `WINTERTAGE`, `geste-schema.mjs:38` (décision de Wilfrid du 11.10 au soir) |

**Un jour ne s'ouvre que quand le précédent est fermé** : « comparateur sans écart ouvert pour le jour, avant d'ouvrir le suivant » (concept §8, porte de la phase F). Ce que « écart ouvert » veut dire est défini au §5.4 — un écart classé avec sa suite écrite n'est plus ouvert.

**Et l'ordre n'est pas une préférence : il est la seule garde des dépendances entre jours.** Mesuré par F1 le 12.10 sur les 3 835 gestes : **1 750 liens `nach` à l'intérieur d'un jour, et 215 vers un jour antérieur**, répartis sur 20 jours, de plus en plus denses vers la fin (28 le 14.12, 37 le 15.12, **58 le 16.12**) ; aucun lien ne pointe vers un geste absent. Or le joueur de K9 **ignore volontairement** un `nach` qui sort du jour : `vorgaengerOffen` (`ecran/tagesplan.mjs`) passe un prédécesseur qui n'est pas dans les ids du jour, et ne bloque que sur un prédécesseur du **même** jour qui n'est pas PASS. C'est un choix juste — l'état de la veille vit dans le monde du staging, pas dans un id — mais il a une conséquence qu'il faut dire : **aucun outil n'empêchera de jouer le 16.12 alors que les gestes dont ses 58 liens dépendent n'ont jamais passé.** Un jour sauté, joué hors de son rang, ou laissé rouge sans être fermé empoisonne donc silencieusement les suivants, et d'autant plus qu'on avance. La règle « un jour ne s'ouvre que quand le précédent est fermé » n'est pas une prudence de rédaction : c'est la seule chose qui tient ces 215 liens.

Les jours de test sont découplés des jours réels : l'horloge est injectée geste par geste (`uhr.mjs` par `addInitScript`, jamais `page.clock` — README K9 ; prouvée tenante par M3-PHASE-D §4). Une séance réelle joue un ou plusieurs jours de test **entiers** ; un jour peut se couper en cours (§3.1), mais la fermeture d'un jour (preuves, instantané, comparaison) se fait avant d'ouvrir le suivant, jamais en lot différé.

### 1.2 Le J0 (25.11.2026)

1. **L'état des lieux d'abord** : la phase E a prouvé que le staging égale l'instantané du banc au J0 (concept §8, porte E) ; la copie figée est vérifiée (`kopie.mjs pruefen`, sortie 0 — README K9 §1) et son empreinte d'entrée (`index-B5qs7fIN.js` ou celle du paquet livré au J0) est lue égale sur staging et production (concept §12, décision 2).
2. **Les 10 gestes de Rückweg de M5**, dans l'ordre de `J0-PLAN.json` : 4 retraits de lignes hors Drehbuch par la corbeille de la cellule (`delP`, `src/legacy/App.jsx:9566`, profil einsatzleiter), 5 retraits de Bestätigungen (`bestaetigungRepository.zuruecknehmen`, `repository.js:349`, motif obligatoire), 1 Ablehnen du Vorschuss de M01 (`antragBearbeiten`, `repository.js:447`, profil gf ou teamleiter). Chacun porte `banc.spielbar: false` (le monde du banc part vierge) et `ecran.spielbar: true` : le J0 est un jour d'écran pur.
3. **Le J0 n'est pas jouable par l'exécuteur générique aujourd'hui : trois obstacles, mesurés par F1, chacun avec son propriétaire.** Essai du 12.10, `J0-PLAN.json` recopié hors du dépôt sous le nom `2026-11-25.deckung.json` et jugé (`pruefen.mjs --tag 2026-11-25 --drehbuch <dossier d'essai>`) : **10 gestes, 0 jouable, 10 à reprendre, 10 fautes de schéma**.

   | Obstacle | Ce que la mesure dit | À qui |
   |---|---|---|
   | La fenêtre | 10 fautes « tag hors de la fenêtre » (`pruefeGeste`, la faute que M5 annonce) ; `tagesplan.mjs:88-90` dit que l'appelant refuse de jouer un jour dont le Drehbuch est faux — le joueur s'arrêterait là | K9 (accepter `FENSTER.j0`), ou la coordination (verser le J0 dans `drehbuch/` avec son exception écrite) |
   | Les comptes | 10 × « acteur : compte invalide » — le texte que M5 a laissé en place du compte (« compte exact non relevé par M5 ») | la coordination (registre des comptes, §2.2 préalable 3) |
   | Les pas | 10 × « aucune recette : une porte sans un seul pas ne se joue pas » — les 10 gestes n'ont pas de `rezept.schritte` | le lot qui possède `J0-PLAN.json` (M5) |

   Bonne nouvelle mesurée : `spielen.mjs` ne valide que la **forme** de la date (`spielen.mjs:521`), pas la fenêtre — le J0 et les jours d'hiver ne sont donc pas refusés à la porte du joueur ; c'est le Drehbuch faux qui arrête, pas le `--tag`. Mesurable quand les trois obstacles tombent : `spielen.mjs --tag 2026-11-25 --drehbuch <dossier J0> --trocken` sort 0.

   **Repli, à décider maintenant et non au J0** : la coordination joue les 10 gestes avec les primitives de K9 (`schirmAdresse`, `ankommen`, `navigieren`, `lesenPruefen`), comme M3 l'a fait en phase D pour ses dix gestes de lecture (M3-PHASE-D §8), garde réseau posée, et verse la preuve au format de `beweis.mjs`. Dans ce cas les 10 gestes gardent leur `pi` à identifier à l'écran par le nom (M5 : « l'identifiant exact de ligne n'est pas dans l'instantané »), ce qu'un exécuteur générique ne saurait pas faire seul : le repli n'est pas un pis-aller, c'est peut-être le bon chemin pour ce jour-là.
4. **Les deux faits de monde à trancher avant le premier jour**, nommés par les lots et portés ici comme préalables : la valeur d'avant des **Lohnkosten de la Statistik** (réécrites le 10.10 par la session de Wilfrid — M5, « à instruire par la coordination avant le J0 ») et les **Grundlöhne du staging** (classe M de K3, défaut 1 : sans les quinze taux du sol, l'écran rendra la variante B+ et rien ne fermera sur le cahier).
5. **L'instantané de référence à la fin du J0** : `node scripts/v10/lauf4/schnappschuss.mjs --welt staging` (K15, lecture seule, la production refusée par l'outil). C'est l'état que l'oracle du jour 1 attend : « l'état d'après le Rückweg des quatre en trop » (K3, fait 4). Le Verlauf-Sol (§5.3) est relu dans la foulée : les huit actes de `VERLAUF-SOL-2026-11-26.json` doivent y être — s'ils ont été rectifiés entre-temps (choix laissé à Wilfrid, M3-PHASE-D « Le retour des trois écritures »), la référence devient la décision écrite, jamais une surprise du jour 1.

### 1.3 La séquence d'un jour, du premier au dernier

Chaque jour des 28 suit ces dix pas, dans cet ordre. Les commandes se tapent depuis la racine du dépôt, PowerShell, `$env:TZ = "Europe/Berlin"` (README K9).

| Pas | Quoi | Commande ou mesure | Source |
|---|---|---|---|
| 1 | **La machine respire** : mémoire libre ≥ 600 Mo, aucun autre Chrome ouvert (aucun profil de l'œil sur les comptes du jeu), aucune suite vitest en cours | relevé mémoire ; clause 285, clause 387, README K9 §2 (un compte jamais dans deux navigateurs) | concept §8 bis et §9 point 10 |
| 2 | **La copie figée se revérifie** ; si un correctif a été livré depuis le dernier jour : nouvelle copie figée AVANT le jour, jamais en cours de jour | `node scripts/v10/lauf4/ecran/kopie.mjs pruefen --kopie …` → sortie 0 | README K9 §1 ; concept §9 point 4 |
| 3 | **Le serveur de la copie** tourne dans sa fenêtre, port fixe 4609 (un état de session vaut pour UNE origine) | `kopie.mjs servieren --kopie … --port 4609` | README K9 §1 |
| 4 | **Les états de session du jour** : présents et vivants pour chaque compte que le jour nomme (la liste vient de `PROFIL-TAGE.json`, §2) ; reconnexion des morts seulement | `anmelden.mjs --pruefen`, puis `anmelden.mjs --konten <les morts>` (14 à 30 s par compte, M3) | README K9 §2 ; M3-PHASE-D §5 |
| 5 | **L'horloge** : rien à poser à la main — le joueur la pose geste par geste (`uhr.mjs`, `addInitScript`) ; la fenêtre porte `TZ=Europe/Berlin` | — | README K9 ; M3-PHASE-D §4 |
| 6 | **Le jeu** | `node scripts/v10/lauf4/ecran/spielen.mjs --tag <jour>` — l'ordre du jour est `uhr`, puis `nach`, puis l'histoire avant les essais (`tagesplan.mjs`) | README K9 §4 |
| 7 | **Les preuves** : une ligne par geste dans `BEWEIS-<jour>.jsonl` (format LAUF 2 — c'est le « BEWEIS-ECRAN-<jour> » de l'ordre, sous le nom que K9 écrit) ; les traces des rouges hors du dépôt (elles portent le jeton), jamais commitées | lu dans `docs/AUTOPILOT/VT2609/LAUF-4/` | README K9 §4 ; K9 décision 7 |
| 8 | **L'instantané du jour**, en lecture seule | `node scripts/v10/lauf4/schnappschuss.mjs --welt staging` | schnappschuss.mjs (K15), gardes 1 à 3 |
| 9 | **La comparaison à l'oracle** : classes A/B/C/I/M, OFFEN à part | `node scripts/v10/lauf4/vergleich.mjs --tag <jour>` → `VERGLEICH-<jour>.json`, sortie 0 si rien en A, B, C, I ou M ; puis `node scripts/v10/lauf4/bilan.mjs` (K13) | vergleich.mjs (K2) ; concept §4.3 |
| 10 | **L'arrêt propre** : le joueur a refermé ses contextes et réécrit l'état de chaque compte après chaque geste (rien à sauver de plus) ; commit et push des seules preuves du jour (BEWEIS, TROCKEN s'il y en a, VERGLEICH, SCHNAPPSCHUSS, BILAN) ; états et traces restent hors du dépôt | `git add` ciblé, commit, push | README K9 §2 et §4 |

### 1.4 Les jours d'hiver, et le balayage que l'instrument n'en fait pas

Même séquence. Le saut d'horloge (16.12 → 24.12, puis 26.12 → 31.12) ne coûte rien : le versatz est posé par geste. La clôture de décembre au troisième jour ouvré et la correction d'après-clôture y vivent (commentaire de `WINTERTAGE`, `geste-schema.mjs:30-37`). Au 12.10 ces sept jours ne portent que 1 à 3 gestes chacun, **10 en tout** (mesuré).

**Mais l'instrument ne les balaie pas de lui-même, et c'est mesuré, pas supposé.** `imFenster` (`geste-schema.mjs:43`) les accepte ; trois outils construisent pourtant leur liste de jours depuis `FENSTER.von` → `FENSTER.bis` seulement, et les sept jours d'hiver tombent hors de leur passage :

| Outil | Lot | Ce que F1 a mesuré le 12.10 | Conséquence pour la conduite |
|---|---|---|---|
| `ecran/pruefen.mjs` (le juge) | K9 | sans `--tag` : **3 825 gestes** jugés, les 21 jours seuls (`fensterTage()`, `ecran/tagesplan.mjs:79`) ; les 10 gestes d'hiver ne sont jamais jugés. Avec `--tag 2026-12-24` : jugé normalement (1 geste, 0 jouable, 1 à reprendre) | la porte 2 se mesure en **8 commandes** : une sans `--tag`, puis une par jour d'hiver (§4) |
| `bilan.mjs` | K13 | `--tag 2026-12-24` : **refusé** — « 2026-12-24 est hors de la fenêtre 2026-11-26 à 2026-12-16 » (le 16.12 rend son bilan normalement) | un jour d'hiver n'a **pas** de bilan : le pas 9 s'arrête au comparateur, et la fermeture du jour se juge sur `VERGLEICH` seul |
| `deckung-plan.mjs` | K11 | sa liste de jours est `fensterTage()` (`deckung-plan.mjs:341`) : ni perturbation ni case profil × jour pour les sept jours d'hiver | la couverture des jours d'hiver ne se juge pas par le plan de couverture |

Et celui qui tient : **le comparateur de K2 accepte un jour d'hiver** — mesuré, `vergleich.mjs --tag 2026-12-24` a classé le geste OFFEN et écrit son `VERGLEICH` (fichier d'essai retiré aussitôt : F1 ne pose aucune preuve). C'est ce qui rend les sept jours conduisibles malgré le reste.

**Ce que la conduite en fait**, sans écrire une ligne chez les autres lots : les sept jours d'hiver se jouent et se comparent (joueur et comparateur les prennent), ils se jugent avant jeu par sept commandes nommées, et ils n'ont ni bilan ni case de couverture tant que K13 et K11 n'ont pas étendu leur fenêtre aux `WINTERTAGE`. **Trois demandes, chacune d'une ligne** : à K9, que `fensterTage()` ajoute les `WINTERTAGE` comme `imFenster` le fait ; à K13, que `bilan.mjs` accepte un jour d'hiver ; à K11, que son plan de couverture les porte. Tant qu'elles ne sont pas faites, la conduite ne déclare pas un jour d'hiver « fermé comme les autres » : elle dit ce qui l'a jugé (comparateur) et ce qui ne l'a pas vu (bilan, couverture).

## 2. Les comptes : qui joue quel jour, et ce qui doit exister avant

### 2.1 La table qui fait foi

**`PROFIL-TAGE.json` (lot K13) fait foi** pour qui joue quel jour, acteur et lecteur. Au 12.10 elle vit sur `origin/lauf4-k13-bilan` (commit `d3bbb37c0`, avec son outil `scripts/v10/lauf4/profil-tage.mjs` et son banc), dérivée des 3 835 gestes du moment. Deux conséquences :

1. **Avant le départ, elle se régénère** sur le Drehbuch complet (`node scripts/v10/lauf4/profil-tage.mjs`), une fois le lot K13 posé au socle : c'est la version régénérée qui fait foi au lancement, pas la photographie du 12.10.
2. **Ses trous sont des questions au Drehbuch, pas à la conduite** : la table nomme, jour par jour, les profils sans geste acteur alors que d'autres jouent (`trous[]`) — au 12.10, surtout les jours d'hiver. Un trou non résorbé au lancement est accepté seulement s'il est dans la liste d'exclusions signée (porte 6 du §4) ou si le jour d'hiver ne concerne pas ce métier par construction (le commentaire de `WINTERTAGE` dit ce que chaque jour d'hiver joue).

L'image du 12.10, mesurée par F1 sur le même Drehbuch que K13 (les deux lisent `liesDrehbuch`) : les 16 profils jouent **chaque jour** des 21 (exceptions : projektmanager sans geste acteur les 01 et 02.12, fahrgemeinschaft le 13.12) ; les jours d'hiver sont presque vides. Le détail par jour est dans `F-DIRIGENT-PLAN.json#jours`.

### 2.2 Les comptes et leurs états de session

| Fait | Valeur | Source |
|---|---|---|
| Les comptes | le registre (`scripts/v10/oeil/rollen-konten.mjs`) en porte **30** : quinze rôles (`p-rolle-*`, dont `chefin` et **aucun `gf`**) et quinze Mitarbeiter M01 à M15. Le Drehbuch en nomme **32** : les deux de plus sont au §2.4 | README K9 §2 ; registre lu par F1 le 12.10 |
| Le mot de passe | au **coffre DPAPI local** du PC de Wilfrid (`geheimnisLesen`, `scripts/v10/oeil/`), tapé dans le formulaire par `anmelden.mjs` ; jamais en fichier, journal, trace ni rapport | M3-PHASE-D §5 ; README K9 §2 |
| Les états | `C:\Users\wilfr\JosanV10\lauf4-state\<compte>.json`, hors du dépôt (le joueur **refuse** un dossier d'états dans le dépôt) ; un état ne s'écrit que s'il porte une session | README K9 §2 ; K9 décision 9 |
| Leur durée | jeton d'accès : **une heure** ; le joueur réécrit l'état après chaque geste (le refresh token tourne à chaque chargement) | M3-PHASE-D §5 ; README K9 §2 |
| Leur origine | `http://lauf4.staging.localhost:4609` — changer de port = reconnecter tous les comptes | README K9 §1 |

**Les préalables, que F1 nomme et ne crée pas :**

1. **Les 30 états présents et vivants** avant le J0 : `anmelden.mjs --pruefen` dit, compte par compte, si l'état porte une session et jusqu'à quand (README K9 §2). Au 12.10 : **5 connectés** (master, einsatzleiter, fuhrpark, kraftstoff, lohn — M3-PHASE-D §5 et « Les dix gestes sous les bons profils »), 25 à créer.
2. **La garde réseau dans `anmelden.mjs`** avant d'enregistrer les 25 restants : M3 a mesuré que les quatre connexions n'ont rien écrit **par marge, pas par garde** (« sur une machine plus prompte, une connexion écrirait » — M3-PHASE-D, « Contrôle d'innocuité ») ; voir §5.1.
3. **Les comptes exacts du J0** : `J0-PLAN.json` écrit « compte exact non relevé par M5 » pour l'einsatzleiter — à résoudre au registre des comptes avant le 25.11.
4. **La file d'écritures en attente des profils Chrome M01/M02** (constat 93 du LAUF 3) : à vérifier vide avant toute réutilisation d'un état de session, comme M5 le demande (« à vérifier par le lot qui jouera l'écran ») — les états `lauf4-state` étant créés neufs par `anmelden.mjs`, le risque vit dans les profils Chrome de l'œil, qui restent fermés pendant les séances (§3.4).

### 2.3 Un compte jamais sur deux machines

La règle est de K9 et elle est absolue : « Un compte ne s'ouvre jamais sur deux machines à la fois ni dans deux navigateurs » (README K9 §2).

1. **La phase F se joue entière sur le PC de Wilfrid** : les mots de passe vivent dans le coffre DPAPI de cet ordinateur et n'en sortent pas (concept §12, décision 9). Le cloud « Josan LAUF 4 Écran » ne reçoit **aucun compte** tant que Wilfrid n'y a pas rangé lui-même `JOSAN_V10_KAMPAGNE_PASSWORT` (README K9, « Le cloud ») — ce choix déplace des identifiants, il lui revient (concept §12, décision 9).
2. **Si ce jour venait**, la répartition se donne par `--konten @fichier` et `--maschine <nom>` : deux listes disjointes, écrites dans `F-DIRIGENT-PLAN.json#repartition` avant la séance, un compte dans UNE seule liste ; un acteur de l'autre machine est `SKIP` avec ce motif, un lecteur de l'autre machine est noté sans être ouvert (README K9, « Le cloud »).
3. **Pendant une séance** : les profils Chrome de `scripts/v10/oeil/vt2609-profile.mjs` (qui portent la session de ces mêmes comptes sur l'adresse du staging) restent fermés — même compte, autre navigateur, même interdit.
4. **Le push reste sur un vrai Chrome** (concept §4.2, limite 2) : ces gestes portent `ecran.spielbar: false` avec leur motif et sortent `SKIP` du joueur ; ils se jouent dans une fenêtre à part sur l'adresse publique du staging, annoncée aux autres fenêtres (concept §12, décision 2, exception), jamais pendant qu'un contexte Playwright tient le même compte.

### 2.4 Les deux comptes que le registre ne porte pas, et le préalable qui les attrape

Mesuré par F1 le 12.10 : le Drehbuch nomme **32 comptes** (`akteur.konto` et `lesen[].konto`) ; le registre des comptes de test (`scripts/v10/oeil/rollen-konten.mjs`) en porte **30**. Les deux écarts ne sont pas de même nature, et la conduite les traite différemment.

**1. `p-rolle-gf` : un compte qui n'existe nulle part, 61 gestes.** Le registre ne connaît pas de rôle `gf` : la Geschäftsführung s'y nomme **`chefin`** (`p-rolle-chefin`, « Geschaeftsfuehrung — tout sauf diagnose », `rollen-konten.mjs:97`). Le profil `gf` de `PROFILE` joue donc sous deux comptes : `p-rolle-chefin` (130 gestes, le bon) et `p-rolle-gf` (61 gestes, un fantôme). `anmelden.mjs` ne peut pas créer l'état d'un compte que le registre ignore : ces 61 gestes sortiraient **BLOCKED, cause `sitzung`**, comme M3 l'a mesuré en phase D pour `p-vt2609-m01`. À qui : aux lots qui ont écrit ces gestes (les nommer `p-rolle-chefin`), ou à la coordination si elle veut un seizième compte réel. Ce n'est pas au dirigeant de choisir à leur place ; c'est à lui de ne pas lancer sans que ce soit tranché.

**2. `p-vt2609-m16` : un compte qui naît DANS le test, 14 gestes.** M16 est l'embauche de la chaîne T17 (concept §3 bis), et son calendrier est écrit dans le Drehbuch : créé le **10.12 à 13:00** (`verwaltung`, `stammdaten.neuerMitarbeiterMitSpur`), **invité le 11.12 à 10:30** (`verwaltung`, `admin-accounts.invite`), et il joue sous son propre compte pour la première fois le **14.12 à 08:30** (`unterweisung-lesen`), puis 14 gestes du 14 au 16.12. Son absence du registre est donc juste : la personne n'existe pas avant. Trois conséquences de conduite :

1. **Son état de session se crée en cours de fenêtre**, entre le geste d'invitation du 11.12 et son premier geste du 14.12 — jamais avant, sinon le compte n'existe pas ; jamais après, sinon 14 gestes tombent en `sitzung`.
2. **Son mot de passe doit être au coffre DPAPI à cette date** : `anmelden.mjs` lit le coffre et tape le mot de passe (README K9 §2) ; une invitation ne pose pas de mot de passe. **Préalable pour Wilfrid, avec sa date : avant le 14.12 du test, M16 doit avoir son mot de passe au coffre**, sans quoi la chaîne T17 ne se joue pas jusqu'au bout.
3. **Le chemin `functions/v1/admin-accounts` est l'un des six que la garde réseau de M3 arrête** (M3-PHASE-D §8). En jeu réel, ce chemin est un **geste du Drehbuch** le 11.12 : la garde du jeu à blanc n'est pas celle du jeu réel, où les gestes écrivent (§5.1). Le 11.12 en est le cas le plus net.

**Le préalable qui attrape ces deux cas, et tous ceux de la même famille** : avant le J0, confronter les comptes que le Drehbuch nomme au registre. Mesurable sans navigateur ni base, et F1 l'a lancé — c'est ainsi que les deux écarts se sont vus : lire les comptes de `liesDrehbuch` (`akteur.konto` et `lesen[].konto`), lire `ALLE_ROLLEN` et `VT2609_KONTEN` de `scripts/v10/oeil/rollen-konten.mjs`, et rendre la différence. La liste doit être vide, **ou ne contenir que `p-vt2609-m16`** avec la décision du point 2 écrite.

**Pourquoi ce préalable ne se laisse pas remplacer par le juge de K9** : `kontoPruefen` (`ecran/konten.mjs:52`) ne vérifie que la **forme** du nom (une expression régulière), jamais l'appartenance au registre — un compte fantôme passe le juge et ne se voit qu'à l'écran, un jour de jeu perdu. C'est pourquoi la porte 4 du §4 se lit « 30 états vivants » ET « zéro compte hors registre », et non l'un sans l'autre.

Les états de session par jour sont dans `F-DIRIGENT-PLAN.json#jours.<jour>.comptes` : la liste exacte à avoir avant chaque jour (**31 états le 26.11**, 29 le 14.12), et les comptes hors registre nommés jour par jour.

## 3. Les pauses, les reprises, le budget de la machine

### 3.1 La pause en cours de jour

Un jour peut se couper à tout moment, proprement : le joueur réécrit l'état du compte **après chaque geste** (README K9 §2), il n'y a rien à sauver de plus. La reprise est :

1. `kopie.mjs pruefen` → 0 (la copie n'a pas bougé pendant la pause — README K9 §1) ;
2. le serveur relancé si besoin, **même port 4609** (l'origine des états — README K9 §1) ;
3. `spielen.mjs --tag <jour> --fortsetzen` : le jour reprend **sans rejouer ses gestes déjà verts** (README K9 §4). L'horloge repart à l'`uhr` du premier geste non joué, posée par le joueur.

Un jour interrompu par la machine (mémoire, veille, coupure) suit le même chemin. Si la pause a dépassé l'heure du jeton, `anmelden.mjs --pruefen` d'abord : les états morts se reconnectent avant la reprise (§1.3, pas 4).

### 3.2 Le rejeu d'un jour

« Un rouge se corrige le jour même et le jour se rejoue depuis son instantané » (concept §8, phase F). À l'écran, sur une base réelle, cela se lit ainsi :

1. **L'instantané de la veille est la référence du sol** : avant le rejeu, le relevé frais (`schnappschuss.mjs --welt staging`) se compare à `SCHNAPPSCHUSS-STAGING` de la veille sur les clefs que le jour touche. Ce qui diverge est ce que la course rouge a écrit.
2. **Ce que la course a écrit se défait par les Rückwege du Drehbuch** quand ils existent (contrôle RÜCKWEG, concept §5) ; ce qui n'a pas de porte de retour suit la loi de M5 : nommé, assumé, versé à l'oracle avec sa note (`sans_rueckweg` de `J0-PLAN.json` en donne la forme), **jamais un nettoyage à la main sur le staging** (décision M5 : aucune suppression ; clause 480 : rien ne se sème par script).
3. **Le rejeu lui-même** : `--fortsetzen` rejoue les seuls gestes non verts. Un jour se rejoue bien seul — son monde vient de l'instantané, et le joueur ne bloque pas sur un prédécesseur d'un autre jour (§1.1) ; c'est au conducteur de ne rejouer un jour que dans l'état où ses jours antérieurs sont fermés. Un rejeu TOTAL du jour (le monde faussé au point que les verts ne valent plus) est une décision de coordination, pas un réflexe — elle écrit ce qui est défait, par quelle porte, et ce qui est assumé.

### 3.3 Ce qui borne le rejeu : le correctif entre deux jours

Un correctif de l'app (classe A, B ou C) se livre par la chaîne habituelle, puis entre dans le jeu **par une nouvelle copie figée, entre deux jours** (concept §9, point 4). Jamais de copie changée en cours de jour : le jour entier se joue sur UN paquet, octet pour octet celui qui est en ligne (concept §12, décision 2). Un correctif d'outil (classe I) chez K9 n'exige pas de copie nouvelle (l'outil n'est pas le paquet servi) ; il entre à la reprise, et le rejeu ne touche que les gestes BLOCKED.

### 3.4 Le budget mémoire : un navigateur, trois contextes

La machine a **600 à 900 Mo libres** (590 à 940 mesurés le 08.10 — concept §12, décision 5). Le budget est donc :

| Règle | Source |
|---|---|
| **Un seul navigateur**, le Chrome installé (canal `chrome`), rien à télécharger | concept §12, décision 8 ; M3-PHASE-D §3 |
| **Au plus trois contextes en jeu à la fois** (un par compte) | concept §9, point 10 ; clause 198 |
| **Jamais deux contextes sur un compte** ; la caméra dans son contexte persistant, l'ordinaire refermé avant | K9 décisions 11 ; README K9 |
| La connexion (`anmelden.mjs`) dans un contexte à part, sans trace, refermé avant le jeu | README K9 §2 |
| Pendant une séance : **aucun autre Chrome** (profils de l'œil fermés, §2.3), **aucune suite vitest** (une seule suite complète à la fois, annoncée — clause 387), **zéro agent local** (un agent par tranche de 2 Go, jamais sous 500 Mo — clause 285 : le jeu n'en laisse pas la place ; le joueur est un programme, un agent n'intervient que pour instruire un rouge, APRÈS le jour — concept §9, point 9) | concept §8 bis, §9 |
| La fenêtre du serveur de copie (Node) reste ouverte : c'est le seul processus de plus | README K9 §1 |
| Mémoire libre relevée avant chaque séance ; sous 600 Mo, on ne lance pas | clause 285 |

### 3.5 Le budget temps, sur les chiffres de M3

Les coûts unitaires mesurés ou dérivés de la phase D (M3-PHASE-D §5 et « Les dix gestes sous les bons profils ») : **une connexion 18 s** (master ; 14 à 30 s sur les quatre autres comptes mesurés) ; **un geste de lecture ~2 s** ; une écriture est comptée **~5 s** (les pas, `bestaetige`, la relecture — le timeout de 15 s ne se paie que sur un rouge) ; **un lecteur ~2 s** (un écran ouvert sous son compte, une ancre lue). Le modèle de F1, par jour : `(lectures×2 s + écritures×5 s + lecteurs×2 s) × 1,2` de marge (contextes, volets, JosanWahl).

Mesuré sur le Drehbuch du 12.10 (3 835 gestes, détail jour par jour dans `F-DIRIGENT-PLAN.json#jours`) :

| Mesure | Valeur |
|---|---|
| Jeu pur, les 28 jours | **≈ 653 minutes (11 h)** |
| Le jour le plus lourd | 29.11 : 404 gestes, 842 lecteurs, ≈ 65 min |
| La première semaine (26.11 au 02.12) | ≈ 333 min, de 22 à 65 min par jour |
| À la cible de l'ordre (7 228 gestes, ×1,88) | **≈ 20 h de jeu pur** — cohérent avec le concept §10 (« environ cinq journées de jeu » au rythme du LAUF 2) |

S'ajoutent par jour : la préparation (vérification de copie, états — de 1 min à 10 min si des comptes se reconnectent), l'instantané (~2 min, 16 clefs en 121 ms au banc, plus les tables — K2, K15), la comparaison et le bilan (secondes — K13 : 22 documents en une demi-seconde). **Une séance type de 2 à 3 h ferme un jour lourd ou deux à quatre jours légers.** Le jour 1 vérifie le modèle (concept §10 : « c'est une estimation : le jour 1 la vérifie ») ; si le mesuré s'écarte du modèle de plus de moitié, `F-DIRIGENT-PLAN.json#budget` se corrige avant le jour 2, et la correction se commite avec le BEWEIS du jour 1.

## 4. Les portes d'entrée : six portes, chacune mesurable, toutes vertes avant le premier geste

Aucun geste de la phase F ne se joue tant qu'une porte est rouge (concept §8 : chaque phase a une porte de sortie, et la suivante ne commence pas avant). L'état du 12.10 est écrit pour que personne ne croie une porte verte sur parole.

| # | Porte | La mesure, exécutable | État au 12.10 |
|---|---|---|---|
| 1 | **Le banc C vert de bout en bout** : les 28 jours joués au banc, oracle fermé chaque soir, les contrôles joués (concept §8, porte C) | `BEWEIS-BANC-<jour>.jsonl` et `SCHNAPPSCHUSS-BANC-<jour>.json` présents pour les 28 jours ; `vergleich.mjs --tag <jour>` sans classe A sur aucun jour ; `npx vitest run src/__tests__/lauf4/` vert | ROUGE — seuls les essais de K2 existent (`BANC-ESSAI/`, 26 et 27.11) ; le Drehbuch du 26.11 joué seul rend M et OFFEN (K2, chiffres 4) |
| 2 | **Jouables : tous au juge, sur les 28 jours** : le juge de K9 ne trouve plus un geste à reprendre, les sept jours d'hiver et le J0 compris | **huit commandes, parce que le juge ne balaie que les 21 jours** (§1.4) : `TZ=Europe/Berlin node scripts/v10/lauf4/ecran/pruefen.mjs` → sortie 0 et « 0 à reprendre », puis la même avec `--tag <jour>` pour chacun des sept `WINTERTAGE` ; plus le J0 (`--tag 2026-11-25 --drehbuch <dossier J0>`) ; même verdict avec `--banc-anker` quand la table des ancres du banc existe (README K9 §2 bis) | ROUGE — mesuré par F1 le 12.10 : **3 825 gestes jugés** (1 015 jouables + 2 467 à reprendre + 343 écartés avec motif), 0 faute de schéma ; **les 10 gestes des jours d'hiver ne sont pas dans ce compte** (3 835 au schéma), et le J0 est à 0 jouable sur 10 (§1.2) |
| 3 | **La règle P5 de K9 posée** : un écran P5 n'a pas d'adresse propre — le geste nomme la vue hôte et ouvre le volet par un pas (`pruefen.mjs:85`) ; « adressable » ne veut pas dire « atteignable » (M3-HARMONIE) | la porte 2 verte la prouve côté gestes (le juge refuse sinon) ; ET les 42 écrans de `P5-A-OUVRIR.json` portent chacun `ouverture` non nulle (écran hôte + ancre), les 8 « hors menu » de M3-HARMONIE compris | ROUGE — mesuré : **42/42 à `ouverture: null`** ; M3-HARMONIE : 50 des 52 P5 hors d'atteinte par adresse |
| 4 | **Les états de session présents** : un état vivant pour chaque compte du registre, sur l'origine de la copie, **et zéro compte hors registre dans le Drehbuch** (§2.4) | `anmelden.mjs --pruefen` → 30/30 « session ouverte » ; ET la confrontation du §2.4 rend une liste vide, ou le seul `p-vt2609-m16` avec sa décision écrite | ROUGE deux fois — 5/30 états (M3-PHASE-D), et deux comptes hors registre mesurés : `p-rolle-gf` (61 gestes, fantôme) et `p-vt2609-m16` (14 gestes, né dans le test) ; la garde réseau d'`anmelden` manque aussi (§5.1) |
| 5 | **L'oracle complet de K3** : les quatre jalons, la woche3, ET les deux faits de monde tranchés (Grundlöhne — K3 défaut 1 ; Lohnkosten Statistik — M5), ET les 7 jours d'hiver couverts (par l'oracle, ou par une décision écrite qu'ils se jugent par `erwartet` seul) | `ORAKEL-21-TAGE.md` et `src/__tests__/vt2609/welt/orakel.json` relus ; la décision des Grundlöhne écrite (resemer les quinze taux, ou fermer sur la variante B+) ; une ligne écrite pour les Wintertage | ROUGE — l'oracle porte jalons et woche3 (K3), mais les Grundlöhne sont une classe M ouverte « à trancher au J0 », les Lohnkosten « à instruire », et rien n'est écrit pour les 7 jours d'hiver |
| 6 | **La signature des exclusions par Wilfrid** : une exclusion n'existe que signée, chaque ligne avec son motif (concept §12, décision 4 ; §2, précision 3) ; la liste est remise par la phase B (concept §8, porte B) | la liste existe, porte sa mention de signature (date), et **couvre les 276 éléments mesurés ci-contre** ; OU ces éléments ont reçu un geste jouable et la liste est vide ; les trous de `PROFIL-TAGE.json#trous` y figurent ou bloquent | ROUGE, et la liste n'est pas vide : mesuré par F1 le 12.10, **343 gestes portent `ecran.spielbar: false`** (233 motifs distincts, source `v3` pour 340) et **340 d'entre eux sont aussi `banc.spielbar: false`** — aucune preuve des deux côtés. Conséquence sur l'inventaire : **276 éléments** (187 fonctions, 87 portes, 2 clauses) ne sont nommés que par ces gestes morts. Ce sont des exclusions de fait que personne n'a rassemblées ni fait signer |

**Ce que la porte 6 veut dire pour la conduite.** Un geste que ni le banc ni l'écran ne peut jouer n'est pas un incident de jeu : c'est une case vide du registre de couverture, et le concept ne connaît qu'une façon de la fermer — la signature de Wilfrid, ligne par ligne avec son motif (§2, précision 3 : « le motif banc n'existe plus »). Les 233 motifs mesurés disent presque tous la même chose, et ce n'est pas une décision de Wilfrid : « la porte X : champ Y sans valeur dans le Drehbuch v3 » — la phrase en prose ne portait pas la donnée qu'il faut pour appeler la porte. **Donc, avant le J0, deux chemins et pas un troisième** : les lots de conversion donnent à ces gestes la valeur qui manque (et les 276 éléments retrouvent une preuve), ou la coordination rassemble les 276 en une liste motivée et la remet à Wilfrid. Les rassembler est mesurable sans navigateur : lire `deckt` de chaque geste, écarter les gestes dont les deux faces sont `spielbar: false`, et nommer les éléments qu'aucun geste vivant ne couvre plus. **Le dirigeant ne lance pas la phase F sur une liste que personne n'a vue.**

**Et quatre préalables techniques, mesurables aussi, qui ne portent pas de numéro parce qu'ils sont des demandes à des lots nommés :**

1. **La garde réseau posée chez K9** (§5.1) — mesurable : le banc de K9 qui la prouve, et une passe à blanc d'un écran sous garde qui compte « 0 écriture partie ». État : ABSENTE de `spielen.mjs` (mesuré par F1 : aucun `context.route` ; le joueur compte les écritures spontanées, `spielen.mjs:95-102`, il ne les empêche pas — exactement le correctif a de M3-PHASE-D §9).
2. **Le chemin d'exécution du J0** chez K9 (§1.2, point 3) — mesurable : `spielen.mjs --tag 2026-11-25 --drehbuch <dossier J0> --trocken` sort 0.
3. **La phase E verte** : le staging égale l'instantané du banc au J0 (concept §8, porte E), D0 en lecture seule relu après les 10 Rückwege du J0.
4. **`PROFIL-TAGE.json` régénérée** sur le Drehbuch complet, et la cible de l'ordre atteinte : `liesDrehbuch` lit les **7 228 gestes** sans faute de schéma (au 12.10 : 3 835).
5. **La fenêtre des trois outils étendue aux sept jours d'hiver** (§1.4) — mesurable : `pruefen.mjs` sans `--tag` compte les 28 jours, `bilan.mjs --tag 2026-12-24` rend un bilan au lieu d'un refus, le plan de couverture porte une case par jour d'hiver. Ce n'est **pas bloquant pour jouer** (joueur et comparateur les prennent déjà) : c'est bloquant pour les **déclarer fermés comme les autres**, et la conduite le dit jour par jour au lieu de l'oublier.

**Qui vérifie, et quand** : la coordination (fenêtre M1) relit les six portes et les quatre préalables la veille du J0, chaque mesure rejouée ce jour-là — jamais reprise d'un rapport ancien. Une porte qui rougit en cours de phase (une copie qui change, un état mort) referme le jeu jusqu'à re-mesure : les mêmes commandes, au pas 1 à 4 de chaque jour (§1.3).

## 5. Les gardes

### 5.1 Aucune écriture hors des gestes du Drehbuch — la garde réseau de M3 comme socle

Le fait fondateur, mesuré par M3 : l'app écrit d'elle-même en ouvrant un écran (la cascade des sentinelles — trois écritures parties à la première passe sans garde, **huit actes au Verlauf** ; puis 212 et 790 écritures arrêtées par la garde sur les passes suivantes — M3-PHASE-D §8). La garde de M3 est le socle, avec ses deux lois mesurées :

1. **Elle nomme ce qui passe, jamais un tri par méthode seule** : `POST /rest/v1/rpc/plan_woche_lesen` est une lecture faite en POST (36 appels mesurés) — la bloquer vide les écrans. Passent : `/rpc/*lesen`, `/auth/v1/*`. S'arrêtent : les six chemins d'écriture mesurés (`app_state` en POST et PATCH, `rpc/glocke_senden`, `rpc/glocke_zurueckziehen`, `rpc/app_speicher_statistik`, `functions/v1/admin-accounts`) et tout non-GET non nommé (M3-PHASE-D §8 et §9 a).
2. **Où elle est due** : dans `spielen.mjs --trocken` (correctif a de M3, demandé à K9, toujours absent au 12.10 — mesuré par F1) et dans `anmelden.mjs` (M3, « Contrôle d'innocuité » : les connexions n'ont rien écrit **par marge, pas par garde**). C'est le préalable technique 1 du §4.

**En jeu réel**, les écritures des gestes sont le but — la garde change de forme, elle ne disparaît pas :

1. Le joueur n'ouvre un écran que s'il est au menu du profil : une adresse refusée s'écrit au Verlauf (`zugriff_verweigert`, `App.jsx:4660` — K9 décision 3).
2. La cascade spontanée n'est pas bloquée (une file hors ligne rejouerait plus tard — K9 décision 3) mais **chaque écriture spontanée est comptée par geste** (`schreibungen`, méthode et chemin, au BEWEIS) ; une écriture spontanée qui change un fait que l'oracle juge est un écart à classer (M ou B), jamais un bruit qu'on ignore.
3. L'essai interdit part avec `Prefer: tx=rollback` ; un DELETE ne part que si l'annulation est constatée sur cette base (K9 décision 6 ; README K9, « L'essai interdit »).
4. Rien ne s'écrit à la main sur le staging, jamais : pas de nettoyage, pas de semis par script (clause 480 ; décision M5 « aucune suppression ») ; la rectification du Verlauf **ajoute** une entrée, elle n'efface pas (M3-PHASE-D, « Le retour des trois écritures »).

### 5.2 Le staging seulement

| Garde | Mesure | Source |
|---|---|---|
| L'adresse de jeu est `http://lauf4.staging.localhost:4609` : l'hôte contient « staging », l'app se branche sur la base du staging | `umgebungVonHost`, `src/lib/umgebung.js:28` ; titre `[TEST] JOSAN Cockpit` et bandeau `⚠ STAGING · TEST` relevés | M3-PHASE-D §1 |
| `http://localhost:4609` brancherait la PRODUCTION : le serveur de copie refuse tout hôte qui ne mène pas au staging, **421** | mesuré : `localhost:4609` → 421 | `kopie.mjs:149` ; M3-PHASE-D §1 |
| Le joueur refuse lui-même toute `--basis` qui ne mène pas au staging | refus mesurés en ligne de commande (`localhost:4609`, `josan-cockpit.de`) | K9 décision 8 ; K9.md §2 |
| L'instantané refuse la production, et aucune option ne la rouvre | gardes 1 à 3 de l'outil | `schnappschuss.mjs` (K15) |
| Les gestes d'adresse publique (push, lien partagé, micro, caméra d'en-têtes) : fenêtre à part sur l'adresse du staging, annoncée, jamais la production | `ecran.spielbar: false` + séance dédiée | concept §12, décision 2, exception |

### 5.3 Le Verlauf-Sol : les huit actes du 26.11, attendus et soustraits

`VERLAUF-SOL-2026-11-26.json` (M3) nomme les **huit actes datés du 26.11.2026, 05:40** qui ne viennent PAS du test (la cascade des sentinelles sous l'horloge injectée, passe du 12.10 sans garde). La règle :

1. **L'oracle les attend comme sol** : un lecteur du Verlauf au jour 1 attend ces huit actes EN PLUS des actes du Drehbuch ; les contrôles AUDIT et NOTIFICATION du 26.11 les soustraient, sinon huit actes du sol passent pour des actes du LAUF 4 (M3-PHASE-D, « Le dommage réel »).
2. **Le reliquat du LAUF 3 se soustrait de même** (M5, constats sans action) : 42 avis de cloche / 164 lignes ouvertes, 252 entrées de journal du 26.11 et du 30.11, 45 versions de documents dérivés — chacun déjà nommé dans `J0-PLAN.json#sans_rueckweg`.
3. **Si Wilfrid fait rectifier les huit actes avant le J0** (le choix que M3 lui laisse), la rectification AJOUTE huit entrées : le sol devient seize lignes, et la référence est la décision écrite — le fichier du Verlauf-Sol se met à jour par son auteur AVANT le J0, jamais pendant la fenêtre.

### 5.4 Le jour ROUGE : on finit le jour, on n'édite jamais un geste en vol

1. **On finit le jour.** Un rouge ne stoppe pas la journée : le joueur continue, chaque rouge garde sa trace et nomme sa cause dans l'ordre session, écran, couche, objet, valeur (`ursache.mjs` ; README K9, « La cause d'un rouge »). Un arrêt n'a que trois causes : la machine (mémoire, §3.4), la copie qui ne se vérifie plus, ou un ordre de Wilfrid.
2. **On n'édite jamais un geste en vol.** Pendant qu'un jour se joue, personne n'écrit dans `drehbuch/`, personne ne retouche une ancre, personne ne corrige l'oracle (« l'oracle ne se corrige jamais pour faire passer un geste » — concept §4.3). Un geste faux est un écart de classe I ou M, instruit APRÈS le jour, corrigé par le lot qui possède le fichier, rejoué à la reprise.
3. **Après le jour, chaque écart est classé** : `vergleich.mjs`, classes A/B/C/I/M ; Sonnet 5 conduit les journées, **Opus 5 classe chaque écart** (concept §8 bis, « Le modèle de chaque lot »).
4. **Un écart est OUVERT tant qu'il n'a pas sa classe ET sa suite écrite.** Les suites, par classe : **I** (l'outil) → correctif chez K9 ou le lot du geste, rejeu des seuls gestes BLOCKED à la reprise (`--fortsetzen`) ; **A, B, C** (l'app) → BEFUNDE, correctif livré par la chaîne habituelle, nouvelle copie figée entre deux jours (§3.3), le jour se rejoue depuis son instantané (§3.2) ; **M** (le monde) → inscrit avec sa source, façon `J0-WELT.json` (classe M, « ce que l'écran a le droit d'afficher »), sans correctif. Le jour ne FERME que quand plus rien n'est ouvert, et le jour suivant ne s'ouvre pas avant (concept §8, phase F).
5. **Un défaut corrigé qui revient est une classe A ou B le jour même** (concept §1 bis) — pas une surprise à instruire de nouveau.

### 5.5 Ce qui ne s'écrit jamais

Le mot de passe et les jetons : nulle part (DPAPI seul ; les traces Playwright portent le jeton → hors du dépôt, jamais commitées ni partagées — K9 décision 7 ; le BEWEIS ne porte jamais un secret — `beweis.mjs`). Une ligne à blanc : jamais dans `BEWEIS-<jour>.jsonl` (TROCKEN à part — K9 décision 4). Un registre d'un autre lauf : jamais dans la couverture de celui-ci (concept §12, décision 6). Et rien, jamais, sur la production.
