# LAUF 4 · lot F1 : le plan de conduite de la phase F — le jeu réel des 21 jours à l'écran

Écrit le 12.10.2026 sur l'ordre de le propriétaire (12.10 : « le maximum d'agents, très vite »), branche `lauf4-f1-dirigent`, partie de `origin/v2-socle` à `9ca2f1ef2`. Concept : `docs/KONZEPT-VOLLUNTERNEHMENSTEST-LAUF-4-2026-10-11.md`, §8 (phase F) et §8 bis.

Ce document et `F-DIRIGENT-PLAN.json` appartiennent au lot F1 seul. F1 n'écrit **aucun code** : `scripts/v10/lauf4/ecran/` appartient à K9 (lu, jamais touché), le Drehbuch aux lots K4 à K8 et K10, l'oracle à K3, le banc et le comparateur à K2, le bilan et la table profil × jour à K13. Ce que F1 demande à un autre lot est nommé comme une demande, jamais fait à sa place.

Ce que la phase F joue : chaque geste du Drehbuch structuré, à l'écran, pour de bon, sous les seize profils (`PROFILE` de `scripts/v10/lauf4/geste-schema.mjs`), avec Playwright sur la machine de le propriétaire, contre la base du staging, sur la copie figée du paquet en ligne (concept §12, décisions 2 et 8).

**État mesuré le 13.10.2026, sur la tête `84acb413c`** (train 16), que cette branche porte exactement : la fusion a été un fast-forward, donc le hash de mesure EST celui du socle. Le hash est écrit parce qu'une mesure sans son hash ne dit pas de quelle app elle parle. Toutes les mesures sont prises dans l'arbre de cette fenêtre, par Node — **aucune n'est une mesure d'écran** : F1 n'ouvre pas de navigateur (`TABLEAU/F1.md`).

Le Drehbuch porte **7 280 gestes sur 28 jours, 0 faute de schéma** ; le thermomètre officiel du test, le **JOUBAR**, est à **3 382 jouables sur 7 280 (46,5 %)**, et mon relevé natif du juge donne le même chiffre à l'unité. Les volumes ont été relevés cinq fois en deux jours (3 835, 7 236, 7 267, 7 278, 7 280) ; seuls les derniers sont écrits. La §6 porte la liste résiduelle avec un propriétaire par ligne, la §7 le relevé des comparateurs périmés, la §8 la vérification de la porte 6.

Sources lues par F1, intégralement : le concept (§8, §8 bis) ; `scripts/v10/lauf4/ecran/README.md` (K9) ; `RAPPORTS/M3-PHASE-D.md` et `RAPPORTS/M3-HARMONIE.md` (ce dernier sur `origin/claude/lauf4-m3-phase-d-d97f3c`, commit `1c36d8749`, pas encore au socle) ; `geste-schema.mjs` (FENSTER, WINTERTAGE, PROFILE) ; `J0-PLAN.json` et `J0-WELT.json` (M5) ; `PROFIL-TAGE.json` (K13, `origin/lauf4-k13-bilan`, commit `d3bbb37c0`, pas encore au socle) ; `vergleich.mjs` (K2) ; `VERLAUF-SOL-2026-11-26.json` (M3) ; `P5-A-OUVRIR.json` (M3) ; les rapports K2, K3, K9, K13, M5.

## 1. L'ordre de conduite

### 1.1 La suite des jours

| Rang | Jours | Source |
|---|---|---|
| 0 | **J0, le 25.11.2026** : les 10 gestes de Rückweg de `J0-PLAN.json` (M5), puis l'instantané de référence | `geste-schema.mjs` (`FENSTER.j0`), `RAPPORTS/M5-J0.md` |
| 1 à 21 | **Les 21 jours**, du jeudi 26.11 au mercredi 16.12.2026, dans l'ordre du calendrier, sans saut | `FENSTER` ; concept §12, décision 1 |
| 22 à 28 | **Les 7 jours d'hiver ciblés** : 24.12, 25.12, 26.12, 31.12, 04.01, 06.01, 07.01 ; les jours entre deux ne sont pas joués | `WINTERTAGE`, `geste-schema.mjs:38` (décision de le propriétaire du 11.10 au soir) |

**Un jour ne s'ouvre que quand le précédent est fermé** : « comparateur sans écart ouvert pour le jour, avant d'ouvrir le suivant » (concept §8, porte de la phase F). Ce que « écart ouvert » veut dire est défini au §5.4 — un écart classé avec sa suite écrite n'est plus ouvert.

**Et l'ordre n'est pas une préférence : il est la seule garde des dépendances entre jours.** Re-mesuré par F1 le 12.10 au soir sur les 7 236 gestes : **4 153 liens `nach` à l'intérieur d'un jour, et 268 vers un jour antérieur** ; aucun lien ne pointe vers un geste absent. Or le joueur de K9 **ignore volontairement** un `nach` qui sort du jour : `vorgaengerOffen` (`ecran/tagesplan.mjs`) passe un prédécesseur qui n'est pas dans les ids du jour, et ne bloque que sur un prédécesseur du **même** jour qui n'est pas PASS. C'est un choix juste — l'état de la veille vit dans le monde du staging, pas dans un id — mais il a une conséquence qu'il faut dire : **aucun outil n'empêchera de jouer un jour tardif alors que les gestes dont ses liens dépendent n'ont jamais passé.** Un jour sauté, joué hors de son rang, ou laissé rouge sans être fermé empoisonne silencieusement les suivants. La règle « un jour ne s'ouvre que quand le précédent est fermé » n'est pas une prudence de rédaction : c'est la seule chose qui tient ces 268 liens.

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
4. **Les deux faits de monde à trancher avant le premier jour**, nommés par les lots et portés ici comme préalables : la valeur d'avant des **Lohnkosten de la Statistik** (réécrites le 10.10 par la session de le propriétaire — M5, « à instruire par la coordination avant le J0 ») et les **Grundlöhne du staging** (classe M de K3, défaut 1 : sans les quinze taux du sol, l'écran rendra la variante B+ et rien ne fermera sur le cahier).
5. **L'instantané de référence à la fin du J0** : `node scripts/v10/lauf4/schnappschuss.mjs --welt staging` (K15, lecture seule, la production refusée par l'outil). C'est l'état que l'oracle du jour 1 attend : « l'état d'après le Rückweg des quatre en trop » (K3, fait 4). Le Verlauf-Sol (§5.3) est relu dans la foulée : les huit actes de `VERLAUF-SOL-2026-11-26.json` doivent y être — s'ils ont été rectifiés entre-temps (choix laissé à le propriétaire, M3-PHASE-D « Le retour des trois écritures »), la référence devient la décision écrite, jamais une surprise du jour 1.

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

### 1.4 Les jours d'hiver : le trou de balayage est refermé

Même séquence que les autres jours. Le saut d'horloge (16.12 → 24.12, puis 26.12 → 31.12) ne coûte rien : le versatz est posé par geste. La clôture de décembre au troisième jour ouvré et la correction d'après-clôture y vivent (commentaire de `WINTERTAGE`, `geste-schema.mjs:30-37`).

**Ce que ce plan disait à midi, et qui n'est plus vrai.** La première écriture de ce document avait mesuré que trois outils construisaient leur liste de jours depuis `FENSTER.von` → `FENSTER.bis` seulement et ne voyaient pas les sept jours d'hiver. Re-mesuré le 12.10 au soir sur `3b96d032b`, **le trou est refermé des trois côtés** :

