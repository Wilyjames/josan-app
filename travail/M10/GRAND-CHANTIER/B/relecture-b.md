# Relecture indépendante de l'intégration B — M40-RC · 05.12.2026 (D36, D37, D45, D49, D55)

Relecteur : M40-RC (second compte). Je n'ai écrit ni B1 à B5, ni leur intégration, ni la fusion PB. Lecture et bancs seulement : aucun code applicatif écrit, aucun commit sur la branche relue.

Têtes relues :
- `m10/b-integration-1204` d9ef07a917, puis la tête finale BI **eaf89b5d72** (D37), puis la fusion de prod de PB **3d124abdef** (prod b00df8f9fd), puis la **tête finale PB 4a2d53c4ff** (prod 36f731e830).
- Base de comparaison : prod **24e94a47d2**, puis **b00df8f9fd**, puis **36f731e830** pour le delta PB (§5).
- Delta B contre la prod : 117 fichiers, +5 070 / −1 062. Ce sont les mêmes chiffres contre 24e94a47d2 et contre b00df8f9fd. Tête finale contre 36f731e830 : 120 fichiers, +5 140 / −1 067 (la 118 et son banc).

## 0. Méthode (comme relecture-2 §0)
- Une worktree par tête et une pour la prod nue (`node_modules` du dépôt en lien), toutes retirées à la fin.
- **Fusions** : pour chaque merge, je recalcule l'arbre automatique avec `git merge-tree --write-tree` sur ses deux parents, puis je le compare à l'arbre commité. Je liste aussi les auteurs des commits de chaque lot hors prod.
- **Registres LAUF 4** : je relance `liens.mjs`, `liens.mjs --plan` et `kontrollen.mjs` sur la tête. Le seul diff attendu est `erzeugtAm`.
- **Contenu du registre** : je compare le registre JSON prod → tête lien par lien, sans tenir compte des numéros de ligne.
- **Renvois `quelle` (D28)** : pour chaque renvoi changé, je compare le contenu de la ligne citée sur la prod (avant) et sur la tête (après).
- **Clés AUS** : je relis le code de chaque branche de clé ; les bancs de B, eux, prouvent l'AUS par le comportement.
- **Rouges** : chaque rouge est rejoué sur la prod nue.
- **eslint** : je compare tout `src`, prod contre tête, erreur par erreur (fichier, règle, message).
- **Captures** : `travail/M10/captures-visuel-1204/{B1,B2,B3,B4}`, regardées à l'œil, et leurs `messung.json`.
- **Bancs** : `--maxWorkers=1`, sous `flock /tmp/banc.lock`, en UTC et à Berlin.

## 1. Verdict

| | verdict | raison |
|---|---|---|
| **Code** | **GO** (tête finale 4a2d53c4ff) | Les deux rouges causés sont levés dans le delta PB (§5). **R1** `design.klassen-existieren` : levé par la 118 (c35e2de8e7), le banc lit une source de plus, aucune assertion affaiblie. **R2** `v10.loi` ③c : levé par D49 (4a2d53c4ff), sortie pure du générateur. Sur eaf89b5d72, ces deux rouges donnaient NON. Tous les autres rouges sont hérités de la prod, d'environnement ou de charge (§4). |
| **Porte visuelle** | **GO avec remarques** | B1, B2 et B4 : 0 défilement horizontal, ≤ 2 graisses sur les éléments neufs, captures en clair et en sombre. L'écart BV1 « feuille posée à l'import » est **levé** par la 118 : la feuille est posée au premier montage du board. Les icônes D3 sans clé restent ; elles sont remontées à M3 (décision 112) et ne sont pas comptées comme NON. |

**Portée** : ce verdict vaut pour **4a2d53c4ff sur la prod 36f731e830**. La prod est depuis passée à 92fc1205c6 (ETAT, 06:38Z). Une fusion de cette prod dans B demandera une relecture de son seul delta : fusion, registres régénérés et bancs touchés.

