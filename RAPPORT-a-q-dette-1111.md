# RAPPORT — A.q-dette — a/q-dette-1111

Poste : « droit futur antraege.vorschuss_betrag_sehen / material.miete_geld (lot J) côté roles/lib, avec A.u-roles ».
Base : origin/claude/coord-trains-27-28-pamhni @2a8b95bc09 (candidate du train 30 ; origin/coord/train-ecrans-5 est encore @ac82d59cc9).
Lot J lu : origin/a/lot-j-geld-sicht-1111 @7dec30073c (la tête a bougé depuis 9287a29b8c : fusion du train @ac82d59cc9).

## Fait

1. INSTRUIT. Les deux droits ne sont plus « futurs » dans le lot J : il les sème (20261111109000), le client les lit par
   `rechtOderStandard` (material/miete.js:334 ; antraege/logic.js:403 via lib/geldSicht.js), toute réduction est derrière
   `geld_sicht.material` / `geld_sicht.vorschuss` (AUS, fiche docs/schalter/geld-sicht.md, décision 35).
   Ce qui MANQUE est le REGISTRE : aucun des deux droits n'a de ligne de catalogue, ni dans le code
   (`src/lib/rechteKatalog.js`, SONDERRECHTE) ni au serveur (`public.rechte_katalog`). L'écran « Rechte » ne peut donc pas
   les régler, alors que la fiche du lot dit de les y donner.
2. PRÉPARÉ (dossier PATCHS-ROLES/, lignes exactes avant/après, comptes de lignes inchangés) :
   - 00 — roles.js : AUCUNE ligne (1901 = 1901). Le registre n'est pas dans roles.js. Même constat que A.u-roles (dca57502d).
   - 01 — src/lib/rechteKatalog.js : l.160 (les deux lignes de registre) et l.176 (SERVER_GEPRUEFT). 263 lignes avant et après.
   - 02 — scripts/w4/rechte-saat.mjs : l.19 (NACH_W4). 104 lignes avant et après. Porteur : A.q-seed.
   - 03 — fautes J-D1 (ligne rechte_katalog absente de 109000 — bloquant pour 01), J-D2 (semence fixe du Vorschuss),
     J-D3 (ajout devenu mort dans w4-rechte-listen-gleich-katalog) : à M1.lot-j. Aucune migration de ma main.
   - patchs.json : les mêmes textes, pour appliquer sans faute de frappe.
3. BANC neuf : src/__tests__/rechte/dette-lot-j-geldsicht-registre.test.js (19 cas).

## Tranché (Wilfrid absent) — et pourquoi