| Outil | Lot | Ce que F1 mesure maintenant |
|---|---|---|
| le juge (`ecran/pruefen.mjs`) | K9 | sans `--tag`, il balaie **les 28 jours** : les sept jours d'hiver sortent chacun avec leur ligne, et **tous les sept sont à 100 % jouables** (1, 1, 1, 1, 2, 3, 1 geste, 0 à reprendre). La porte 2 se mesure donc de nouveau **en une commande**, et non en huit |
| le bilan (`bilan.mjs`) | K13 | `--tag 2026-12-24` rend « bilan du jeudi 24.12.2026, **jour d'hiver** » au lieu du refus mesuré à midi |
| le plan de couverture (`deckung-plan.mjs`) | K11 | son `fensterTage()` ajoute les `WINTERTAGE` après les 21 jours, chacun avec son `werktag` |
| le comparateur (`vergleich.mjs`) | K2 | les acceptait déjà ; les 28 `VERGLEICH-<jour>.json` existent, jours d'hiver compris |

Une nuance de conduite reste, et elle est dans `ecran/tagesplan.mjs` : la fonction `fensterTage()` de **ce** module rend toujours les 21 jours seuls. Le juge ne s'en sert plus pour son balayage, donc la mesure passe ; mais un outil futur qui l'appellerait reperdrait les sept jours. Ce n'est pas une porte : c'est une ligne à savoir, et elle appartient à K9.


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
| Le mot de passe | au **coffre DPAPI local** du PC de le propriétaire (`geheimnisLesen`, `scripts/v10/oeil/`), tapé dans le formulaire par `anmelden.mjs` ; jamais en fichier, journal, trace ni rapport | M3-PHASE-D §5 ; README K9 §2 |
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