**Pour M3** (rien de cela ne vient de B) :
- **`t36/e2-stammdaten-gleiches-dom`** est rouge, **hérité de la prod 36f731e830** (b00df8f9fd ou train 18). Les 4 cas master ont un HTML de +15 caractères, à l'identique sur la prod 36f731e830 seule, et vert sur 24e94a47d2. Il faut le lever côté prod.
- **Builds** : cette session expose les 4 `VITE_SUPABASE_*` réelles. Une build qui ne fixe que `VITE_SUPABASE_URL` embarque les vraies adresses dans `dist/` (local seulement). D'où la règle D70 : les 4 variables factices, et un grep de `dist/`.
- R3 et R4 ci-dessous : changement de droits et corrections nues, sans clé, à connaître à la pose.

## 2. Les 7 points de M40

**1. Fusions — conforme.**
- Les 8 merges (679e160e6e, 35a9e359ea, 28c4106dd4, 3b0c64f049, e33143b759, a0b6405561, 98734f3f34, bf3083085c) donnent chacun **exactement** l'arbre automatique.
- Seule exception, `docs/schalter/ETAT-CIBLE.md` dans 98734f3f34 (B4), le seul conflit. Il est résolu par union : chaque côté reçoit les 2 lignes de l'autre, aucune ligne n'est retirée.
- Les têtes relues sont celles d'origin : B1 e10ca498d1, B2 ac390b15b9, B3 084e306211, B4 d9ca3c15cc, B5 de51775d0f.
- Hors prod, les commits des lots sont signés M10-B1 (7), M40-BV1 (2), M10-B2 (11), M40-BV1 (1), M10-B3 (16), M10-B4 (9), M40-BV2 (1) et M10-B5 (3), et rien d'autre.
- BI ajoute 5 commits (eslint du banc B3, registre, table de jeu, renvois kontrollen, fichiers de jour), puis eaf89b5d72 (garde). Aucun ne porte de ligne d'attribution.
- **Fusion PB 3d124abdef** (prod b00df8f9fd = 24e94a47d2 + M12 lnb-projekte + M3) :
  - les seuls conflits sont `LIENS-LAUF-4.json` et `LIENS-PLAN.json`, résolus par régénération (relancée par moi : seul `erzeugtAm` change) ;
  - `src/lib/roles.js` est à l'octet celui de b00df8f9fd ;
  - `kontrollen.mjs` relancé : aucun diff.

**2. Registre liens (D28) — conforme.**
- Relancé sur d9ef07a917 : seul `erzeugtAm` diffère, donc il est généré sans retouche. Même chose pour `--plan`.
- Prod → tête : **7 liens neufs**, **0 retiré**, **1 changé** hors numéros de ligne :
  - `projekteRepository.loeschen>{kv:state:notifv2, lokal:josan.glocke.rueckzug, lokal:josan.glocke.warteschlange, lokal:v2:boot_auto_neu_laden, lokal:v2:schalter_gemerkt}` (B3 1417641ae8) ;
  - `verwaltungRepository.dokumentPruefen>{lokal:v2:boot_auto_neu_laden, lokal:v2:schalter_gemerkt}` (B4 e1c62be8d3) ;
  - **écart A** : `projekteRepository.loeschen>tabelle:notifications` s'écrit désormais par `glocke_zurueckziehen` (`notifications/repository.js`), et non plus par `verlauf_anhaengen`.
- Ces 8 entrées sont exactement celles annoncées. Les 13 autres liens qui changent ne bougent que par leurs numéros de ligne, et les sections dérivées (summe, matrice, portes, tables) suivent.

**3. kontrollen ⑦ — l'exception bornée tient.**
- `kontrollen.mjs` (afb4bbd768) : 12 lignes changées, même longueur de fichier. Chaque ligne ne diffère que par des numéros `fichier:ligne`. Le reste du script et la table FAKTEN sont identiques.
- **54 renvois** changés, vers `projekte/repository.js` : pour **chacun**, la ligne citée sur la prod (avant) et la ligne citée sur la tête (après) ont un **contenu identique à l'octet** (54/54).
- Fichiers de jour (d9ef07a917, 5 fichiers) : seules des lignes `quelle` changent. 24 paires uniques, dont 7 vers `UrlaubAenderungen.jsx` : **24/24 identiques à l'octet**.
- Aucune attente, aucun texte FAKTEN ne change. Relancé sur la tête : aucun diff.

