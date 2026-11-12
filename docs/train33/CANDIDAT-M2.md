# Train 33 — candidat M2 (M2.train33)

Branche : `m2/train33-candidat-2-1111`. Elle remplace l'ancien candidat `m2/train33-candidat-1111`, auquel on ne touche plus (verdict squash d'A).
Tête : voir le dernier commit de la branche (donnée dans le rendu à A.chef-train).
**La chaîne est à refaire par A.chef-train** : docs/AUTOPILOT, gate-sweep, JOUBAR, drehbuch, BEWEIS et le registre LIENS complet.

## Base
- Prod 32h `coord/train-ecrans-5` @9a67ffc849. Fondues ensuite :
  - la prod 32i @c15b37dde7 ;
  - la prod 32n @34e8932e3e (App.jsx:15324-15325 = lignes d'a/u-app1-h-1111, OUI d'A.chef-uniques …r32p) ;
  - la prod **32p @a6d314d568**, dont l'App.jsx est pris mot pour mot d'a/chef-uniques-fonte33-1111 @79ed572905 (…71jj).
- Contrôles tenus à chaque fusion :
  - src/legacy/App.jsx = 22520 lignes, src/styles.js = 21440, src/lib/roles.js = 1901 ;
  - `npx vite build` passe ;
  - les bancs du wagon sont verts ;
  - `node scripts/db-manifest.mjs vergleich` donne 0 écart.
- Lignes de signature : `git log --format=%B origin/coord/train-ecrans-5..HEAD | grep -cE "Co-Authored-By|Claude-Session"` = **0**.

## Wagons fondus (`merge --no-ff`, tête prise)
s-index-04-prod @e54b7b09e7 · zero-pr-verw-c-03 @d55de0799c · zero-pr-verw-c-04 @058d48dc79 · zero-p034-02-stueck @5abfb60815 · zero-p051-075-bancs @8db58afed6 · zero-p099-07-fg-plaetze @7df62d7318 · zero-p094-03-05-komma @0232be6114 · zero-p094-04-geloescht @49eefba965 · zero-p097-1-5-chat-geste @ce33d8d7e0 · zero-p005-esc @20f71ca394 · zero-eigen-lesen-el @d4e813a32a · zero-p076-100-preuves @332aa43212 · zero-p009-04 @33b98b9f03 · zero-p047-f4-info @28e0d3d21e · zero-p037-f3-kopf @012804ca8f · zero-libres @436d33e3e3 · zero-preuves-p026-050 @328277a0ef · zero-pr-ma-c-03 @96fa4c97ed · zero-pr-ma-c-04 @022f1e2c99 · zero-pr-tl-c-01 @9de82c5ad6 · zero-pr-tl-c-02 @302e8737a6 · zero-p010-3-telefon @56c8b7ff47 · zero-p009-fg-uk @f44a6ba53b · zero-p001-025-bancs @140f301cd1 · zero-eigen-viele @93c17e1d0a (428400) · zero-pr-dispo-c-07 @b8685d91a7 · zero-pr-dispo-f-05 @d1df522e21 · zero-p006-nachweise @d4dcc31249 · zero-pr-gf-c-12 @05bb107d12 · zero-pr-gf-l-01 @b8019ff795 · zero-pr-gf-l-02 @4e452a8c26 · zero-pr-lohn-f-01 @f7a07f8a07 · zero-pr-verw-l-03 @a7dd7fb613 · zero-p016-f5-ln-marke @7ca72a669c · zero-p023-f4-postfach-satz @b6c2856dab · zero-p019-personalakte @e82bc06a14 · zero-link-kopieren @42244db6bc · q-waechter-lot2 @bb7ea7c340 · l-f19-3 @69f5a166ee · s-flotte-33 @c52786e613 · zero-ein-fix-antraege @2068321b35 · zero-p004-02 @eb86ea2a41 · c-kraft-knopf @5c4d314d1e · c-material-fix @0d9396ef1e · t-dispoteam-postfach @5f97a53a1a · zero-p076-086 @7b8ed9138b · zero-pr-gf-c-12-v2 @bfc89fbe32 · zero-gf-c-12-recht @41516b9583 (428800, AUS) · zero-p059-1-loehne @e7c81ee263 (428900, AUS) · lot-g verdict @8c5e3f901e · q-waechter-3 @2d153d35d · l-refus-6 @8f57d3b1f5 (W4) + complément @7cdad0ff73 · W3 a/u-app1-w3-1111 @3da60b2d4c · fix-komm @b0b6b55f6e.

## Wagons fondus en squash (leur histoire portait des lignes de signature)
lot-g-offline-nummern @e4668b7f92 · rev-fahrgemeinschaft @432e0667d0 · l-p098 @f77f00f1d7 · rev-statistik @75a62f2988 · lot C, par la résolution d'A.u-app1 (a/u-app1-lotc-fusion-1111 @4317ff10e5) · zero-p082-2 @898b007ec3 · s-lohn-freigabe @d8f109400e (420900) · l-p083 @8a9a77bd6f · rev-dispoteam @ebd16172cc.

Pris par fichier, sans cherry-pick :
- A.mig a/mig-1111 @09196f173c : 424110 et la pose combinée `supabase/pose-33/` ;
- 307000 et son banc depuis @28c8e4967b ;
- 428000/430100 depuis @c5090fbb01 : déjà posées en prod, c'est une dette de registre.