- Rôles par défaut = qui voit le montant AUJOURD'HUI, ni plus ni moins (PROTOCOLE §7 « aucun droit d'accès retiré sans
  décision » ; et rien de donné que personne n'a décidé) :
  · material.miete_geld : master, chefin, lohn, material, einsatzleiter (= MIETE_GELD_ROLLEN, l'écran d'aujourd'hui) ;
  · antraege.vorschuss_betrag_sehen : master, chefin, lohn (le serveur ne livre le montant d'un autre qu'aux porteurs de
    lohn.betraege_lesen ; Wortlaut n°114/115 : le Lohn-Manager voit nom, date, montant ; n°96 : la visibilité de
    l'Antrag est plus large que la décision — elle reste : seul le MONTANT suit le droit). Einsatzleitung : jamais (G40).
- Groupes : « Material » et « Kommunikation » (celui des autres droits d'Anträge) — par analogie avec les lignes voisines.
- KOPPLUNG_NIE_LISTE (rechteModulKarte.js) : pas de changement — aucune vue ne lit ces droits, aucun menu ne peut les coupler.
- Pas de fiche d'interrupteur neuve : le registre ne réduit rien ; les réductions ont déjà leur fiche (lot J).
- ORDRE DE FUSION (corrige l'hypothèse « roles.js AVANT le lot J ») : les patchs 01 et 02 vont dans le MÊME train que le
  lot J (train 32), sur un arbre qui contient 109000 (avec J-D1) et 109100 — JAMAIS avant. Mesuré : 01 seul sur la candidate
  rougit w4-rechte-einheit et c15-e21-kennzeichnung. Le lot J seul (sans 01/02) reste vert comme aujourd'hui : il peut partir
  sans attendre ; les deux droits restent alors non réglables à l'écran jusqu'au patch.

## Défauts trouvés

| n° | où | quoi | à qui |
|---|---|---|---|
| J-D1 | supabase/migrations/20261111109000_geld_sicht_rechte.sql | pas de ligne `rechte_katalog` pour les deux droits | M1.lot-j |
| J-D2 | même fichier, semence du Vorschuss | liste fixe au lieu des porteurs vivants de lohn.betraege_lesen | M1.lot-j (au choix : semer depuis les porteurs, ou lecture de contrôle dans la fiche) |
| J-D3 | src/lib/__tests__/w4-rechte-listen-gleich-katalog.test.js:53 | deux entrées SERVER du lot, mortes après le patch 01 (fichier de src/lib) | M1.lot-j (rendre la ligne du train) |
| — | src/lib/geldSicht.js | fichier neuf du lot dans src/lib, sans propriétaire A | A.chef-lib (à attribuer après la fonte) |

Corrigés par moi : aucun (je n'écris dans aucun fichier de code partagé).

## Chiffres avant / après (mon banc, 19 cas)

| arbre | verts | rouges |
|---|---|---|
| ma branche = candidate @2a8b95bc09 | 11 | 8 (A, B-catalogue, D : EN ATTENTE des patchs) |
| lot J nu @7dec30073c | 10 | 9 |
| lot J + patchs 01 + 02 + J-D1 (essai à blanc, arbre jetable) | 19 | 0 |

## Migrations

Aucune de ma main. Signalée : J-D1 (compléter 20261111109000, non posée ; sinon migration neuve de la plage du lot).

## Bancs joués (codes nus) — `--maxWorkers=4 --reporter=json --outputFile=…`

Sur ma branche :
- src/__tests__/rechte + src/__tests__/w4/w4-rechte-einheit-pglite.test.js : code 1 — 25 fichiers, 228 verts, 9 rouges :
  · dette-lot-j-geldsicht-registre : 11/19 — 8 rouges EN ATTENTE des patchs 01, 02, J-D1 ;
  · rollen-inventar-wache : 12/13 — R6 connu (koordination/logic.js:1575), tenu par A.u-roles, non touché ;
  · w4-rechte-einheit-pglite : 14/14 ; tous les autres fichiers verts.
Essai à blanc (tête du lot J + patchs.json appliqué + J-D1), arbre jetable, rien de poussé :
- les 55 fichiers de banc qui lisent le catalogue, les rôles ou le lot (rechte/**, w4-rechte-einheit, lot-j-geld-sicht/**,
  w4-rechte-listen-gleich-katalog, RechteMatrix…) : code 1 — 554 verts, 1 rouge = R6 seul.
- mon banc : code 0 — 19/19.
- J-D3 (ligne du train rendue, avec le patch 01) : code 0 — 77/77.
- Lignes : roles.js 1901, rechteKatalog.js 263, rechte-saat.mjs 104 — inchangées par les patchs.

## POINT D'ARRÊT

Patchs prêts et envoyés (bus : A.u-roles, A.q-seed, M1.lot-j, A.chef-qualite, A.chef-lib). J'attends :
(1) M1.lot-j : J-D1 dans sa branche ; (2) le porteur de rechteKatalog.js : patch 01 ; (3) A.q-seed : patch 02 —
tous trois sur un arbre qui contient le lot J. Dès qu'une branche les porte : je rejoue mon banc dessus (attendu 19/19)
et j'envoie le dernier RENDU. Mon banc ne se fond PAS avant eux (8 rouges en attente).

## SAUVEGARDE ET RELÈVE (11.11, ~08:35Z, sur ordre de A.chef-qualite)

- Rien en cours : arbre propre, tout était poussé à a5b727f7ce ; ce commit n'ajoute que ce paragraphe.
- Bus : boîte A.q-dette vide ; aucune faute reçue non traitée. Mes 5 RENDU sont sur le bus (A.u-roles k9yq, A.chef-lib y4wp,
  A.q-seed 2xrw, M1.lot-j csad, A.chef-qualite spbk) ; aucun n'a encore de réponse dans ma boîte.
- Têtes relevées : a/lot-j-geld-sicht-1111 @7dec30073c (inchangée, J-D1 pas encore là) ; a/u-roles-1111 @dca57502d ;
  a/q-seed-1111 @b284c9cd02 ; a/u-roles-2-1111 @63286234f1 (branche neuve, à lire par la relève : porte-t-elle le patch 01 ?).
- Règle reçue du chef : commits neufs SANS ligne Co-Authored-By ni nom de modèle (a5b727f7ce, déjà poussé, n'est pas réécrit).

### POINT D'ARRÊT (pour la session qui reprend)
1. Lire la boîte (bus lire --moi A.q-dette) et les têtes ci-dessus.
2. Dès qu'une branche porte lot J + J-D1 (ligne rechte_katalog en migration) + patch 01 (rechteKatalog.js l.160/176) +
   patch 02 (rechte-saat.mjs l.19) : y jouer src/__tests__/rechte/dette-lot-j-geldsicht-registre.test.js (attendu 19/19),
   puis src/__tests__/rechte et w4/w4-rechte-einheit-pglite (attendu : R6 seul rouge tant que rev-koordination n'est pas fondu).
3. Dernier RENDU « fini » à A.chef-qualite. Mon banc ne se fond pas avant les patchs (8 rouges en attente sur la candidate).
4. À chaque INFO « TRAIN n en prod » : git merge de la nouvelle tête (jamais rebase).