1. **La phase F se joue entière sur le PC de le propriétaire** : les mots de passe vivent dans le coffre DPAPI de cet ordinateur et n'en sortent pas (concept §12, décision 9). Le cloud « Josan LAUF 4 Écran » ne reçoit **aucun compte** tant que le propriétaire n'y a pas rangé lui-même `JOSAN_V10_KAMPAGNE_PASSWORT` (README K9, « Le cloud ») — ce choix déplace des identifiants, il lui revient (concept §12, décision 9).
2. **Si ce jour venait**, la répartition se donne par `--konten @fichier` et `--maschine <nom>` : deux listes disjointes, écrites dans `F-DIRIGENT-PLAN.json#repartition` avant la séance, un compte dans UNE seule liste ; un acteur de l'autre machine est `SKIP` avec ce motif, un lecteur de l'autre machine est noté sans être ouvert (README K9, « Le cloud »).
3. **Pendant une séance** : les profils Chrome de `scripts/v10/oeil/vt2609-profile.mjs` (qui portent la session de ces mêmes comptes sur l'adresse du staging) restent fermés — même compte, autre navigateur, même interdit.
4. **Le push reste sur un vrai Chrome** (concept §4.2, limite 2) : ces gestes portent `ecran.spielbar: false` avec leur motif et sortent `SKIP` du joueur ; ils se jouent dans une fenêtre à part sur l'adresse publique du staging, annoncée aux autres fenêtres (concept §12, décision 2, exception), jamais pendant qu'un contexte Playwright tient le même compte.

### 2.4 Le compte fantôme est mort ; celui qui naît dans le test reste

Re-mesuré le 12.10 au soir : le Drehbuch nomme **31 comptes**, le registre (`scripts/v10/oeil/rollen-konten.mjs`) en porte **30**, et **un seul** écart subsiste.

**1. `p-rolle-gf` : réglé.** À midi, 61 gestes nommaient un compte que le registre ignore (il n'y a pas de rôle `gf` : la Geschäftsführung s'y nomme `chefin`, `rollen-konten.mjs:97`). Ces 61 gestes auraient tous sorti **BLOCKED, cause `sitzung`**. Mesure du soir : **le nom a disparu du Drehbuch**, le profil `gf` joue sous `p-rolle-chefin`. Rien à faire de plus.

**2. `p-vt2609-m16` : il reste, et c'est juste — mais son préalable n'est toujours pas écrit.** M16 est l'embauche de la chaîne T17, et il porte maintenant **28 gestes** (14 à midi), sur les **14, 15 et 16.12** seulement. Son calendrier, lu dans le Drehbuch : créé le **10.12 à 13:00** (`verwaltung`, `stammdaten.neuerMitarbeiterMitSpur`), **invité le 11.12 à 10:30** (`verwaltung`, `admin-accounts.invite`), premier geste sous son propre compte le **14.12 à 08:30**. Son absence du registre est donc normale : la personne n'existe pas avant. Ce qui doit être écrit, et ne l'est pas :

1. **Son état de session se crée en cours de fenêtre**, entre le geste d'invitation du 11.12 et son premier geste du 14.12 — jamais avant, jamais après.
2. **Son mot de passe doit être au coffre DPAPI avant le 14.12 du test** : `anmelden.mjs` lit le coffre et tape le mot de passe ; une invitation ne pose pas de mot de passe. **Préalable pour le propriétaire, avec sa date.** Sans lui, 28 gestes et la fin de la chaîne T17 tombent.
3. Le banc le dit déjà à sa façon : parmi les classes M du comparateur, **14 portent « le compte p-vt2609-m16 ne désigne aucun Mitarbeiter du monde »**. Au banc, elles doivent s'éteindre dès que la chaîne T17 est jouée dans l'ordre ; si elles survivent, c'est le monde du banc qui ne porte pas l'embauche, et non le compte.

**Le préalable qui attrape cette famille** reste celui de ce plan, et il reste utile : confronter les comptes que le Drehbuch nomme au registre (lire `akteur.konto` et `lesen[].konto` de `liesDrehbuch`, puis `ALLE_ROLLEN` et `VT2609_KONTEN`). La liste doit être vide **ou ne contenir que `p-vt2609-m16`** avec la décision du point 2 écrite — c'est exactement l'état d'aujourd'hui, à la décision près. Le juge de K9 ne remplace pas cette mesure : `kontoPruefen` (`ecran/konten.mjs:52`) ne vérifie que la **forme** du nom, jamais l'appartenance au registre.

Les états par jour sont dans `F-DIRIGENT-PLAN.json#jours.<jour>.comptes` : **30 états à avoir avant le 26.11**, et les trois jours (14, 15, 16.12) où `p-vt2609-m16` s'ajoute.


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

Re-mesuré le 12.10 au soir sur le Drehbuch complet (**7 236 gestes**, détail jour par jour dans `F-DIRIGENT-PLAN.json#jours`). Le volume a presque doublé depuis la première écriture de ce plan, et c'est le chiffre qui change le plus la conduite :

| Mesure | À midi (3 835 gestes) | Au soir (7 236 gestes) |
|---|---|---|
| Jeu pur, les 28 jours | ≈ 653 min (11 h) | **≈ 1 195 min (19,9 h)** |
| Le jour le plus lourd | 29.11, 404 gestes, ≈ 65 min | **26.11, 983 gestes, ≈ 168 min (2 h 48)** |
| Les cinq premiers jours (26 au 30.11) | ≈ 282 min | **≈ 636 min (10 h 36)** |
| États de session à avoir avant le jour 1 | 31 | **30** (le fantôme `p-rolle-gf` en moins) |

Deux conséquences qu'il faut dire franchement. **Un jour n'est plus une séance : le 26.11 seul demande près de trois heures de jeu continu**, hors préparation et hors rouges — c'est la journée la plus dense des 28 (983 gestes, dont 619 de contrôle du Gate Sweep). Et **la première semaine pèse à elle seule plus que ce que tout le test pesait à midi**. La conduite reste la même (un jour entier, fermé avant le suivant), mais le découpage des séances change : une séance ouvre un jour qu'elle peut finir, ou elle l'ouvre en sachant qu'elle le reprendra par `--fortsetzen` (§3.1) — ce qui est prévu et sans coût, à condition que la reprise suive le même jour de test.


S'ajoutent par jour : la préparation (vérification de copie, états — de 1 min à 10 min si des comptes se reconnectent), l'instantané (~2 min, 16 clefs en 121 ms au banc, plus les tables — K2, K15), la comparaison et le bilan (secondes — K13 : 22 documents en une demi-seconde). **Une séance type de 2 à 3 h ferme un jour lourd ou deux à quatre jours légers.** Le jour 1 vérifie le modèle (concept §10 : « c'est une estimation : le jour 1 la vérifie ») ; si le mesuré s'écarte du modèle de plus de moitié, `F-DIRIGENT-PLAN.json#budget` se corrige avant le jour 2, et la correction se commite avec le BEWEIS du jour 1.

## 4. Les portes d'entrée : six portes, chacune mesurable, toutes vertes avant le premier geste

Aucun geste de la phase F ne se joue tant qu'une porte est rouge (concept §8 : chaque phase a une porte de sortie, et la suivante ne commence pas avant). L'état du 12.10 est écrit pour que personne ne croie une porte verte sur parole.

| # | Porte | La mesure, exécutable | État au 12.10 |
|---|---|---|---|
| 1 | **Le banc C vert de bout en bout** (concept §8, porte C) | les 28 `BEWEIS-BANC` présents, l'agrégat des 28 `VERGLEICH` sans classe A ni `OFFEN` « il manque le banc », **et** autant d'entrées que de gestes par jour (§7) | **ROUGE, et le travail d'instruction est le gros morceau du test.** Agrégat : **A 2 445, M 739, I 156, OFFEN 3 927** (1 348 sans banc, 2 579 n'attendant que l'écran). Deux progrès nets depuis hier : les classes I tombent de 575 à **156** et les M de 930 à **739** ; les A restent à ≈ 2 450 | **K2** ; **Opus 5** classe ; les lots du Drehbuch pour les gestes refusés |
| 2 | **Jouables : tous au juge, sur les 28 jours** | `TZ=Europe/Berlin node scripts/v10/lauf4/ecran/pruefen.mjs` → sortie 0, « 0 à reprendre » | ROUGE, en montée franche : **3 382 jouables pour de bon sur 7 280 (46,5 %)**, 266 de plus à blanc, 2 510 à reprendre, 0 faute. **L'écart de définition que je signalais hier est clos** : mon relevé natif donne exactement le chiffre du JOUBAR, à l'unité — les 106 manquants venaient de mon arbre, pas d'une définition. Le JOUBAR est le thermomètre officiel, et ce plan le cite désormais au lieu de proposer un second compte | **les lots du Drehbuch** |
| 3 | **La règle P5 de K9 posée** | chaque entrée de `P5-A-OUVRIR.json` porte son `ouverture` ; ET une preuve que l'ouverture ouvre | **VERTE, et les preuves arrivent** : 42 ouvertures sur 42, lues dans `src/diagnose/schirme-nach-abbildung.json` et non devinées ; **21 écrans sur 42 sont prouvés à l'écran, jugés sans un divergent**, quinze se rejouent avec cinq chaînes de registre corrigées (relevé de la coordination, que cette fenêtre ne peut pas mesurer) | **M3** et **K14** pour les 21 restants |
| 4 | **Les états de session présents**, et zéro compte hors registre | `anmelden.mjs --pruefen` → 30/30 ; ET la confrontation du §2.4 | **VERTE côté registre** : 31 comptes nommés, 30 au registre, seul `p-vt2609-m16` hors registre (28 gestes), ce qui est juste. Réserves inchangées : les 30 états vivants ne se mesurent pas du cloud, et la **décision datée de M16 n'existe toujours que dans ce plan** — re-cherchée sur cette tête | **la coordination** pour les états ; **le propriétaire** pour M16 |
| 5 | **L'oracle complet de K3** | `ENTSCHEIDUNGEN-PORTE-5.md` relu | **VERTE** : cinq décisions, chacune avec son exécutant | — |
| 6 | **La signature des exclusions par le propriétaire** | `ausschluesse.angewendet` cite exactement les éléments de la liste signée **du moment** | **PRESQUE : à une re-application près.** Vérifié indépendamment sur cette tête (§8) : la liste signée vaut **207** éléments (plus 226 : elle a maigri de 19, et son journal `sorties` documente chaque départ) ; le plan applique **221** — les 207 signés **plus 14 des 19 sortis**. Donc **zéro signé non appliqué**, et **14 appliqués qui ne sont plus signés**. Gain réel au passage : les trous de fonction tombent de 372 à **83** | **K11** re-applique contre la liste courante ; **F1** referme la vérification quand `angewendet` compte 207 |

**Ce que la porte 6 veut dire pour la conduite.** Un geste que ni le banc ni l'écran ne peut jouer n'est pas un incident de jeu : c'est une case vide du registre de couverture, et le concept ne connaît qu'une façon de la fermer — la signature de le propriétaire, ligne par ligne avec son motif (§2, précision 3 : « le motif banc n'existe plus »). Les 233 motifs mesurés disent presque tous la même chose, et ce n'est pas une décision de le propriétaire : « la porte X : champ Y sans valeur dans le Drehbuch v3 » — la phrase en prose ne portait pas la donnée qu'il faut pour appeler la porte. **Donc, avant le J0, deux chemins et pas un troisième** : les lots de conversion donnent à ces gestes la valeur qui manque (et les 276 éléments retrouvent une preuve), ou la coordination rassemble les 276 en une liste motivée et la remet à le propriétaire. Les rassembler est mesurable sans navigateur : lire `deckt` de chaque geste, écarter les gestes dont les deux faces sont `spielbar: false`, et nommer les éléments qu'aucun geste vivant ne couvre plus. **Le dirigeant ne lance pas la phase F sur une liste que personne n'a vue.**

**Et les préalables techniques, qui ne portent pas de numéro parce qu'ils sont des demandes à des lots nommés. Trois des cinq sont tombés dans la journée :**

1. **La garde réseau chez K9 — FAITE, et plus forte que demandée.** Mesuré : `scripts/v10/lauf4/ecran/netz.mjs` existe, et **`spielen.mjs` ET `anmelden.mjs` l'importent tous deux** (`gardeSetzen`). Son en-tête dit qu'elle a été **renversée** sur la demande de ce plan : au lieu d'une liste de chemins connus, **une seule origine répond — celle de la copie figée locale — et tout le reste est abandonné**, quel que soit l'hôte, la méthode ou le chemin, « qu'on l'ait mesuré ou non », chaque refus noté dans `ABGEWIESEN-<jour>.json`. C'est exactement le reproche que M3 faisait à une liste (« elle vaut ce que valent les mesures de la veille »), réglé à la racine. Reste à F1 une réserve d'honnêteté : cette garde n'a pas encore tourné devant moi sur une vraie page, et c'est au PC de le dire.
2. **Le chemin d'exécution du J0 chez K9** — à re-mesurer au moment du J0 (`spielen.mjs --tag 2026-11-25 --drehbuch <dossier J0> --trocken` → sortie 0). L'essai de midi donnait 10 gestes, 0 jouable, pour trois causes (§1.2) ; le Drehbuch a beaucoup bougé depuis, mais `J0-PLAN.json` vit toujours hors de `drehbuch/`, donc la mesure se refait, elle ne se déduit pas.
3. **La phase E verte** : le staging égale l'instantané du banc au J0 ; D0 relu après les 10 Rückwege. Inchangé, et c'est à la machine de le dire.
4. **Le Drehbuch complet — FAIT.** `liesDrehbuch` lit **7 236 gestes, 0 faute** : la cible de l'ordre (7 228) est atteinte. `PROFIL-TAGE.json` reste à régénérer sur ce volume avant le lancement, pour que la table des profils par jour fasse foi sur le vrai Drehbuch et non sur celui de midi.
5. **La fenêtre des trois outils étendue aux sept jours d'hiver — FAITE** chez K9 (le juge balaie les 28 jours), K13 (le bilan les accepte) et K11 (`fensterTage()` les ajoute). Reste la ligne de `ecran/tagesplan.mjs` qui rend encore 21 jours (§1.4) : à savoir, pas une porte.


**Qui vérifie, et quand** : la coordination (fenêtre M1) relit les six portes et les quatre préalables la veille du J0, chaque mesure rejouée ce jour-là — jamais reprise d'un rapport ancien. Une porte qui rougit en cours de phase (une copie qui change, un état mort) referme le jeu jusqu'à re-mesure : les mêmes commandes, au pas 1 à 4 de chaque jour (§1.3).

## 5. Les gardes

### 5.1 Aucune écriture hors des gestes du Drehbuch — la garde réseau de M3 comme socle

Le fait fondateur, mesuré par M3 : l'app écrit d'elle-même en ouvrant un écran (la cascade des sentinelles — trois écritures parties à la première passe sans garde, **huit actes au Verlauf** ; puis 212 et 790 écritures arrêtées par la garde sur les passes suivantes — M3-PHASE-D §8). La garde de M3 est le socle, avec ses deux lois mesurées :

1. **Elle nomme ce qui passe, jamais un tri par méthode seule** : `POST /rest/v1/rpc/plan_woche_lesen` est une lecture faite en POST (36 appels mesurés) — la bloquer vide les écrans. Passent : `/rpc/*lesen`, `/auth/v1/*`. S'arrêtent : les six chemins d'écriture mesurés (`app_state` en POST et PATCH, `rpc/glocke_senden`, `rpc/glocke_zurueckziehen`, `rpc/app_speicher_statistik`, `functions/v1/admin-accounts`) et tout non-GET non nommé (M3-PHASE-D §8 et §9 a).
2. **Où elle est due, et où elle est maintenant** : dans `spielen.mjs --trocken` (le correctif a de M3) et dans `anmelden.mjs` (M3, « Contrôle d'innocuité » : les connexions n'avaient rien écrit **par marge, pas par garde**). **Mesuré le 12.10 au soir : les deux l'ont**, par le module `ecran/netz.mjs`, et la garde y est **renversée** — une seule origine répond, celle de la copie figée locale, et tout le reste est abandonné et noté (`ABGEWIESEN-<jour>.json`), sans dépendre d'une liste de chemins mesurés la veille. La loi 1 reste la raison pour laquelle on ne trie jamais par méthode : une lecture peut être un POST.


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
3. **Si le propriétaire fait rectifier les huit actes avant le J0** (le choix que M3 lui laisse), la rectification AJOUTE huit entrées : le sol devient seize lignes, et la référence est la décision écrite — le fichier du Verlauf-Sol se met à jour par son auteur AVANT le J0, jamais pendant la fenêtre.

### 5.4 Le jour ROUGE : on finit le jour, on n'édite jamais un geste en vol

1. **On finit le jour.** Un rouge ne stoppe pas la journée : le joueur continue, chaque rouge garde sa trace et nomme sa cause dans l'ordre session, écran, couche, objet, valeur (`ursache.mjs` ; README K9, « La cause d'un rouge »). Un arrêt n'a que trois causes : la machine (mémoire, §3.4), la copie qui ne se vérifie plus, ou un ordre de le propriétaire.
2. **On n'édite jamais un geste en vol.** Pendant qu'un jour se joue, personne n'écrit dans `drehbuch/`, personne ne retouche une ancre, personne ne corrige l'oracle (« l'oracle ne se corrige jamais pour faire passer un geste » — concept §4.3). Un geste faux est un écart de classe I ou M, instruit APRÈS le jour, corrigé par le lot qui possède le fichier, rejoué à la reprise.
3. **Après le jour, chaque écart est classé** : `vergleich.mjs`, classes A/B/C/I/M ; Sonnet 5 conduit les journées, **Opus 5 classe chaque écart** (concept §8 bis, « Le modèle de chaque lot »).
4. **Un écart est OUVERT tant qu'il n'a pas sa classe ET sa suite écrite.** Les suites, par classe : **I** (l'outil) → correctif chez K9 ou le lot du geste, rejeu des seuls gestes BLOCKED à la reprise (`--fortsetzen`) ; **A, B, C** (l'app) → BEFUNDE, correctif livré par la chaîne habituelle, nouvelle copie figée entre deux jours (§3.3), le jour se rejoue depuis son instantané (§3.2) ; **M** (le monde) → inscrit avec sa source, façon `J0-WELT.json` (classe M, « ce que l'écran a le droit d'afficher »), sans correctif. Le jour ne FERME que quand plus rien n'est ouvert, et le jour suivant ne s'ouvre pas avant (concept §8, phase F).
5. **Un défaut corrigé qui revient est une classe A ou B le jour même** (concept §1 bis) — pas une surprise à instruire de nouveau.

### 5.5 Ce qui ne s'écrit jamais

Le mot de passe et les jetons : nulle part (DPAPI seul ; les traces Playwright portent le jeton → hors du dépôt, jamais commitées ni partagées — K9 décision 7 ; le BEWEIS ne porte jamais un secret — `beweis.mjs`). Une ligne à blanc : jamais dans `BEWEIS-<jour>.jsonl` (TROCKEN à part — K9 décision 4). Un registre d'un autre lauf : jamais dans la couverture de celui-ci (concept §12, décision 6). Et rien, jamais, sur la production.

## 6. La check-list du top départ : ce qui sépare encore le J0 du premier geste

Relevé le 12.10.2026 vers 23 h, **sur la tête `54ddb85c2`** (socle `439002bca` fusionné dans cette branche), chaque ligne mesurée dans l'arbre de cette fenêtre le jour même. Aucune ligne n'est « à vérifier » : chacune porte **qui peut la lever**. Une ligne est **rouge** quand sa mesure est rouge ici, **à la machine** quand elle ne peut pas se mesurer du cloud, **verte** quand elle est tombée.

### 6.1 Les quatre choses qui bloquent, par ordre de poids

| # | Ce qui manque | La mesure exacte, à rejouer sur la tête courante | Où elle en est | Qui peut la lever |
|---|---|---|---|---|
| 1 | **Le banc n'a pas joué les 28 jours**, et ses preuves sont périmées. Le concept est sans appel : 100 % au banc avant le premier geste d'écran (§8, porte C) | agréger les 28 `VERGLEICH-<jour>.json` : aucune classe A, aucune entrée `OFFEN` dont `fehlt` vaut `banc` — et vérifier que le nombre d'entrées égale le nombre de gestes du jour | ROUGE. **PASS 0, A 955, M 599, I 2**, et **5 179 entrées sur 7 280 disent « il manque le banc »**. Les fichiers portent 7 280 entrées pour **7 267** gestes : ils viennent d'un Drehbuch antérieur et doivent être refaits avant toute lecture | **K2** (joueur du banc, comparateur) ; les lots du Drehbuch pour les gestes que le banc refuse |
| 2 | **Les 955 classes A et 599 M ne sont pas instruites** — et seront à re-classer après le rejeu du banc | grouper les motifs des entrées A et M, donner à chaque cause sa suite écrite | ROUGE, mais les causes sont peu nombreuses : la semaine 30.11-06.12 absente du plan (35 M), `p-vt2609-m16` inconnu du monde avant son embauche (14 M, normal si T17 est jouée dans l'ordre), `eingabe.maId` absent de gestes V3 bruts (11 M), et côté A des refus et des accords inversés (« l'oracle attend refus, le banc obtient ok », 13) | **Opus 5** classe (concept §8 bis) ; **K2** et **K3** instruisent ; les lots du Drehbuch corrigent leurs gestes |
| 3 | **3 121 gestes ne sont pas jouables à l'écran** | `node scripts/v10/lauf4/ecran/pruefen.mjs` → sortie 0, « 0 à reprendre » | ROUGE, en montée franche : **2 691 jouables pour de bon** (1 015 à midi, 2 653 au soir) ; les sept jours d'hiver à 100 % | **les lots du Drehbuch** (K4 à K8, K10), le juge de K9 comme arbitre |
| 4 | **La liste signée du registre n'est pas appliquée telle quelle par le plan de couverture** | `DECKUNG-PLAN-LAUF-4.json` : `ausschluesse.angewendet` égale le registre du moment, ensemble pour ensemble (§9) | Le registre dit **207** ; le plan en applique **221**, dont quatorze qui ne sont plus signées (§8). La méthode de mon recompte est pré-enregistrée au §9 | **K11** ré-applique ; **F1** recompte après, sans lire son compte |

### 6.2 Les trois mesures qui ne peuvent pas se faire d'ici

Elles vivent sur le PC de le propriétaire. F1 ne les atteste pas et ne les conteste pas : il dit à qui elles appartiennent.

| Mesure | Commande | Qui |
|---|---|---|
| **Les 30 états de session vivants** | `node scripts/v10/lauf4/ecran/anmelden.mjs --pruefen` → 30/30 | **la coordination** (annoncé 30/30) |
| **La copie figée servie et vérifiée**, paquet égal sur les deux mondes | `kopie.mjs pruefen` → 0, puis `servieren --port 4609` | **la coordination** |
| **La phase E** : le staging égale l'instantané du banc au J0, D0 relu après les 10 Rückwege | relevé D0 en lecture seule | **la coordination** |

### 6.3 Ce qui reste à écrire, et qui ne demande aucun code

| À écrire | Pourquoi | Qui |
|---|---|---|
| **La décision datée de M16** : mot de passe au coffre DPAPI **avant le 14.12 du test**, état créé entre le 11.12 10:30 (`admin-accounts.invite`) et le 14.12 08:30 (son premier geste) | cherchée dans tout le dossier du lauf, elle n'est écrite que dans ce plan. Sans elle, **28 gestes** et la fin de la chaîne T17 tombent | **le propriétaire** (c'est un secret, donc lui seul) |
| **Le chemin d'exécution du J0** : les 10 gestes de `J0-PLAN.json` par `spielen.mjs --tag 2026-11-25 --drehbuch <dossier>`, ou par les primitives de K9 sous la conduite de la coordination (§1.2) | `J0-PLAN.json` vit hors de `drehbuch/` ; la mesure de midi donnait 0 jouable sur 10 pour trois causes, et elle se refait, elle ne se déduit pas | **K9** (accepter `FENSTER.j0`) ou **la coordination** (repli assumé) |

Deux lignes de cette liste sont tombées dans la nuit, et c'est écrit pour qu'on ne les redemande pas : **`PROFIL-TAGE.json` est régénérée sur les 7 267 gestes** (23:01), et **la façon de fermer un jour d'hiver est tranchée** — décision 4 de la porte 5, jugés par le comparateur et `erwartet` seuls, et dits tels.

### 6.4 Ce qui est prêt, et qu'on ne rouvre pas

Le Drehbuch complet (**7 267 gestes, 0 faute**, cible dépassée) ; la **garde réseau renversée** dans les deux joueurs (`ecran/netz.mjs` : une seule origine répond, le reste abandonné et noté dans `ABGEWIESEN-<jour>.json`) ; la **règle P5** et les **42 ouvertures sur 42** ; les **cinq décisions de la porte 5** avec leur exécutant ; le **compte fantôme `p-rolle-gf`** disparu ; les **jours d'hiver** dans le balayage des quatre outils ; la **liste des 226** signée et gardée maigre par `porte6-maigrir.mjs` ; le **Verlauf-Sol** des huit actes du 26.11 et les faits de monde de `J0-WELT.json`, qui restent le sol que l'oracle attend (§5.3).

### 6.5 Le top départ, en une phrase

**Le jeu d'écran s'ouvre le jour où le banc est vert sur les 28 jours de cette tête et où le juge ne refuse plus un geste** — les lignes 1 à 3 du §6.1. La ligne 4 (K11 applique la liste) et les trois mesures de la machine se font en parallèle et ne coûtent pas de jour ; les deux écrits du §6.3 non plus, mais celui de M16 a une échéance interne au test et ne peut pas attendre le 14.12. Tant que la ligne 1 est rouge, aucun geste ne part à l'écran : ce n'est pas une prudence de dirigeant, c'est la porte C du concept, et elle protège le test de refaire le LAUF 3, où l'écran a été le premier endroit où le scénario s'exécutait.

## 7. Le relevé des VERGLEICH : deux mesures, deux dates, et la cause datée

Mesure demandée par la coordination, **mesure et non décision** : la régénération des comparateurs ne m'appartient pas et je ne l'ai pas lancée. Deux relevés, chacun avec son hash — ils ne se contredisent pas, ils datent.

### 7.1 Sur `54ddb85c2` (socle `439002bca`, 12.10 vers 23 h) : l'écart net de 13 cachait un va-et-vient

**7 280 entrées pour 7 267 gestes.** Le net de 13 était trompeur : en réalité **170 entrées en trop** et **157 gestes jamais comparés**.

| Ce qu'on compte | Nombre | Composition |
|---|---|---|
| Entrées en trop | **170** | **toutes** « id absent du Drehbuch » ; **zéro doublon**, **zéro** entrée datée d'un autre jour |
| Par jour | — | 10.12 : 20 · 11.12 : 19 · 12.12 : 16 · 13.12 : 16 · 14.12 : 31 · 15.12 : 43 · 16.12 : 25 — **les sept derniers jours seulement** |
| Par source | — | `woche3` 145, `stoerung` 25 |
| Gestes jamais comparés (l'autre sens) | **157** | `woche3` 97, `deckung` 31, `stoerung` 23, `kontrolle` 6 ; 133 des 157 sur ces mêmes sept jours |

**D'où elles viennent, et depuis quel hash elles survivent.** Les trois familles de preuves du banc (`BEWEIS-BANC`, `VERGLEICH`, `SCHNAPPSCHUSS-BANC`) portent toutes le même dernier commit : **`ae853e66d`, le 12.10 à 16:43** (« K2 · onze adaptateurs de plus »). Les identifiants en trop avaient été retirés du Drehbuch **avant** cette heure :

| Hash | Heure | Ce qu'il a fait | Ids qu'il a emportés |
|---|---|---|---|
| `3bc80d23b` | 12.10 **13:23** | K7 voie 3, étapes 2b et 2c : B08 prend la semaine, l'équipe et le véhicule du sol | `KW51-B08`, les `B08-*` de la semaine 51 |
| `0792128e3` | 12.10 **13:37** | K7 voie 3, étape 2d : B03 finit le 09.12, ses Abnahmen remplacent le Restabbau | `B03-abbau`, `B03-restabbau` |
| `ae853e66d` | 12.10 **16:43** | la course du banc qui a écrit ces 28 fichiers | — |

**La conclusion est donc plus précise que « le Drehbuch a bougé après » : la course de 16:43 a tourné sur un arbre qui n'avait pas la réécriture de K7, faite trois heures plus tôt.** Ce n'est pas une course de vitesse perdue, c'est un arbre en retard — exactement le danger que la coordination nomme pour les séances d'écran.

**Et un défaut de l'instrument, mesuré au passage** : le champ `erzeugt` de chaque `VERGLEICH` porte **la date du test** (`2026-12-15T22:59`, 22:59 du jour joué), jamais la date réelle de production. Un fichier de comparaison ne dit donc pas de quel Drehbuch il vient : il faut le recouper aux ids, comme ici. À qui veut le corriger : **K2**.

### 7.2 Sur `4a89e62de`, puis sur `84acb413c` : zéro en trop, et l'écart qui reste a fondu

**7 278 gestes, 7 236 entrées, et pas une seule entrée en trop.** Les 170 ont disparu : les comparateurs ont été régénérés entre mon relevé et celui-ci. Mesuré deux fois pour en être sûr — en natif sur ma tête, et par extraction de `4c83a3bef`, la tête qu'on m'avait d'abord donnée : **résultat identique, 0 en trop, 42 jamais comparés**.

Ce qui reste est un écart **à un seul sens**, et ce ne sont pas des survivances : **42 gestes ajoutés après la dernière course du banc**, en deux familles nettes :

| Famille | Nombre | Ce que c'est | À qui |
|---|---|---|---|
| `deckung` | **31** | les gestes de couverture `k10-<profil>-nichtgetragen-…` (un à deux par jour, du 27.11 au 16.12) | **K10** les a écrits ; **K2** les comparera à la prochaine course |
| `kontrolle` | **11** | tous le **07.01**, `passage-ecran-final|<porte>` : `backup.*`, `baustelleCascade.*`, les six `*.mitarbeiterEntfernt` | **K4/K16** les ont écrits ; **K2** les comparera |

**Re-mesuré sur `84acb413c` (train 16) : 7 280 gestes, 7 267 entrées, toujours zéro en trop, et les jamais comparés tombent de 42 à 13** — les treize sont tous du 07.01, source `kontrolle`, tous `passage-ecran-final|<porte>` (`backup.*`, `baustelleCascade.*`, les six `*.mitarbeiterEntfernt`, `dateienRepository.baustelleArchivieren`, `materialRepository.bewegungenLeeren`, `notationRepository.regelnZuruecksetzen`) : les 31 gestes de couverture de K10 ont été comparés entre-temps. **Donc rien à supprimer, et personne à reprendre : la prochaine course du banc les ramasse.** Ce qui se perdrait, en revanche, c'est de relire les classes d'un comparateur sans vérifier d'abord que son nombre d'entrées égale le nombre de gestes du jour — c'est la seule garde, et elle tient en une ligne de code.

## 8. La vérification de la porte 6 : les quatorze lignes nommées, et le récit tranché par la mesure

**Hash de vérification : `6bf40715e` (train 23)**, que cette branche porte exactement. La tête `77f29813f` (train 22) qu'on m'avait donnée existe bien — vérifiée par fetch, pas crue sur parole — mais elle était déjà dépassée quand j'ai mesuré. **L'écart est toujours ouvert sur cette tête** : liste signée **207**, plan **221** appliqués, **0** signé non appliqué, **14** appliqués qui ne sont plus signés.

### 8.1 Lequel des deux récits est vrai : mesuré, pas déduit

Les deux récits donnaient 14 et demandaient des remèdes opposés. La mesure qui tranche est celle de la **provenance**, et elle est sans ambiguïté :

| Ce qui a été lu | Mesure |
|---|---|
| La liste **au moment exact où K11 a appliqué** (`git show 018d88d47:…`, commit du 13.10 à 00:57) | **222 éléments, `gemessen: 2026-10-13T00:06`** — et **les 14 y sont tous les quatorze** |
| La liste aujourd'hui | **207 éléments, `gemessen: 2026-10-13T00:49`**, commitée à 02:50 (`ec2b7feb2`, « porte 6 régressée 222 → 207 ») |
| Les sources internes du plan | `abdeckungErzeugt: 2026-10-12T23:44`, plan commité à 00:57 |

**Donc : le registre a maigri par la vie, et le plan applique l'état qu'il avait sous les yeux quand il a tourné. Il n'a gagné aucune ligne que le registre n'ait jamais eue.** L'histoire complète du registre, version par version : 226 (12.10 21:02 et 21:19, `gemessen` 18:59) → 227 puis 226 (13.10 00:17 et 00:21) → **222** (02:09, `gemessen` 00:06) → **207** (02:50, `gemessen` 00:49).

L'article payé par K3 cette nuit s'applique mot pour mot : **les deux artefacts ont été produits à 43 minutes d'écart et commités à 1 h 53 d'écart**, et c'est là toute l'explication des quatorze. Il n'y a pas à chercher plus loin, et je ne l'ai pas fait.

### 8.2 Les quatorze lignes, une par une

Toutes manquent **du même côté : celui de la liste signée** — appliquées par le plan, plus portées par le registre. Toutes étaient dans la liste que K11 a lue. Et toutes sont sorties pour **la même raison, nommée dans le journal `sorties` du 13.10 : « couvert par un geste vivant »**, avec le geste cité.

| Ligne | Son motif d'exclusion | Le geste vivant qui l'a fait sortir |
|---|---|---|
| `klausel:294`, `klausel:305`, `klausel:363`, `klausel:364`, `klausel:476` | mise en page sous 430 px (pastilles, respiration, libellés) : seul l'écran la juge | `2026-11-29|mitarbeiter|menue-tiroir|375px#v3` |
| `klausel:357`, `klausel:360`, `klausel:361` | mise en page au téléphone (375 px) : seul l'écran la juge | `2026-11-29|master|tutorial-telefon|375px#v3` |
| `klausel:373` | la page d'accueil du Tutorial est une feuille du navigateur | `2026-11-29|master|tutorial-start|alle-profile#v3` |
| `klausel:407`, `klausel:417`, `schirm-p5:navigation` | le rechargement de la page et l'adresse sont des gestes du navigateur | `2026-11-28|einsatzleiter|adresse-im-pfad|kasten#v3` |
| `klausel:494` | mise en page sous 430 px (barre du bas) : seul l'écran la juge | `2026-11-29|mitarbeiter|mobbar|375px#v3` |
| `klausel:507` | le défilement du doigt et l'overscroll sont des gestes du navigateur sur téléphone | `2026-11-27|mitarbeiter|telefon-scroll|M04#v3` |

**Je n'ai pas cru ces preuves de sortie : je les ai vérifiées.** Les six gestes cités existent tous dans le Drehbuch de cette tête et sont tous **vivants** — jouables à l'écran, non jouables au banc, ce qui est exactement juste pour des clauses de mise en page et de navigateur, dont leur propre motif dit que « seul l'écran les juge ».

**Et l'arithmétique se referme sans reste** : quinze éléments sont sortis entre 222 et 207 ; le plan en applique quatorze ; le quinzième, `ansicht:navigation`, **K11 l'avait déjà refusé** et il figure dans `nichtAngewendet` avec le motif « élément inconnu ». Rien n'est inexpliqué.

### 8.3 Ce que cela fait au chiffre de couverture, et ce qui répare

Des deux conséquences possibles, **une seule est réalisée, et c'est mesuré** : ce sont des **exclusions fantômes** — quatorze éléments écartés par une liste qui ne les écarte plus. Il n'y a **aucun jeu interdit** : zéro signé non appliqué, donc rien que la liste courante interdise n'est compté comme couvert. Mais les fantômes sont pires que neutres ici : chacun est sorti **parce qu'un geste vivant le couvre**, donc le plan compte comme « exclus » quatorze éléments qui ont un geste jouable. Le chiffre de couverture est faux de quatorze, sans qu'une seule ligne soit rouge.

| Le remède | Qui | Ce qu'il fait |
|---|---|---|
| Ré-appliquer depuis le registre courant, à une tête nommée | **K11** (pas moi) | les 14 tombent de `angewendet`, qui doit alors compter **207** |
| Lire `signiert` dans la liste au moment de l'application | **K11** | aujourd'hui le tampon `{ von: "le propriétaire", am: "2026-10-12" }` est recopié sur les 14, donc il survit au registre qui le fondait |
| Le nombre « 226 » qui circule encore | **la coordination** | le registre dit 207, et son journal dit pourquoi |
| La liste elle-même | **le propriétaire seul** | ni K11, ni la coordination, ni moi |

**Mon recomptage (pas ③) viendra après celui de K11 et ne lira pas son compte** : je vérifierai que `angewendet` porte 207 entrées, qu'elles citent exactement les 207 de la liste du moment, que les quatorze ci-dessus en sont absentes, et que la liste et le plan ont été produits par la même tête.

**Où j'ai cherché**, pour qu'une absence ne passe pas pour une preuve : les deux fichiers sur cette tête, les sept versions du registre dans l'historique git, la version exacte que portait l'arbre au commit d'application de K11, le journal `sorties` du registre, et le Drehbuch pour les six gestes couvrants. Je n'ai pas cherché dans les branches non fusionnées : si une version du registre y vit, elle n'entre pas dans ce compte.

## 9. Ma méthode de recompte, écrite AVANT d'en connaître le résultat

Pré-enregistrée le 13.10.2026 et commitée **avant** toute lecture de l'état postérieur à la ré-application de K11 : l'ordre des commits de cette branche en est la preuve. Une méthode écrite d'avance ne peut pas s'ajuster à ce qu'elle trouve, et c'est la seule protection qu'un contrôle indépendant ait contre lui-même.

### 9.1 Ce que je lis, et où

| Ce que je lis | Le champ exact |
|---|---|
| Le registre signé | `docs/AUTOPILOT/VT2609/LAUF-4/PORTE-6-AUSSCHLUSS-LISTE.json`, tableau `elemente[]` ; l'identifiant d'une ligne est lu dans `element`, à défaut dans `id` |
| Le plan de couverture | `docs/AUTOPILOT/VT2609/LAUF-4/DECKUNG-PLAN-LAUF-4.json`, `ausschluesse.angewendet[]` et `ausschluesse.nichtAngewendet[]`, même lecture d'identifiant |
| La tête | celle de cette branche après `git fetch origin v2-socle` et fusion ; **je nomme le hash mesuré ET le hash du socle**, et si la tête bouge pendant la mesure je refais tout sur la neuve au lieu de mélanger |

### 9.2 Ce que je compte, exactement

Soit **S** l'ensemble des identifiants du registre et **A** celui des appliqués. Je rends : `|elemente|` ; `|angewendet|` ; **A ∖ S** (appliqués non signés) ; **S ∖ A** (signés non appliqués) ; le nombre de doublons dans A (`|angewendet| −` taille de A) ; et la présence ou l'absence, une par une, des **quatorze lignes nommées au §8.2**.

### 9.3 Le test de provenance, qui rend le reste utile

Trois lectures, dans cet ordre : `liste.gemessen` contre `plan.quellen.inventar.abdeckungErzeugt` ; le commit qui a écrit chacun des deux fichiers (`git log -1 -- <fichier>`) ; et surtout **le registre tel que l'arbre le portait au commit d'application** (`git show <commit du plan>:<registre>`), compté et comparé à `angewendet`. C'est cette troisième lecture qui a tranché le pas ①, et c'est elle qui dira si la ré-application a lu l'état courant ou un état antérieur.

**Et le tampon**, puisque c'est le piège que j'ai désigné : pour chaque entrée de `angewendet`, je vérifie que son `signiert` correspond à ce que le registre portait **au moment de l'application** pour ce même élément. Une entrée qui porte le tampon alors que l'élément n'était pas dans le registre lu est le défaut, et je la nomme.

### 9.4 Mes verdicts, écrits d'avance

| Si je mesure | Je rends |
|---|---|
| `A = S` exactement, zéro doublon, les quatorze absentes, provenance concordante | **FERMÉ** — et je referme la vérification de la porte 6 |
| `A ∖ S ≠ ∅` | **OUVERT, côté fantôme** : je nomme chaque ligne, dis si elle était dans le registre lu à l'application, et si elle figure au journal `sorties` avec son geste couvrant |
| `S ∖ A ≠ ∅` | **OUVERT, côté interdit** — le cas le plus grave, parce qu'un élément que le propriétaire exclut serait compté comme couvert ; je nomme chaque ligne |
| La provenance ne concorde pas | **NON CONCLUANT** : je ne dis ni fermé ni ouvert, je dis que le couple n'est pas comparable et je nomme les deux moments de production |

### 9.5 Le piège que je m'interdis d'avance

**Je ne fige pas 207 comme la cible.** Le registre peut légitimement maigrir encore — son journal `sorties` l'autorise, et chaque sortie porte son geste couvrant. Ma cible est donc « `angewendet` égale le registre **du moment**, ensemble pour ensemble » ; le nombre n'est qu'un résumé de cette égalité. Si je trouve 204 des deux côtés avec les ensembles égaux, c'est **FERMÉ**, pas un écart ; si je trouve 207 des deux côtés mais des ensembles différents, c'est **OUVERT** malgré le bon compte.

### 9.6 Ce que je ne lirai pas, et ce que je ne ferai pas

Je ne lirai **ni le compte de K11, ni son rapport**, ni aucun message qui m'annoncerait le résultat : si un chiffre m'arrive quand même, je le consigne comme une annonce reçue, je mesure, et je ne le confronte qu'après. Je ne modifierai **ni le registre, ni sa signature, ni le plan**, et je ne ré-appliquerai pas : si l'écart persiste, je le nomme et je rends. Et je nommerai **où j'ai cherché**, pour qu'une absence ne passe pas pour une preuve.

### 9.7 Deux « quatorze » qu'il ne faut pas confondre

Le hasard a donné le même nombre à deux ensembles qui n'ont rien à voir, et une confusion ici fausserait les deux comptes :

1. **Mes quatorze** : les exclusions fantômes du §8.2 — appliquées par le plan, plus portées par le registre.
2. **Les quatorze de CET** : les portes classées **« non jouable par dessein »** (le seul chemin d'écran vers la porte entraînerait une écriture que le geste ne demande pas, ou clôrait ou détruirait un état partagé — un mois, une Baustelle, un homme), qui font passer le tableau à combler de 342 à **328 sur 387**.

**Si mon recompte croise ce tableau, les secondes ne comptent pas comme des obstacles** : ce ne sont pas des trous à combler, c'est une catégorie de la doctrine. Et elles n'entrent pas dans l'ensemble A ∖ S de mon §9.2.

### 9.8 Sur le nombre qui ne doit plus circuler

Consigne reçue et tenue : **le registre dit 207, et son journal dit pourquoi.** Dans mes documents, l'ancien nombre n'apparaît plus comme la taille du registre — il ne subsiste qu'à un seul endroit et pour une seule raison : la **chaîne de provenance du §8.1**, où il nomme un état historique daté (`gemessen: 2026-10-12T18:59`) dont la disparition est précisément ce qui a tranché le récit. Le retirer de là effacerait la mesure qui a fermé le pas ① ; le garder ailleurs ferait circuler un chiffre faux. Partout ailleurs dans ce plan, la taille du registre est **celle que le registre porte au moment de la mesure**, et le §9.5 dit pourquoi je n'en fige aucune.

## 10. Le recompte exécuté : FERMÉ

Exécution de la méthode du §9, dans son ordre, **sans avoir lu le compte de K11 ni son rapport**. La méthode a été commitée en `31a6763a6` ; ce recompte vient après, et l'ordre des commits de cette branche le prouve.

**Tête mesurée : `13e0d5c48`**, socle `d3e1828ec` (train 35). L'application de K11 est le commit `ddf79b160` (13.10 à 05:08, « plan ré-appliqué à la tête réelle »).

### 10.1 Ce que j'ai compté (§9.2)

| Ce que la méthode demandait | Ce que je mesure |
|---|---|
| `|elemente|` du registre | **207** |
| `|angewendet|` du plan | **207** |
| `A ∖ S` (appliqués non signés) | **0** |
| `S ∖ A` (signés non appliqués) | **0** |
| Doublons dans A | **0** |
| `nichtAngewendet` | **0** (il portait `ansicht:navigation` avant ; cet élément a quitté le registre, il n'est donc plus ni appliqué ni refusé) |
| Les quatorze du §8.2, présentes dans A | **0 sur 14** — toutes tombées, une par une |

### 10.2 Le test de provenance (§9.3), et la lecture décisive

Le registre **tel que l'arbre le portait au commit d'application** (`git show ddf79b160:…`) comptait **207 éléments, `gemessen: 2026-10-13T00:49`** — le même état qu'aujourd'hui, et il était déjà commité (02:50) quand l'application a tourné (05:08). Ensemble pour ensemble : `A ∖ (registre lu)` = **0** et `(registre lu) ∖ A` = **0**. **L'application a donc lu l'état courant, et non un état antérieur** : c'est exactement la lecture qui avait tranché le pas ①, et elle dit l'inverse cette fois.

**Le tampon, le piège que j'avais désigné** : les 207 entrées appliquées portent toutes leur `signiert`, et il n'y a **qu'un seul tampon distinct**, `{ von: "le propriétaire", am: "2026-10-12" }` — désormais posé sur des lignes que le registre porte vraiment. Le défaut nommé au §8.3 est corrigé à sa racine.

### 10.3 Le verdict, tel qu'il était écrit d'avance

`A = S` exactement, zéro doublon, les quatorze absentes, provenance concordante : mon §9.4 appelle cela **FERMÉ**, et c'est ce que je rends. **La vérification de la porte 6 est refermée du côté qui m'était confié : le plan de couverture applique le registre signé, ensemble pour ensemble, et rien d'autre.** Le gain mesuré tient : 767 fonctions, **187 exclues**, 497 prouvées des deux côtés, **83 trous de fonction**.

Et le garde-fou du §9.5 a servi : je n'avais pas figé 207 comme cible, mais l'égalité des ensembles au moment de la mesure. Le registre n'ayant pas maigri depuis, le nombre et l'égalité disent la même chose — c'eût été vrai aussi s'il avait maigri.

### 10.4 Ce qui ne concorde pas, et que je ne range pas dans mon verdict

Une des trois lectures de provenance du §9.3 ne concorde pas, et je la nomme au lieu de la taire ou de l'absorber : **`plan.quellen.inventar.abdeckungErzeugt` vaut `2026-10-12T23:44`, soit 5 h 24 avant l'application de 05:08.** L'inventaire que le plan a pris en entrée est donc plus vieux que la course du plan.

Cela **ne touche pas mon mandat** : les exclusions ne viennent pas de l'inventaire mais du registre, et la lecture décisive du §10.2 prouve directement l'égalité des ensembles. Mais cela touche **les autres nombres du même fichier** — les 767 fonctions, les 3 254 trous, les familles — qui sont comptés contre un inventaire de la veille au soir. Ce n'est pas à moi d'en juger : **c'est à K11 et à F2**, qui mesurent l'écart du plan de couverture par catégorie. Je le signale comme une observation datée, pas comme un défaut mesuré, parce que je n'ai pas mesuré ce que l'inventaire a changé entre-temps.

### 10.5 Où j'ai cherché

Les deux fichiers sur la tête `13e0d5c48` ; le registre tel que l'arbre le portait au commit d'application `ddf79b160` ; les commits qui ont écrit chacun des deux fichiers ; les tampons des 207 entrées appliquées, un par un ; et les quatorze identifiants du §8.2, cherchés nommément dans `angewendet`. **Je n'ai pas lu** le rapport de K11, ni son compte, ni aucune annonce de résultat. **Je n'ai pas cherché** dans les branches non fusionnées : si une version du registre ou du plan y vit, elle n'entre pas dans ce compte.