## Résolutions notables
- **KommTeam.jsx** (t-dispoteam) :
  - le fokus devient une logique au rendu, avec le repli de 6 s de la prod ;
  - l'alias `postfachUngelesen` est ajouté dans postfachZahl.js.
- **KommTeam.jsx** (fix-komm) : import en union (msgsZielInChats + maGelesen) ; le reste s'est fusionné seul. Verts : dispoteam, notifications, chat, P057/P067/P097 (228 fichiers, 1779 tests).
- **files.js** (fonte 32p) : P002-5 (indexRechtRefus) et BA06-T2 (dateiIndexNachholen) gardés tous les deux.
- **MaFaden.jsx** (rev-dispoteam) : il y avait deux versions de PR-dispo-c-07. J'ai pris celle du wagon (envoi attendu, saisie gardée si refus). Elle est verte aux 5 bancs des deux côtés. La version de la prod rougit pr-dispo-c-07-ma-faden-kollision.
- **lot-g** :
  - backendFlag.js : union des imports ;
  - files.js : ligne de la prod ;
  - supabase.js et storage.js : les deux blocs gardés.
- **ProfilMaquette.jsx** : résolution d'A.u-app1, hunk par hunk.
- **KraftstoffBuchhaltung** : DatumFeld de la prod et title du bouton CSV du wagon.
- **c-material-fix** : l'import ZahlFeld en double est retiré.
- **auftragKatalog.js** (l-p083) : la ligne de code était identique des deux côtés ; j'ai gardé le commentaire P028-1.
- **manifest-abweichungen** : union à chaque fusion, sur les clés du wagon absentes de HEAD.

## Sortis
- zero-p006-f3-glocke-typ @83c29ff98e (`revert -m 1`) : c'est un banc seul, et il contredit le lot C.
- zero-pr-lohn-l-01 @895a9c97c1 (`revert -m 1` de d632627257) : rouge NEUF agenten-konf2-S06 (lohnMonatQuelle importe allEinsaetzeGemerkt, l'épingle exige allEinsaetze). Il revient quand A.chef-lib aura transposé l'épingle.
- u-prep1 @0b81622137 (revert du squash 40d80ee08b) : 3 bancs .rouge à dessein (7 tests), NON d'A.chef-train (…y55w). Il revient avec ses patchs App.jsx.
- Refusés par verdict :
  - a/u-app1-1111 : NON ;
  - lot_d 104000-104200 : dehors ;
  - 428600 : renvoyée au train 34.
- Montés sur l'ancien candidat, donc non repris : tl-c-04 v2 et pr-dispo-l-04 v2. Il faut les refaire sur le candidat-2.

## Migrations
- Prises :
  - 107000/107100 ;
  - 307000 ;
  - 420900 (AUS) ;
  - 422100/422300/422400 ;
  - 424100 et 424110 (pose33) ;
  - 428400 (OUI d'A.mig selon A.chef-train …e9ox) ;
  - 428500/428510, 428700 ;
  - 428800 et 428900 (AUS) ;
  - 430000 ;
  - 428000/430100 (registre).
- Jamais : 421910, 421920, 421940, 421960, 422000, 422200, 426100. Les migrations 109000, 030100, 420400 et 421500 sont déjà dans l'arbre de la prod, sans nouvelle pose.
- **303000 n'est pas prise** : la prod l'a retirée avec rev-rechte (662479e7c7). À trancher par A.mig et A.chef-train.

## Rouges
- Le banc entier par shards est dans la section suivante.
- Rouges connus ou de verdict, non neufs :
  - lauf4/liens ⑦ (registre en retard, même rouge sur la prod 32i, à relancer par la chaîne) ;
  - p002-5-ln-entfernen (A.chef-lib transpose) ;
  - p095-f3 .rouge ;
  - sceaux-morts ;
  - fix-tank/demo-welt-netz (rouge aussi sur la prod 32i).

## Banc
- **Shard 1/4** du banc entier, sur @a652a1d4b5 : 4 rouges. 3 préexistants (sceaux-morts, p095-f3 .rouge, demo-welt-netz) et 1 neuf (S06), qui a fait sortir lohn-l-01.
- Shards 2 à 4 : arrêtés pour fondre la 32n et la 32p. Le banc entier passe par les tranches d'A.chef-train.
- Bancs des modules touchés à la tête FIGÉE, plus src/lib, v10.loi, lauf4/liens et lot-g : 681 fichiers, 7294 verts, 2 rouges.
  - lauf4/liens ⑦ : préexistant, le même rouge est sur la prod.
  - lauf4/liens ⑧ : il vient du LIENS-PLAN refait avec `--plan` contre un registre en retard. C'est la chaîne d'A.chef-train qui le corrige, en relançant `liens.mjs` puis `--plan`.
- Bancs de la fonte 32p, selon le verdict d'A.chef-uniques (…e9aj) : p050-lupe en union (@8105a96eb7) ; lage-real = candidat ; p073, w3f, S08 et ext12 = 32p. Verts : preuves-1111, lage-real, p073, w3f, S08, ext12 et rollen-inventar-wache (119 fichiers, 388 tests).