**4. Clés AUS — conformes, avec une réserve de forme.**
- `einsatzsteuerung:avis_eine_pro_woche_1204` :
  - `alteAviseZurueckziehen` rend `{ids:[]}` sous AUS, avant toute lecture ;
  - l'appel `void …catch()` est le seul ajout de `planSenden.js` ;
  - D1 (allumer seulement avec `glocke:panel_v2`) est une règle d'allumage, écrite dans integration-b.md, pas une garde de code.
- `planung:fond_lesen_ohne_cas_1204` : sous AUS, `tabellenLesen` et `wochenLesen` passent par la même fonction qu'en prod.
  - **Réserve** : `planBasisUebernehmen` reçoit `if (week === undefined) return;` sans clé. C'est une correction nue (une lecture tombée ne marque plus de base vide).
- `verwaltung:nicht_planbar_rueckzug_1204` : la branche ajoutée n'agit que sous `nichtPlanbarRueckzugAn()`.
- `rechte:rt_wieder_lesen_1204` : la relecture n'a lieu que sous la clé. Le callback de statut (`rtStatus`, registre et console) et `kanalAbsichtlichSchliessen` arrivent sans clé : c'est la correction nue n°14a (« le refus se dit »), et aucune lecture ni aucun droit ne change.
- **Forme** : les bancs B prouvent l'AUS par le comportement (« AUS : rien n'est lu, rien n'est retiré »), et non par une empreinte md5 contre la prod nue. Ma relecture du code ne trouve aucun écart sous AUS en dehors des corrections nues ci-dessus.

**5. Rouges et paie — voir §4.**
- `lohn-konto-profile`, joué seul, en UTC et à Berlin : **vert sur la prod nue, rouge sur d9ef07a917** (`doc.getElementById is not a function`, boardStil.js:39), **vert sur eaf89b5d72**.
- La garde D37 ajoute seulement `typeof doc.getElementById !== "function"` (1 ligne).
- **Aucun calcul de paie touché** :
  - aucun fichier `lohn/*` n'est modifié ;
  - le changement de `dates.js#zuDatum` (B2, horodatage complet → son instant) n'atteint pas la paie. `monthKey` (la seule fonction de dates que lisent les modules lohn) n'appelle `zuDatum` que pour un jour seul `AAAA-MM-JJ`, et ce chemin ne change pas. `tagStart` et `tagEnde` ne sont pas utilisés par les modules lohn ;
  - `geld.js#margeRechnungAnwenden` (marge, sous `wirtschaft:marge_rechnung`) : seul le jour de la créance est lu en jour local.
- `hotfix-1113` : rejoué seul par BI (104/104). Dans ma suite complète, voir §4.

**6. Porte visuelle — GO avec remarques.**
- **B1** (BV1) : board « bitte bestätigen » en 400/600 à 390 et 400/600/700 à 1280. Les emoji ⏰ 📤 ⏳ 💬 deviennent des icônes LinienIcon (`glocke`, `send`, `clock`, `chat`, toutes définies). Pas de défilement. Le panneau des cloches (inchangé par B1, existant sous `glocke:panel_v2`) garde ses ⏰.
- **B2** (BV1) : seule la marque « im Auftrag » est un élément neuf (jour de Berlin) ; elle est propre en clair et en sombre. Les autres captures sont des écrans de prod qui montrent des corrections de données ; leurs emoji 🏗 🗓 existaient déjà.
- **B4** (BV2) : Plansperre je Funktion, Dokumente et Urlaub-Änderung en **400/600**, 0 défilement, clair et sombre. Sur `plansperre-390-hell`, un toast « Noch nicht gesendet… » couvre une carte : c'est un artefact de la scène hors réseau, pas un défaut.
- **B3** a aussi ses captures (zahlung, nachweis, antrag, parameter, checkliste). Ce sont des écrans de prod en 400/600/800 (checkliste 400/600/700/800), déjà ainsi avant B3. B3 n'y change que des contenus.
- **B5** : aucun écran.
- **Écart BV1, confirmé** (décision 112, non compté) :
  - `boardStil.js:43` appelle `boardStilEinsetzen()` à l'import du module : la feuille `ub-board-format-1204` est posée sans clé ;
  - les icônes D3 de `UnbestaetigtBoard.jsx` remplacent les emoji sans clé.
  - Conséquence de cet écart : **R1** ci-dessous. La pose à l'import est levée par la 118 (§5).

**7. Build, eslint, intouchables, lookbehind, manifeste, migrations — conformes.**
- Build (adresses factices) : sortie 0, **140 assets**.
- eslint sur tout `src` : **404 erreurs sur la prod nue, 404 sur la tête, ensembles identiques** (fichier, règle, message) : aucune erreur neuve. `UrlaubAenderungen.jsx:20` (react-refresh) existe déjà en prod. Sur les 100 fichiers JS/JSX du delta : la même seule erreur, héritée.
- Aucun intouchable (App.jsx, styles.js, roles.js, AuthGate.jsx, CSS communes, Istzeit). 0 lookbehind ajouté.
- **0 fichier sous `supabase/`** contre la prod (24e94a47d2 comme b00df8f9fd) : aucune migration, donc pas de `db-manifest vergleich`.
- 1 banc existant modifié : `beiseite/rollenlisten-auf-rechte` ⑤ (B3 99302f3c99), voir R3.

## 3. Remarques

**R1 — `design.klassen-existieren` rouge, causé par B1 (D45 : confirmé ; LEVÉ par la 118, §5).**
- Rouge sur eaf89b5d72 et sur 3d124abdef : « aucun écran n'utilise une classe qui n'a jamais été définie » → `UnbestaetigtBoard.jsx: .ub-ic`, `.ub-nw`.
- **Vert sur la prod nue** (6/6). Ma suite complète UTC sur d9ef07a917 le voit aussi.
- Les deux classes ne sont définies que dans la feuille injectée de `boardStil.js` (`BOARD_CSS`), que le banc ne lit pas. Elles viennent de **B1 e10ca498d1** (M40-BV1, « emoji du board → icônes »), selon `git log -S'ub-ic'`.
- Absent de la classification de BI.
- À M10 et M3 : déclarer ces classes là où le banc les cherche, ou faire lire la feuille par le banc (assertion intacte).

**R2 — `v10.loi` ③c rouge, causé par l'intégration (LEVÉ par D49, §5).**
- « Le document calcule a DERIVE de sa source » : `WORTLAUT-ABDECKUNG`, Wortlaut **61** (LN, Vorschlag / Zeitraum) passe de 3 à 5 bancs, et **531** (la cloche bouge, synchronisation) de 14 à 15.
- Ce sont les bancs de B2 (LN haken, `b2-ln-haken-*`) et de B5 (broadcast) qui citent ces Wortlaut.
- **Vert sur la prod nue** (8/8), rouge sur eaf89b5d72 (UTC). Absent de la classification de BI.
- Remède attendu : régénérer le document par son générateur, sans retouche, comme D28. C'est à décider par M10.

**R3 — un banc existant modifié, sur un changement de droits sans clé.**
- B3 99302f3c99 : `befehle.metier.js` juge maintenant `darfSchreiben("nachtrag_entscheiden")` (ligne « Nachträge entscheiden » de la matrice), et non plus `rechtOderStandard("nachtrag.entscheiden", …)`. La décision vient de la propriétaire (« tranche selon ton Vorschlag »).
- L'épingle ⑤ de `beiseite/rollenlisten-auf-rechte` est datée et nachgezogen : même nombre d'occurrences (2), nouveau motif, rien n'est retiré.
- Il n'y a pas de clé, conformément au mandat B (« corrections nues, comme des hotfix »). M3 doit en être informé : sur un compte dont la ligne de matrice diffère de l'ancienne permission RLS, la commande change de verdict.

**R4 — corrections nues dans des fichiers partagés.**
- `dates.js#zuDatum` (B2 #5) : un horodatage complet garde son instant. Ce fichier est lu partout : `tagStart` et `tagEnde` changent pour toute chaîne `AAAA-MM-JJTHH:MM`. La paie n'est pas touchée (point 5), mais c'est global.
- `planung.js#planBasisUebernehmen` (R4 du point 4).
- `rechte.js` (statut du canal).
- Toutes ont leur banc rouge avant et vert après. Elles sont dans le mandat B, sans clé. À noter pour M3 à la pose.

**R5 — rouges d'environnement, identiques sur la prod nue.**
- `parcours-015/garde-p015`, `tl-antraege-schirm`, `tl-abwesenheiten-schirm` : ces bancs exigent le lanceur p015.
- `rappels-1114/p72-d1-20`, `lauf4/banc-*` : ils exigent TZ=Berlin.
- Rejoués sur la prod nue : mêmes rouges, mêmes messages. Hérités.

## 4. Bancs
Tous les bancs sont lancés avec `--maxWorkers=1`, et les lourds sous `flock /tmp/banc.lock`.

**Suite complète en UTC sur 3d124abdef**, en 4 shards (`--shard=n/4`, 10 013 fichiers, environ 56 à 82 min chacun). Les deux rouges causés étaient encore là à ce commit ; le delta PB qui les lève est rejoué à part, sur la tête finale (plus bas).

| Shard | Fichiers | Rouges | Classement |
|---|---|---|---|
| 1/4 | 3 failed, 2490 passed, 11 skipped (2504) | `tl-antraege-schirm`, `tl-abwesenheiten-schirm` (lanceur p015), `lauf4/banc-doublon` (TZ=Berlin exigé) | environnement, identiques sur la prod nue (R5) |
| 2/4 | 2 failed, 2497 passed, 4 skipped (2503) | `design.klassen-existieren` ; `parcours-015/garde-p015` | **R1**, levé par la 118 ; environnement |
| 3/4 | 5 failed, 2491 passed, 7 skipped (2503) | `v10.loi` ③c ; `lauf4/banc-spielen` ; `profils-1111/verw-c-sondes.rouge` (exige un dist construit avant vitest, `SONDES_DIST`) ; `c13-rolle-folgt-profilwechsel-pglite` (hook > 20 s) ; `dokumente-seit-pglite` (rapport de temps) | **R2**, levé par D49 ; environnement ; environnement, même rouge sur la prod nue ; charge (mon lot ciblé tournait en même temps, vert seul ensuite) ; charge (voir plus bas) |
| 4/4 | 4 failed, 2492 passed, 7 skipped (2503) | `lauf4/banc-befunde`, `lauf4/banc-last`, `rappels-1114/p72-d1-20` (TZ=Berlin exigé) ; **`t36/e2-stammdaten-gleiches-dom`** (4 cas, HTML +15 caractères) | environnement ; **hérité de la prod 36f731e830** : le même rouge, aux mêmes longueurs (422809≠422794, 404278≠404263, 422909≠422894, 423128≠423113), sur la prod 36f731e830 seule. Vert sur 24e94a47d2. Il entre par la prod (b00df8f9fd / train 18), pas par B. À signaler à M3. |

**Tête finale 4a2d53c4ff, en UTC et à Berlin.**

| Banc | UTC | Berlin |
|---|---|---|
| Lot ciblé : `design.klassen-existieren`, banc 118, `v10.loi`, `lohn-konto-profile`, tout `src/modules/bestaetigung` | 57/57 fichiers (496 tests) au 2e passage (*) | 57/57 (496) |
| `design.klassen-existieren` seul | vert ×2 | vert |
| Banc neuf `b1-board-stil-erst-beim-montage-118` | 5/5 | 5/5 |
| Le même banc posé sur 3d124abdef (code d'avant la 118), retiré ensuite | **rouge 5/5** | **rouge 5/5** |
| Bancs touchés par le delta PB (train 18 : k4-plus-inventar, w5-ein-wort, ln-format-browser, dokument-ansicht-ln, projekt-detail-lnversand, projekt-format-graisses, of2-ln-mail-42501) + 118 + design + `dokumente-seit-pglite` | 10/10 au 2e et au 3e passage (**) | 9/10 au 1er passage (**) |
| `c13-rolle-folgt-profilwechsel-pglite` + `dokumente-seit-pglite`, seuls | 2/2 | 2/2 ×2 (prod nue : 2/2 ×2) |
| `verw-c-sondes.rouge` seul | rouge (`SONDES_DIST`), le même sur la prod nue | — |
| `t36/e2-stammdaten-gleiches-dom` seul | rouge 4 cas, à l'identique sur la prod 36f731e830 | — |
| Registres LAUF 4 relancés (`liens.mjs`, `--plan`, `kontrollen.mjs`) | seul `erzeugtAm` diffère | — |
| `wortlaut-abdeckung.mjs` relancé | seul l'horodatage diffère | — |
| Build (adresses factices) | sortie 0, **140 assets** | — |
| eslint, sur les 4 fichiers de la 118 | 0 erreur | — |

(*) **Incident de mesure** : au 1er passage UTC, `design.klassen-existieren` a rougi une fois. Ma régénération LIENS tournait alors dans la même worktree et le shard 3 occupait la machine. Je n'ai pas gardé le détail de l'erreur. Depuis, le banc est vert 3 fois sur 3 en UTC (seul ×2, en lot ×1) et vert à Berlin.

(**) **`dokumente-seit-pglite`**, test « kostet einen Bruchteil » (`tStill * 2 < tVoll`, un rapport de temps). Il a rougi dans le shard 3, puis au 1er passage du lot delta, en UTC comme à Berlin. Ensuite :
- seul : vert 3 fois (1 en UTC, 2 à Berlin) ;
- en lot : vert 2 fois (UTC, avec et sans le banc 118) ;
- sur la prod 36f731e830 : vert en lot ;
- sur la prod nue : vert seul ×2.

Rien dans B ne touche aux documents ni à ce RPC. Je le classe comme un banc de chronométrage sensible à la charge, comme l'annonce PB. Aucune borne n'a été relevée.

**hotfix-1113 et v10.oeil, sur la tête finale, après une build propre (4 variables factices) :**
- `src/__tests__/hotfix-1113` + `ln/__tests__/hotfix-1113*` + `v10.oeil*` en lot : 11/12 fichiers verts, en UTC comme à Berlin (2 passages en UTC). **`v10.oeil` est vert.**
- Le seul rouge est `hotfix-1113-register-v5-browser`. Dans le lot, sa build `--neu-bauen` vers le dossier partagé `/tmp/rech-v5-dist` échoue sur la garde `faul-hors-ligne-ma-vorrat` (« marqueur `/*__MA_VORRAT__*/` absent de sw.js »). C'est une course sur un dossier `/tmp` commun avec les autres bancs du lot qui construisent.
- **Seul, il est vert** sur la tête finale et sur la prod 36f731e830. Je le classe comme banc d'environnement (dossier partagé) : ni B ni le delta PB ne touchent `sw.js` ni le plugin.

## 5. Delta PB, eaf89b5d72 → 4a2d53c4ff (D49, D55)

Le delta compte quatre commits, tous signés `M40-PB <m40@bus>`, sans ligne d'attribution.

**3d124abdef — fusion de la prod b00df8f9fd.** Relu au point 1 :
- seuls les registres LIENS sont en conflit, et ils sont régénérés ;
- `roles.js` est celui de la prod.

**85f84c2837 — fusion du train 18 (prod 36f731e830, qui contient b00df8f9fd).**
- L'arbre automatique de `git merge-tree` diffère de l'arbre commité **seulement** par `LIENS-LAUF-4.json` et `LIENS-PLAN.json`, c'est-à-dire le conflit annoncé.
- Je les ai relancés sur la tête finale (`liens.mjs`, `--plan`, `kontrollen.mjs`) : **seul `erzeugtAm` diffère**.
- `src/styles.js`, `src/lib/roles.js` et `src/legacy/App.jsx` sont, à l'octet, ceux de 36f731e830.
- Aucun fichier sous `supabase/` ne diffère de 36f731e830.
- Les seuls auteurs de 36f731e830..4a2d53c4ff sont M10-B1 à B5, M40-BI, M40-BV1, M40-BV2 et M40-PB.

**c35e2de8e7 — décision 118 (lève R1 et l'écart BV1 « pose à l'import »).** C'est conforme, et rien n'est affaibli.
- (a) `design.klassen-existieren` : la seule ligne qui change est la ligne `STYLE`, qui reçoit `BOARD_CSS +` en tête, avec un import et un commentaire.
  - L'assertion, la liste des écrans et les autres sources sont intactes.
  - C'est une source de plus, comme `PW_STIL` : une classe que `BOARD_CSS` ne définit pas reste rouge.
- (b) `boardStil.js` : l'appel `boardStilEinsetzen();` en fin de module est retiré, et la garde D37 reste.
  - `UnbestaetigtBoard.jsx` importe `{ boardStilEinsetzen }` (même ligne 15) et l'appelle dans `useLayoutEffect(…, [])` en fin de ligne 74. Aucun numéro de ligne ne bouge, et les bancs qui citent des lignes restent verts.
  - Aucun autre fichier de `src` n'importe `boardStil.js`. Importer le module ou le board sans l'afficher ne pose donc plus rien dans `<head>`. Les autres écrans sont identiques à hier, `<head>` compris.
  - La feuille est posée avant la peinture (`useLayoutEffect`), une seule fois (garde par id). Sous React 19, le rendu serveur des bancs n'exécute pas cet effet : rien n'y est posé, comme avant. Le rendu du board ne change pas, puisque c'est la même feuille avant la première peinture. Je n'ai pas refait de capture.
- Banc neuf `b1-board-stil-erst-beim-montage-118`, 5 cas : ① import du module, ② import du board, ③ plus d'appel au chargement, ④ un seul appel au montage, ⑤ pose unique, rien sans document.
  - Je l'ai posé sur le code d'avant la 118 (3d124abdef, puis retiré) : **rouge 5/5** en UTC comme à Berlin.
  - Sur la tête : **vert 5/5** en UTC comme à Berlin. La preuve tient.
- eslint : 0 erreur sur les 4 fichiers. Build : **140 assets**.

**4a2d53c4ff — D49, WORTLAUT-ABDECKUNG (lève R2).** C'est une sortie pure du générateur.
- Le diff ne porte que sur 3 lignes : l'horodatage, la ligne **61** (3 → 5) et la ligne **531** (14 → 15).
- J'ai relancé `node scripts/v10/loi/wortlaut-abdeckung.mjs` sur la tête finale : **seul l'horodatage diffère**, donc aucune retouche à la main.
- Le banc `v10.loi` n'est pas touché, et il est vert en UTC comme à Berlin.

**Adresses réelles (demande de M40).**
- **Aucune adresse réelle n'entre par B.** Aucun fichier changé par B contre la prod (36f731e830) ne contient de référence de projet Supabase réelle, et le patch 24e94a47d2..4a2d53c4ff n'en ajoute aucune.
- Les références réelles présentes dans le dépôt sont dans de vieux documents (`docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/…`, octobre) et dans des bancs qui les **refusent** (`ext-domaenen`, `ext28`). Ce sont les mêmes fichiers sur la prod et sur la tête (514 et 514), donc c'est hérité.
- `dist/` n'est pas suivi par git (0 fichier).
- **Observation** : cette session expose `VITE_SUPABASE_{URL,KEY}_{STAGING,PRODUKTION}` dans son environnement. Une build lancée avec la seule `VITE_SUPABASE_URL` factice **reprend donc les adresses réelles** : je l'ai vu dans mon propre `dist/` local, jamais commité. C'est la cause du rouge `v10.oeil` signalé par PB.
  - Une build propre doit fixer les **quatre** variables à des adresses factices. J'ai reconstruit ainsi : sortie 0, 140 assets, **0** référence réelle dans `dist/`.
  - Mes chiffres « 140 assets » du point 7 tiennent. Les builds d'avant cette observation ont pu embarquer les adresses réelles, mais seulement en local.
