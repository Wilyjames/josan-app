# AUDIT FAUX-VERT A61 — tous les bancs Chromium de src/** et scripts/** (compte 2, I146b, 19.12.2026)

Tête auditée : `reprise/pose-1218-n-essai` @ `9cceb27ef3`. C'est la tête la plus récente au départ (05:52Z) ; elle a
remplacé `813997e1de`. Branche : `reprise/c2-seul-faux-vert-a61-1219`, auteur COMPTE2.

## Le défaut cherché

Depuis A61, `faul` et `h` sont déposés dans `kern/appTor.js` par `components/FaulerBildschirm.jsx` ; `hatRecht` l'est par
`lib/rechte.js` et `meineProfile` par `lib/fixProfileSicht1216.js`. Ces quatre valeurs sont lues par :
- `kern/appFaul.js`, utilisé par tafelHost, nachweisHost, stadtHost, pilotHost, stammHost, fristenHost et ergebnisHost ;
- `entscheidung/EntscheidungAnlegen.jsx` et `ausfuehrung/V2Ausfuehrung.jsx` ;
- `pilot/V2Pilot.jsx`.

Quand une scène ne charge pas le module qui dépose, la porte est vide : l'écran rend `null`, et un banc qui ne vérifie pas
ce qui est monté reste VERT À TORT.

## Méthode

1. **Inventaire.** On retient d'abord tout fichier de `src/**` et `scripts/**` qui nomme `_chromium.js`, `chromiumOeffnen`
   ou `playwright` : 603 fichiers, dont 458 bancs. On ajoute ensuite les bancs qui passent par une AIDE (par exemple
   `_c2-maquette-gemeinsam.js` ou `_buehne.js`), suivie à travers les aides de banc : 65 bancs de plus. Total : **523 bancs**.
   - 4 bancs ont « lohn » dans leur nom : ils ne sont **pas ouverts** (règle paie) et ne sont listés qu'en fin de tableau.
   - Les 145 fichiers non-bancs (scripts de captures, aides) pilotent l'app servie ou sont des aides ; ils n'ont pas
     d'assertion, donc pas de faux vert possible. Ils ne sont pas dans le tableau.
2. **Fermeture d'imports statique.** Elle part du banc, suit les imports statiques et dynamiques et les scènes « src/… »
   des chaînes, ainsi que les pages .html servies et leurs scripts. On regarde si elle atteint un consommateur de la porte
   et si elle contient les modules qui déposent. Les fichiers de paie ne sont jamais lus : ce sont des feuilles. Résultat :
   **393 bancs sont hors A61**, car aucun consommateur n'est atteignable.
3. **Sonde runtime.** On la passe sur **112 bancs** :
   - les 104 que la fermeture relie à un consommateur ;
   - les 15 bancs de l'annexe D du BILAN qui sont hors fermeture ;
   - les bancs c2.

   Elle tourne dans une copie jetable de la tête dont `kern/appTor.js` est instrumenté (rien n'est poussé). Chaque page
   Chromium est écoutée par un préchargement Node, ce qui couvre aussi les bancs « serveur vite ». On relève la première
   lecture VIDE de faul, h, hatRecht et meineProfile, et les dépôts. Chaque banc est lancé seul, en UTC,
   avec `--maxWorkers=1`. **Une lecture vide = faux vert possible.**
4. **Bancs c2.** On équipe ceux qui lisent la porte de la porte explicite et des deux assertions. Ils sont rejoués en
   UTC et en Berlin, avec une contre-épreuve sans FaulerBildschirm.

## Résultat

- **Aucun FAUX VERT A61 sur `9cceb27ef3`.** Aucun des 112 bancs sondés n'a lu une porte vide. Les faux verts vus par les
  fenêtres précédentes sont déjà réparés sur la tête : les scènes chargent FaulerBildschirm, rechte et fixProfileSicht1216,
  sous la forme `import * as` ou en remplissant la porte explicitement. Il s'agit de Tafel, Stammqualität, Pilot,
  Nachweis et zwilling-suite (49fa1c7e93).
- **Un ROUGE caché**, c2 : `c2-recette-an-1219-chromium` tombait au chargement (0 test). La fiche
  `ma-sicht-nur-ich-1219.md` (I156) a un préfixe « ma- » inconnu de ses deux contrôles. Il est corrigé : **24/24 en UTC et
  en Berlin**.
- `planspiel-1215-sicherheit` (zone interdite) : la sonde n'a pas conclu (délai de 900 s dépassé, pas de résumé). Il n'y a
  aucune lecture vide avant ce délai.
- Deux bancs sont sautés par leur propre condition : `tl-antraege-schirm` et `tl-abwesenheiten-schirm` (3 tests sautés
  chacun).
- **Contre-épreuve du défaut sur un vrai banc.** On reprend `c2-maquette-pilot` de la tête sans l'import de FaulerBildschirm.
  Le test « profil Disposition : l'écran n'existe pas » est VERT en UTC et en Berlin : c'est le faux vert. Avec les
  assertions ajoutées ici, ou avec la garde commune, il est ROUGE.

## Bancs c2 équipés (branche `reprise/c2-seul-faux-vert-a61-1219`)

| Banc | AVANT | APRÈS (UTC · Berlin) | Contre-épreuve sans FaulerBildschirm |
|---|---|---|---|
| `c2-maquette-tafel` | vrai vert (porte remplie par effet de bord, 12 dépôts, 0 lecture vide) | 5/5 · 5/5 | 4/5 rouges |
| `c2-maquette-nachweis` | vrai vert (12 dépôts) | 5/5 · 5/5 | — |
| `c2-maquette-nutzen` | vrai vert (27 dépôts) | 10/10 · 10/10 | — |
| `c2-maquette-pilot` | vrai vert (15 dépôts) | 6/6 · 6/6 | 5/6 rouges (dont « Disposition », vert à tort sans les assertions) |
| `scripts/c2-sicht-ma-tete` | vrai vert (33 dépôts ; l'écran non vide y était déjà) | 10/10 · 10/10 | — |
| `c2-recette-an-1219-chromium` | **ROUGE** (chargement, 0 test) | 24/24 · 24/24 (porte et assertions déjà présentes) | — |

Les autres bancs c2 sont conformes. Certains ont déjà la porte remplie et les deux assertions : `c2-zugang-1219-chromium`
(I155), `scripts/c2-allumage-post-pose`, `scripts/c2-sicht-ma-hors-v2`, `c2-aus-octet-global-1219`, `zwilling-suite-1218`
(I149d). Les autres ne lisent JAMAIS la porte (sonde « gelesen » vide) : `c2-cycles`, `c2-langsam`, `zwilling-graphe`,
`relecture-graphe-fokus`, `relecture-verantwortlich-fokus`, `c2-zeit-schnitt`, `c2-maquette-{choix,maoptionen,
stammqualitaet,strategie,zeit}`, `liste-karte-1219-chromium` et `maxalter-heiss`. Pour ceux-là, l'assertion
« faul est une fonction » imposerait de charger FaulerBildschirm sans raison.

## BESOIN COMPTE 1

- `docs/plan-1217/compte2/besoins/I146b/chromium-garde.patch` est la garde commune de `_chromium.js`. Elle rougit
  automatiquement toute scène dont la porte A61 est lue vide, sans retoucher les bancs. Le patch apporte son banc 6/6 et
  sa contre-épreuve. Il couvre d'un coup les bancs C1 et ceux des zones interdites qui n'ont pas l'assertion : aucun
  d'eux n'est un faux vert aujourd'hui (sonde), donc il n'y a pas de patch banc par banc. Le détail est dans le LISEZ-MOI
  du dossier.
- `docs/plan-1217/compte2/besoins/n1-stand/02-n1-stand-datum-cle.patch` : la Lage « Stand » en TT.MM.JJJJ, derrière
  `fix:lage_voll_datum_1219` (voir LISEZ-MOI-02).

## BILAN-GETESTET (reprise/c2-bilan-getestet-1219 @ a3ae32a77e)

- **Exigences qui reposaient sur un faux vert : AUCUNE.** Aucun banc de la tête n'est un faux vert A61. Le BILAN avait déjà
  retiré par prudence les 33 bancs Chromium de son annexe D, et sa liste « SANS BANC » est vide.
- **Les 33 bancs de l'annexe D sont des VRAIS verts** : la sonde ne voit aucune lecture vide, et tous sont verts. Leur
  retrait n'est plus nécessaire et ils peuvent redevenir des preuves. 18 sont dans la fermeture : la porte y est remplie, ou
  elle n'est pas lue dans les scènes jouées. 15 sont hors fermeture et ne lisent jamais la porte.
  - Les annexes A et B du BILAN ne relient plus ces bancs à leurs exigences. Les remettre demande de relancer le générateur
    du BILAN avec la règle A61 ainsi : « vert si la sonde ne voit aucune lecture vide », au lieu de « vert seulement s'il
    importe FaulerBildschirm ».
- Les exigences §2.2, §6.2–§6.4, §6.7, §10.2 et §17.2 (c2-maquette-tafel) et §7.8–§7.9 (c2-maquette-nachweis) citaient ces
  bancs comme rouges (« scène ne rend pas ») sur une tête plus ancienne. Sur `9cceb27ef3`, ils sont VERTS POUR DE VRAI et
  portent maintenant les deux assertions A61.

## Annexe D du BILAN, banc par banc

| Banc (annexe D) | Sonde sur 9cceb27ef3 (UTC) | Verdict A61 |
|---|---|---|
| `src/__tests__/c2-langsam-1219/langsam-daumen-1219-chromium.test.js` | 9 passed (9) · lecture vide : aucune · dépôts 8 | VRAI VERT — redevient preuve |
| `src/modules/v2/anschluss/__tests__/ecrans-echt-1218-chromium.test.js` | 4 passed (4) · lecture vide : aucune · dépôts 8 | VRAI VERT — redevient preuve |
| `src/modules/v2/anschluss/__tests__/lot7-fortschritt-1218-chromium.test.js` | 4 passed (4) · lecture vide : aucune · dépôts 0 | VRAI VERT — redevient preuve |
| `src/modules/v2/anschluss/__tests__/maxalter-heiss-1219-browser.test.jsx` | 1 passed (1) · lecture vide : aucune · dépôts 0 | VRAI VERT — redevient preuve |
| `src/modules/v2/ansicht/__tests__/ecrans-172-1217-chromium.test.js` | 4 passed (4) · lecture vide : aucune · dépôts 8 | VRAI VERT — redevient preuve |
| `src/modules/v2/ansicht/ausfuehrung/__tests__/ausfuehrung-audit19-1218-chromium.test.js` | 2 passed (2) · lecture vide : aucune · dépôts 0 | VRAI VERT — redevient preuve |
| `src/modules/v2/ansicht/bedingungen/__tests__/bedingungen-libell-1218-chromium.test.js` | 2 passed (2) · lecture vide : aucune · dépôts 0 | VRAI VERT — redevient preuve |
| `src/modules/v2/ansicht/entscheidung/__tests__/entscheidung-anlegen-a2-chromium.test.js` | 2 passed (2) · lecture vide : aucune · dépôts 4 | VRAI VERT — redevient preuve |
| `src/modules/v2/ansicht/glossar/__tests__/glossar-a30-chromium.test.js` | 4 passed (4) · lecture vide : aucune · dépôts 4 | VRAI VERT — redevient preuve |
| `src/modules/v2/ansicht/karte/__tests__/liste-karte-1219-chromium.test.js` | 4 passed (4) · lecture vide : aucune · dépôts 4 | VRAI VERT — redevient preuve |
| `src/modules/v2/ansicht/krise/__tests__/krise-voll-1218-chromium.test.js` | 6 passed (6) · lecture vide : aucune · dépôts 0 | VRAI VERT — redevient preuve |
| `src/modules/v2/ansicht/lage/__tests__/lage-voll-1218-chromium.test.js` | 8 passed (8) · lecture vide : aucune · dépôts 8 | VRAI VERT — redevient preuve |
| `src/modules/v2/ansicht/lagegesten/__tests__/lage-gesten-1218-chromium.test.js` | 2 passed (2) · lecture vide : aucune · dépôts 2 | VRAI VERT — redevient preuve |
| `src/modules/v2/ansicht/mz/__tests__/mz-1218-chromium.test.js` | 4 passed (4) · lecture vide : aucune · dépôts 4 | VRAI VERT — redevient preuve |
| `src/modules/v2/ansicht/selbst/__tests__/selbst-faelle-1217-chromium.test.js` | 6 passed (6) · lecture vide : aucune · dépôts 0 | VRAI VERT — redevient preuve |
| `src/modules/v2/ansicht/terrain/__tests__/terrain-1218-chromium.test.js` | 4 passed (4) · lecture vide : aucune · dépôts 4 | VRAI VERT — redevient preuve |
| `src/modules/v2/ansicht/tranchevgl/__tests__/c2-r3-tranche-telefon-1219-chromium.test.js` | 3 passed (3) · lecture vide : aucune · dépôts 0 | VRAI VERT — redevient preuve |
| `src/modules/v2/ansicht/tranchevgl/__tests__/vergleich-tranche-1218-chromium.test.js` | 2 passed (2) · lecture vide : aucune · dépôts 0 | VRAI VERT — redevient preuve |
| `src/modules/v2/ansicht/umfang/__tests__/lage-umfang-1218-chromium.test.js` | 2 passed (2) · lecture vide : aucune · dépôts 10 | VRAI VERT — redevient preuve |
| `src/modules/v2/ansicht/verantwortlich/__tests__/bestaetigung-verantwortlich-1219-chromium.test.js` | 4 passed (4) · lecture vide : aucune · dépôts 0 | VRAI VERT — redevient preuve |
| `src/modules/v2/ansicht/warum/__tests__/warum-1218-chromium.test.js` | 4 passed (4) · lecture vide : aucune · dépôts 4 | VRAI VERT — redevient preuve |
| `src/modules/v2/ansicht/warum/__tests__/warum-parcours-1218-chromium.test.js` | 2 passed (2) · lecture vide : aucune · dépôts 2 | VRAI VERT — redevient preuve |
| `src/modules/v2/ansicht/zugangc1/__tests__/zugang-c1-1219-chromium.test.js` | 9 passed (9) · lecture vide : aucune · dépôts 33 | VRAI VERT — redevient preuve |
| `src/modules/v2/ansicht/zwilling/__tests__/zwilling-audit-1218-chromium.test.js` | 4 passed (4) · lecture vide : aucune · dépôts 0 | VRAI VERT — redevient preuve |
| `src/modules/v2/ansicht/zwilling/__tests__/zwilling-d2-1218-chromium.test.js` | 4 passed (4) · lecture vide : aucune · dépôts 0 | VRAI VERT — redevient preuve |
| `src/modules/v2/ansicht/zwilling/__tests__/zwilling-finition-1218-chromium.test.js` | 4 passed (4) · lecture vide : aucune · dépôts 0 | VRAI VERT — redevient preuve |
| `src/modules/v2/ansicht/zwilling/__tests__/zwilling-graphe-1219-chromium.test.js` | 4 passed (4) · lecture vide : aucune · dépôts 0 | VRAI VERT — redevient preuve |
| `src/modules/v2/audit104/__tests__/heute-zuerst-host-1219-chromium.test.js` | 7 passed (7) · lecture vide : aucune · dépôts 0 | VRAI VERT — redevient preuve |
| `src/modules/v2/quellen/__tests__/quellen-montage-1218-chromium.test.js` | 5 passed (5) · lecture vide : aucune · dépôts 5 | VRAI VERT — redevient preuve |
| `src/modules/v2/quellen/__tests__/widerspruch-lage-a42-1219-chromium.test.js` | 5 passed (5) · lecture vide : aucune · dépôts 0 | VRAI VERT — redevient preuve |
| `src/modules/v2/recette/__tests__/r34-ecrans-chromium.test.js` | 19 passed (19) · lecture vide : aucune · dépôts 48 | VRAI VERT — redevient preuve |
| `src/modules/v2/recette/__tests__/r34-maquette-browser.test.js` | 9 passed (9) · lecture vide : aucune · dépôts 0 | VRAI VERT — redevient preuve |
| `src/modules/v2/recette/__tests__/terrain-recette-1218-chromium.test.js` | 6 passed (6) · lecture vide : aucune · dépôts 0 | VRAI VERT — redevient preuve |

## Tableau complet (523 bancs) — banc → AVANT → APRÈS

Ordre : bancs qui atteignent un consommateur de la porte d'abord, puis hors A61 ; par propriétaire. « vrai vert (sonde) » = rejoué dans la sonde, aucune lecture vide. « hors A61 (statique) » = aucun consommateur dans la fermeture d'imports (le banc n'a pas été rejoué : son vert ou rouge n'est pas jugé ici, seulement l'absence de risque A61).

| Banc | Propriétaire | Scène | Consommateurs atteints | Porte remplie | Assertions A61 | AVANT | APRÈS |
|---|---|---|---|---|---|---|---|
| `src/__tests__/anciens-39/a1-stamm-konten-404.test.js` | C1 | assemble | faul,hatRecht,meineProfile | non | non | vrai vert (sonde : 3 passed (3), aucune lecture vide, dépôts 12) | garde commune (patch chromium-garde) — la porte vide rougit |
| `src/__tests__/ext11.ma-mobil-390.test.js` | C1 | app | faul,hatRecht,meineProfile | non | non | vrai vert (sonde : 19 passed (19), aucune lecture vide, dépôts 0) | garde commune (patch chromium-garde) — la porte vide rougit |
| `src/__tests__/h-mat-verlust/a7-und-verlust-browser.test.js` | C1 | app | faul,hatRecht,meineProfile | non | non | vrai vert (sonde : 4 passed (4), aucune lecture vide, dépôts 15) | garde commune (patch chromium-garde) — la porte vide rougit |
| `src/__tests__/h2bis/h2bis-tour7.test.js` | C1 | app | faul,hatRecht,meineProfile | non | non | vrai vert (sonde : 9 passed (9), aucune lecture vide, dépôts 4) | garde commune (patch chromium-garde) — la porte vide rougit |
| `src/__tests__/hf-ios/pdf-worker-ios-1218.test.js` | C1 | app | faul,hatRecht,meineProfile | non | non | vrai vert (sonde : 3 passed (3), aucune lecture vide, dépôts 0) | garde commune (patch chromium-garde) — la porte vide rougit |
| `src/__tests__/hf-lesbar-1215/klick-rest-1215-chromium.test.js` | C1 | assemble | faul | non | non | vrai vert (sonde : 16 passed (16), aucune lecture vide, dépôts 32) | garde commune (patch chromium-garde) — la porte vide rougit |
| `src/__tests__/hf-lesbar-1215/zahlen-1215-chromium.test.js` | C1 | assemble | faul,meineProfile | non | non | vrai vert (sonde : 8 passed (8), aucune lecture vide, dépôts 32) | garde commune (patch chromium-garde) — la porte vide rougit |
| `src/__tests__/hint-orange-lesefehler.test.js` | C1 | app | faul,hatRecht,meineProfile | non | non | vrai vert (sonde : 7 passed (7), aucune lecture vide, dépôts 0) | garde commune (patch chromium-garde) — la porte vide rougit |
| `src/__tests__/hotfix-arbzg-regelung-1113/regelung-rendu-browser.test.js` | C1 | app | faul,hatRecht,meineProfile | non | non | vrai vert (sonde : 22 passed (22), aucune lecture vide, dépôts 140) | garde commune (patch chromium-garde) — la porte vide rougit |
| `src/__tests__/hotfix-ausgabe-art-1113/ausgabe-art-rendu-browser.test.js` | C1 | app | faul,hatRecht,meineProfile | non | non | vrai vert (sonde : 10 passed (10), aucune lecture vide, dépôts 45) | garde commune (patch chromium-garde) — la porte vide rougit |
| `src/__tests__/hotfix-tank-1113/tank-rendu-browser.test.js` | C1 | app | faul,hatRecht,meineProfile | non | non | vrai vert (sonde : 9 passed (9), aucune lecture vide, dépôts 40) | garde commune (patch chromium-garde) — la porte vide rougit |
| `src/__tests__/lot-c-app-1111/p061-5-kasten-uhrzeit-ganz.test.js` | C1 | app | faul,hatRecht,meineProfile | non | non | vrai vert (sonde : 1 passed (1), aucune lecture vide, dépôts 0) | garde commune (patch chromium-garde) — la porte vide rougit |
| `src/__tests__/m10-hotfix-zwilling-1205/zwilling-name-browser.test.js` | C1 | app | faul | non | non | vrai vert (sonde : 10 passed (10), aucune lecture vide, dépôts 22) | garde commune (patch chromium-garde) — la porte vide rougit |
| `src/__tests__/m10-mein-zwilling-1205/mein-zwilling-browser.test.js` | C1 | app | faul,hatRecht,meineProfile | non | non | vrai vert (sonde : 13 passed (13), aucune lecture vide, dépôts 65) | garde commune (patch chromium-garde) — la porte vide rougit |
| `src/__tests__/m10-mein-zwilling-premium-1205/premium-browser.test.js` | C1 | app | faul,hatRecht,meineProfile | non | non | vrai vert (sonde : 21 passed (21), aucune lecture vide, dépôts 105) | garde commune (patch chromium-garde) — la porte vide rougit |
| `src/__tests__/m12-audit-glocke-1205/lot3-d9-matziel.test.js` | C1 | app | faul,hatRecht,meineProfile | non | non | vrai vert (sonde : 6 passed (6), aucune lecture vide, dépôts 3) | garde commune (patch chromium-garde) — la porte vide rougit |
| `src/__tests__/m2-link-kopieren-1111/link-kopieren-recht-browser.test.js` | C1 | app | faul,hatRecht,meineProfile | non | non | vrai vert (sonde : 4 passed (4), aucune lecture vide, dépôts 20) | garde commune (patch chromium-garde) — la porte vide rougit |
| `src/__tests__/m8-nuit-css-d-1121/ckl-wer-kontrast-1280.test.js` | C1 | app | faul,hatRecht,meineProfile | non | non | vrai vert (sonde : 4 passed (4), aucune lecture vide, dépôts 18) | garde commune (patch chromium-garde) — la porte vide rougit |
| `src/__tests__/m9-schrift-1204/plan-veraltet-chromium.test.js` | C1 | app | faul,hatRecht,meineProfile | non | non | vrai vert (sonde : 15 passed (15), aucune lecture vide, dépôts 0) | garde commune (patch chromium-garde) — la porte vide rougit |
| `src/__tests__/m9-schrift-1204/schrift-wie-assistent-chromium.test.js` | C1 | app | faul,hatRecht,meineProfile | non | non | vrai vert (sonde : 14 passed (14), aucune lecture vide, dépôts 0) | garde commune (patch chromium-garde) — la porte vide rougit |
| `src/__tests__/meine-schritte-v2-1215/meine-schritte-v2-1215-chromium.test.jsx` | C1 | app | faul,hatRecht,meineProfile | non | non | vrai vert (sonde : 4 passed (4), aucune lecture vide, dépôts 0) | garde commune (patch chromium-garde) — la porte vide rougit |
| `src/__tests__/parcours-015-1111/tl-antraege-schirm.test.js` | C1 | app | faul,hatRecht,meineProfile | non | non | sauté (Tests 3 skipped (3)) | garde commune (patch chromium-garde) — la porte vide rougit |
| `src/__tests__/parcours-076-1111/qm-lage-und-vorschau-browser.test.js` | C1 | app | faul,hatRecht,meineProfile | non | non | vrai vert (sonde : 5 passed (5), aucune lecture vide, dépôts 5) | garde commune (patch chromium-garde) — la porte vide rougit |
| `src/__tests__/parcours-086-1111/lage-dokument-auffaelligkeit-browser.test.js` | C1 | app | faul,hatRecht,meineProfile | non | non | vrai vert (sonde : 3 passed (3), aucune lecture vide, dépôts 5) | garde commune (patch chromium-garde) — la porte vide rougit |
| `src/__tests__/parcours-088-1111/doku-ohne-netz-belegt-nichts.rouge.test.js` | C1 | app | faul,hatRecht,meineProfile | non | non | vrai vert (sonde : 2 passed (2), aucune lecture vide, dépôts 5) | garde commune (patch chromium-garde) — la porte vide rougit |
| `src/__tests__/parcours-088-1111/doku-ohne-netz-belegt-nichts.test.js` | C1 | app | faul,hatRecht,meineProfile | non | non | vrai vert (sonde : 2 passed (2), aucune lecture vide, dépôts 5) | garde commune (patch chromium-garde) — la porte vide rougit |
| `src/__tests__/preuves-1111/p028-einsatzleitung-assistent-doku-browser.test.js` | C1 | app | faul,hatRecht,meineProfile | non | non | vrai vert (sonde : 4 passed (4), aucune lecture vide, dépôts 5) | garde commune (patch chromium-garde) — la porte vide rougit |
| `src/__tests__/rev-dispoteam-1111/p077-2-team-retour-browser.test.js` | C1 | app | faul,hatRecht,meineProfile | non | non | vrai vert (sonde : 2 passed (2), aucune lecture vide, dépôts 10) | garde commune (patch chromium-garde) — la porte vide rougit |
| `src/__tests__/rouges-chunk-1218/chunk-nach-pose-chromium.test.js` | C1 | app | faul,hatRecht,meineProfile | non | non | vrai vert (sonde : 2 passed (2), aucune lecture vide, dépôts 0) | garde commune (patch chromium-garde) — la porte vide rougit |
| `src/__tests__/u-styles-1111/p061-5-uhrzeit-drei-groessen.test.js` | C1 | app | faul,hatRecht,meineProfile | non | non | vrai vert (sonde : 4 passed (4), aucune lecture vide, dépôts 0) | garde commune (patch chromium-garde) — la porte vide rougit |
| `src/__tests__/u-styles-1111/passe5-zb-01-zeiterfassung-cadre.test.js` | C1 | app | faul,hatRecht,meineProfile | non | non | vrai vert (sonde : 5 passed (5), aucune lecture vide, dépôts 0) | garde commune (patch chromium-garde) — la porte vide rougit |
| `src/__tests__/u-styles-1111/tl-f-01-champs-16px-chromium.test.js` | C1 | app | faul,hatRecht,meineProfile | non | non | vrai vert (sonde : 3 passed (3), aucune lecture vide, dépôts 0) | garde commune (patch chromium-garde) — la porte vide rougit |
| `src/__tests__/u-styles-1111/tl-f-02-03-slate2-und-44px.test.js` | C1 | app | faul,hatRecht,meineProfile | non | non | vrai vert (sonde : 15 passed (15), aucune lecture vide, dépôts 0) | garde commune (patch chromium-garde) — la porte vide rougit |
| `src/__tests__/u-styles-1111/verw-f-01-champs-sous-16px-telephone.test.js` | C1 | app | faul,hatRecht,meineProfile | non | non | vrai vert (sonde : 13 passed (13), aucune lecture vide, dépôts 0) | garde commune (patch chromium-garde) — la porte vide rougit |
| `src/__tests__/u-styles-1111/x3b-aufgabe-form-nicht-verdeckt.test.js` | C1 | app | faul,hatRecht,meineProfile | non | non | vrai vert (sonde : 2 passed (2), aucune lecture vide, dépôts 0) | garde commune (patch chromium-garde) — la porte vide rougit |
| `src/__tests__/zwei-tabs-c1/ausfuehrung-zwei-tabs.test.js` | C1 | app | hatRecht | non | non | vrai vert (sonde : 5 passed (5), aucune lecture vide, dépôts 18) | garde commune (patch chromium-garde) — la porte vide rougit |
| `src/modules/dispoteam/__tests__/p047-team-schirm-browser.test.js` | C1 | app | faul,hatRecht,meineProfile | non | non | vrai vert (sonde : 2 passed (2), aucune lecture vide, dépôts 10) | garde commune (patch chromium-garde) — la porte vide rougit |
| `src/modules/koordination/__tests__/f1-stamm-start-suche-1218-chromium.test.js` | C1 | assemble | faul,hatRecht,meineProfile | non | non | vrai vert (sonde : 2 passed (2), aucune lecture vide, dépôts 18) | garde commune (patch chromium-garde) — la porte vide rougit |
| `src/modules/tagesbericht/__tests__/browser/autopilot-echt-1214-browser.test.js` | C1 | app | faul,hatRecht,meineProfile | non | non | vrai vert (sonde : 16 passed (16), aucune lecture vide, dépôts 80) | garde commune (patch chromium-garde) — la porte vide rougit |
| `src/modules/tagesbericht/__tests__/design3-browser.test.js` | C1 | app | faul | non | non | vrai vert (sonde : 25 passed (25), aucune lecture vide, dépôts 81) | garde commune (patch chromium-garde) — la porte vide rougit |
| `src/modules/tagesbericht/__tests__/heute-browser.test.js` | C1 | app | faul | non | non | vrai vert (sonde : 16 passed (16), aucune lecture vide, dépôts 39) | garde commune (patch chromium-garde) — la porte vide rougit |
| `src/modules/tagesbericht/__tests__/hotfix-digzw-1213-browser.test.js` | C1 | app | faul | non | non | vrai vert (sonde : 32 passed (32), aucune lecture vide, dépôts 215) | garde commune (patch chromium-garde) — la porte vide rougit |
| `src/modules/tagesbericht/__tests__/hotfix-profil-1213-browser.test.js` | C1 | app | faul,hatRecht,meineProfile | non | non | vrai vert (sonde : 32 passed (32), aucune lecture vide, dépôts 280) | garde commune (patch chromium-garde) — la porte vide rougit |
| `src/modules/tagesbericht/__tests__/m9-kontext-browser.test.js` | C1 | app | faul | non | non | vrai vert (sonde : 15 passed (15), aucune lecture vide, dépôts 37) | garde commune (patch chromium-garde) — la porte vide rougit |
| `src/modules/tagesbericht/__tests__/mein-profil-schritte-1208-browser.test.js` | C1 | app | faul,hatRecht,meineProfile | non | non | vrai vert (sonde : 16 passed (16), aucune lecture vide, dépôts 160) | garde commune (patch chromium-garde) — la porte vide rougit |
| `src/modules/tagesbericht/__tests__/t7-mein-zwilling-profil-1213-browser.test.js` | C1 | app | faul,hatRecht,meineProfile | non | non | vrai vert (sonde : 18 passed (18), aucune lecture vide, dépôts 180) | garde commune (patch chromium-garde) — la porte vide rougit |
| `src/modules/telPremium/__tests__/t3-zentrale-chromium.test.jsx` | C1 | app | faul,hatRecht,meineProfile | non | non | vrai vert (sonde : 4 passed (4), aucune lecture vide, dépôts 0) | garde commune (patch chromium-garde) — la porte vide rougit |
| `src/modules/v2/ansicht/__tests__/ecrans-172-1217-chromium.test.js` | C1 | assemble | faul | non | non | vrai vert (sonde : 4 passed (4), aucune lecture vide, dépôts 8) | garde commune (patch chromium-garde) — la porte vide rougit |
| `src/modules/v2/ansicht/__tests__/namen-releve-1219.test.jsx` | C1 | app | faul | non | non | vrai vert (sonde : 1 passed (1), aucune lecture vide, dépôts 0) | garde commune (patch chromium-garde) — la porte vide rougit |
| `src/modules/v2/ansicht/ausfuehrung/__tests__/ausfuehrung-audit19-1218-chromium.test.js` | C1 | assemble | hatRecht | non | non | vrai vert (sonde : 2 passed (2), aucune lecture vide, dépôts 0) | garde commune (patch chromium-garde) — la porte vide rougit |
| `src/modules/v2/ansicht/entscheidung/__tests__/entscheidung-anlegen-a2-chromium.test.js` | C1 | assemble | hatRecht | non | non | vrai vert (sonde : 2 passed (2), aucune lecture vide, dépôts 4) | garde commune (patch chromium-garde) — la porte vide rougit |
| `src/modules/v2/ansicht/terrain/__tests__/terrain-1218-chromium.test.js` | C1 | assemble | faul | non | non | vrai vert (sonde : 4 passed (4), aucune lecture vide, dépôts 4) | garde commune (patch chromium-garde) — la porte vide rougit |
| `src/modules/v2/ansicht/zugangc1/__tests__/zugang-c1-1219-chromium.test.js` | C1 | assemble | faul,hatRecht | non | non | vrai vert (sonde : 9 passed (9), aucune lecture vide, dépôts 33) | garde commune (patch chromium-garde) — la porte vide rougit |
| `src/modules/v2/ansicht/zugangc1/__tests__/zugang-c1-planspiel-1219-chromium.test.js` | C1 | app | faul | non | non | vrai vert (sonde : 4 passed (4), aucune lecture vide, dépôts 48) | garde commune (patch chromium-garde) — la porte vide rougit |
| `src/modules/v2/ansicht/zwilling/__tests__/zwilling-audit-1218-chromium.test.js` | C1 | assemble | faul | non | non | vrai vert (sonde : 4 passed (4), aucune lecture vide, dépôts 0) | garde commune (patch chromium-garde) — la porte vide rougit |
| `src/modules/v2/ansicht/zwilling/__tests__/zwilling-d2-1218-chromium.test.js` | C1 | assemble | faul | non | non | vrai vert (sonde : 4 passed (4), aucune lecture vide, dépôts 0) | garde commune (patch chromium-garde) — la porte vide rougit |
| `src/modules/v2/ansicht/zwilling/__tests__/zwilling-echt-1218-chromium.test.js` | C1 | assemble | faul | non | non | vrai vert (sonde : 4 passed (4), aucune lecture vide, dépôts 0) | garde commune (patch chromium-garde) — la porte vide rougit |
| `src/modules/v2/ansicht/zwilling/__tests__/zwilling-finition-1218-chromium.test.js` | C1 | assemble | faul | non | non | vrai vert (sonde : 4 passed (4), aucune lecture vide, dépôts 0) | garde commune (patch chromium-garde) — la porte vide rougit |
| `src/modules/v2/ansicht/zwilling/__tests__/zwilling-suite-1218-chromium.test.js` | C1 | assemble | faul | oui | oui | vrai vert (sonde : 5 passed (5), aucune lecture vide, dépôts 24) | inchangé |
| `src/modules/v2/audit104/__tests__/heute-zuerst-host-1219-chromium.test.js` | C1 | assemble | faul,hatRecht,meineProfile | non | non | vrai vert (sonde : 7 passed (7), aucune lecture vide, dépôts 0) | garde commune (patch chromium-garde) — la porte vide rougit |
| `src/modules/verwaltung/__tests__/kontoview-team-rollen-laedt-1207.test.jsx` | C1 | assemble | faul,hatRecht,meineProfile | non | non | vrai vert (sonde : 7 passed (7), aucune lecture vide, dépôts 24) | garde commune (patch chromium-garde) — la porte vide rougit |
| `src/modules/zwillingRegler/__tests__/integration-mz-zusatz-1213-browser.test.jsx` | C1 | app | faul,hatRecht,meineProfile | non | non | vrai vert (sonde : 4 passed (4), aucune lecture vide, dépôts 0) | garde commune (patch chromium-garde) — la porte vide rougit |
| `src/modules/zwillingRegler/__tests__/kette-kopf-1215-browser.test.js` | C1 | app | faul | non | non | vrai vert (sonde : 5 passed (5), aucune lecture vide, dépôts 64) | garde commune (patch chromium-garde) — la porte vide rougit |
| `src/modules/zwillingRegler/leitstand/__tests__/hotfix-schnell-1214/schnell-1214-browser.test.js` | C1 | app | faul | non | non | vrai vert (sonde : 1 passed (1), aucune lecture vide, dépôts 6) | garde commune (patch chromium-garde) — la porte vide rougit |
| `src/styles/refonte/__tests__/hint-err-warn-paie-chromium.test.js` | C1 | assemble | faul,hatRecht,meineProfile | non | non | vrai vert (sonde : 36 passed (36), aucune lecture vide, dépôts 4) | garde commune (patch chromium-garde) — la porte vide rougit |
| `src/styles/refonte/__tests__/hint-fehler-paie-chromium.test.js` | C1 | assemble | faul,hatRecht,meineProfile | non | non | vrai vert (sonde : 117 passed (117), aucune lecture vide, dépôts 4) | garde commune (patch chromium-garde) — la porte vide rougit |
| `src/styles/refonte/__tests__/hint-fehler-verwaltung-controlling-chromium.test.js` | C1 | assemble | faul,hatRecht,meineProfile | non | non | vrai vert (sonde : 27 passed (27), aucune lecture vide, dépôts 4) | garde commune (patch chromium-garde) — la porte vide rougit |
| `src/styles/refonte/__tests__/hint-rot-latent-chromium.test.js` | C1 | assemble | faul,hatRecht,meineProfile | non | non | vrai vert (sonde : 115 passed (115), aucune lecture vide, dépôts 0) | garde commune (patch chromium-garde) — la porte vide rougit |
| `scripts/c2-allumage-post-pose/post-pose.chromium.test.mjs` | c2 | assemble | faul,hatRecht,meineProfile | oui | oui | vrai vert (sonde : 11 passed (11), aucune lecture vide, dépôts 5) | inchangé |
| `scripts/c2-sicht-ma-tete/sicht-ma-tete.chromium.test.mjs` | c2 | assemble | faul,meineProfile | oui | oui | vrai vert (sonde : 10 passed (10), aucune lecture vide, dépôts 33) | assertions ajoutées (c2), vert UTC+Berlin |
| `src/__tests__/c2-aus-octet-global-1219/aus-octet-global-1219.test.js` | c2 | assemble | faul,meineProfile | oui | oui | vrai vert (sonde : 10 passed (10), aucune lecture vide, dépôts 159) | inchangé |
| `src/__tests__/c2-cycles/cycles-scenes-1219.test.js` | c2 | assemble | faul,hatRecht,meineProfile | non | non | vrai vert (sonde : 9 passed (9), aucune lecture vide, dépôts 0) | garde commune (patch chromium-garde) — la porte vide rougit |
| `src/__tests__/c2-langsam-1219/langsam-daumen-1219-chromium.test.js` | c2 | app | faul | non | non | vrai vert (sonde : 9 passed (9), aucune lecture vide, dépôts 8) | garde commune (patch chromium-garde) — la porte vide rougit |
| `src/modules/v2/ansicht/__tests__/c2-maquette-nachweis.test.jsx` | c2 | assemble | faul | oui | oui | vrai vert (sonde : 5 passed (5), aucune lecture vide, dépôts 12) | assertions ajoutées (c2), vert UTC+Berlin |
| `src/modules/v2/ansicht/__tests__/c2-maquette-nutzen.test.jsx` | c2 | assemble | faul,meineProfile | oui | oui | vrai vert (sonde : 10 passed (10), aucune lecture vide, dépôts 27) | assertions ajoutées (c2), vert UTC+Berlin |
| `src/modules/v2/ansicht/__tests__/c2-maquette-pilot.test.jsx` | c2 | assemble | faul,meineProfile | oui | oui | vrai vert (sonde : 6 passed (6), aucune lecture vide, dépôts 15) | assertions ajoutées (c2), vert UTC+Berlin |
| `src/modules/v2/ansicht/__tests__/c2-maquette-tafel.test.jsx` | c2 | assemble | faul | oui | oui | vrai vert (sonde : 5 passed (5), aucune lecture vide, dépôts 12) | assertions ajoutées (c2), vert UTC+Berlin |
| `src/modules/v2/ansicht/__tests__/c2-recette-an-1219-chromium.test.jsx` | c2 | assemble | faul,meineProfile | oui | oui | ROUGE (chargement : Tests no tests) | préfixe « ma- » ajouté (c2) : 24/24 UTC et Berlin |
| `src/modules/v2/ansicht/__tests__/c2-zugang-1219-chromium.test.jsx` | c2 | app | faul,meineProfile | oui | oui | vrai vert (sonde : 21 passed | 1 expected fail (22), aucune lecture vide, dépôts 328) | inchangé |
| `src/modules/v2/ansicht/zwilling/__tests__/relecture-graphe-fokus-1219-chromium.test.js` | c2 | assemble | faul | non | non | vrai vert (sonde : 2 passed (2), aucune lecture vide, dépôts 0) | garde commune (patch chromium-garde) — la porte vide rougit |
| `src/modules/v2/ansicht/zwilling/__tests__/zwilling-graphe-1219-chromium.test.js` | c2 | assemble | faul | non | non | vrai vert (sonde : 4 passed (4), aucune lecture vide, dépôts 0) | garde commune (patch chromium-garde) — la porte vide rougit |
| `src/__tests__/parcours-015-1111/tl-abwesenheiten-schirm.test.js` | zone interdite | app | faul,hatRecht,meineProfile | non | non | sauté (Tests 3 skipped (3)) | garde commune (patch chromium-garde) — la porte vide rougit |
| `src/__tests__/rev-einsatzsteuerung-1111/p061-5-kasten-uhrzeit-abgeschnitten.test.js` | zone interdite | app | faul,hatRecht,meineProfile | non | non | vrai vert (sonde : 1 passed (1), aucune lecture vide, dépôts 0) | garde commune (patch chromium-garde) — la porte vide rougit |
| `src/modules/planspiel1215/host/__tests__/ablauf-browser-1218.test.js` | zone interdite | app | faul | non | non | vrai vert (sonde : 6 passed (6), aucune lecture vide, dépôts 38) | garde commune (patch chromium-garde) — la porte vide rougit |
| `src/modules/planspiel1215/host/__tests__/baustellen-browser-1218.test.js` | zone interdite | app | faul | non | non | vrai vert (sonde : 8 passed (8), aucune lecture vide, dépôts 13) | garde commune (patch chromium-garde) — la porte vide rougit |
| `src/modules/planspiel1215/host/__tests__/design-browser-1218.test.js` | zone interdite | app | faul | non | non | vrai vert (sonde : 6 passed (6), aucune lecture vide, dépôts 45) | garde commune (patch chromium-garde) — la porte vide rougit |
| `src/modules/planspiel1215/host/__tests__/innen-ablauf-titel-1219.test.js` | zone interdite | app | faul | non | non | vrai vert (sonde : 2 passed (2), aucune lecture vide, dépôts 2) | garde commune (patch chromium-garde) — la porte vide rougit |
| `src/modules/planspiel1215/host/__tests__/innen-browser-1218.test.js` | zone interdite | app | faul | non | non | vrai vert (sonde : 11 passed (11), aucune lecture vide, dépôts 37) | garde commune (patch chromium-garde) — la porte vide rougit |
| `src/modules/planspiel1215/host/__tests__/montagen-browser-1218.test.js` | zone interdite | app | faul | non | non | vrai vert (sonde : 5 passed (5), aucune lecture vide, dépôts 38) | garde commune (patch chromium-garde) — la porte vide rougit |
| `src/modules/planspiel1215/host/__tests__/planspiel-1215-browser.test.js` | zone interdite | app | faul | non | non | vrai vert (sonde : 5 passed (5), aucune lecture vide, dépôts 12) | garde commune (patch chromium-garde) — la porte vide rougit |
| `src/modules/planspiel1215/host/__tests__/planspiel-1215-sicherheit.test.js` | zone interdite | app | faul | non | non | non conclu (délai 900 s de la sonde dépassé ; aucune lecture vide avant) | garde commune (patch chromium-garde) — la porte vide rougit |
| `src/modules/planspiel1215/host/__tests__/puls-browser-1218.test.js` | zone interdite | app | faul | non | non | vrai vert (sonde : 3 passed (3), aucune lecture vide, dépôts 10) | garde commune (patch chromium-garde) — la porte vide rougit |
| `src/modules/planspiel1215/host/__tests__/seit-browser-1218.test.js` | zone interdite | app | faul | non | non | vrai vert (sonde : 8 passed (8), aucune lecture vide, dépôts 23) | garde commune (patch chromium-garde) — la porte vide rougit |
| `src/modules/planspiel1215/host/__tests__/wenn-browser-1219.test.js` | zone interdite | app | faul | non | non | vrai vert (sonde : 16 passed (16), aucune lecture vide, dépôts 16) | garde commune (patch chromium-garde) — la porte vide rougit |
| `src/modules/planspiel1215/host/__tests__/zeit-browser-1218.test.js` | zone interdite | app | faul | non | non | vrai vert (sonde : 5 passed (5), aucune lecture vide, dépôts 12) | garde commune (patch chromium-garde) — la porte vide rougit |
| `src/modules/stammdaten/__tests__/ma-anlage-1218-browser.test.jsx` | zone interdite | assemble | faul,hatRecht,meineProfile | non | non | vrai vert (sonde : 15 passed (15), aucune lecture vide, dépôts 0) | garde commune (patch chromium-garde) — la porte vide rougit |
| `src/modules/v2/anschluss/__tests__/ecrans-echt-1218-chromium.test.js` | zone interdite | assemble | faul | non | non | vrai vert (sonde : 4 passed (4), aucune lecture vide, dépôts 8) | garde commune (patch chromium-garde) — la porte vide rougit |
| `src/modules/v2/anschluss/__tests__/lot7-fortschritt-1218-chromium.test.js` | zone interdite | assemble | faul | non | non | vrai vert (sonde : 4 passed (4), aucune lecture vide, dépôts 0) | garde commune (patch chromium-garde) — la porte vide rougit |
| `src/modules/v2/ansicht/krise/__tests__/krise-voll-1218-chromium.test.js` | zone interdite | assemble | faul | non | non | vrai vert (sonde : 6 passed (6), aucune lecture vide, dépôts 0) | garde commune (patch chromium-garde) — la porte vide rougit |
| `src/modules/v2/ansicht/mz/__tests__/mz-1218-chromium.test.js` | zone interdite | assemble | faul,hatRecht,meineProfile | non | non | vrai vert (sonde : 4 passed (4), aucune lecture vide, dépôts 4) | garde commune (patch chromium-garde) — la porte vide rougit |
| `src/modules/v2/ansicht/warum/__tests__/warum-1218-chromium.test.js` | zone interdite | assemble | faul | non | non | vrai vert (sonde : 4 passed (4), aucune lecture vide, dépôts 4) | garde commune (patch chromium-garde) — la porte vide rougit |
| `src/modules/v2/ansicht/warum/__tests__/warum-parcours-1218-chromium.test.js` | zone interdite | assemble | faul | non | non | vrai vert (sonde : 2 passed (2), aucune lecture vide, dépôts 2) | garde commune (patch chromium-garde) — la porte vide rougit |
| `src/modules/v2/recette/__tests__/r34-ecrans-chromium.test.js` | zone interdite | assemble | faul | non | non | vrai vert (sonde : 19 passed (19), aucune lecture vide, dépôts 48) | garde commune (patch chromium-garde) — la porte vide rougit |
| `scripts/m3-css/sticky-peinture.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/a23-1219/selbst-zahlen-gezaehlt.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/a56-1219/vertretung-bis-pglite.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/audit-fix-modA-1208/css-browser.test.jsx` | C1 | assemble | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/audit-selbst-1219/audit-selbst-pglite.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/auto-geld-1214/geld-lexoffice-nie-automatisch-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/b1/b1-porte-visuelle-1204-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/banc-ohne-prod/garde-navigateur.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/chiffres-lage-1215/hotfix-chiffres-lage-1215-chromium.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/chiffres-ressourcen-1215/chiffres-ressourcen-1215-chromium.test.jsx` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/chiffres-zwilling-1215/chiffres-zwilling-1215-chromium.test.jsx` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/concept-lv-waechter-1214/lv-waechter-1218-chromium.test.js` | C1 | assemble | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/corr-g3-divers-1111/f2-zur-anfrage-scrollen-palette.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/corr-g3-divers-1111/f5-f6-heute-kontrast-und-zwei-zeilen.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/corr-g3-divers-1111/p003-tank-hinweis-interne-nummer.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/corr-g3-divers-1111/p003-tank-neu-weiter-nach-fehler.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/corr-g3-divers-1111/p094-03-transfer-komma-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/corr-g3-divers-1111/p094-05-rueckgabe-baustelle-komma-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/corr-verwaltung-1111/dokumente-schirm-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/corr-verwaltung-1111/p069-kunde-anlegen-rueckmeldung.test.js` | C1 | assemble | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/corr-verwaltung-1111/r29a-ehrlich-offline-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/corr-verwaltung-1111/r29a-funktionsliste-basis-und-refus.test.js` | C1 | assemble | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/css-cibles-2-1111/coquille-ziele-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/css-cibles-2-1111/info-ziele-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/css-cibles-2-1111/modul-ziele-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/css-cibles-app-1111/cibles-app-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/css-contraste-1112/banc-contraste.nav.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/css-divers-2-1111/css-divers-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/css-feinschliff-1202/css-feinschliff-1202-chromium.test.js` | C1 | assemble | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/css-fuhrpark-kw-1111/ziele-und-kontrast.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/css-glocke-1112/glocke-cibles-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/css-ma-1111/ma-kontrast-cible.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/css-navfaden-1112/navfaden-cibles-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/css-planung-1111/planung-lesbar.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/css-styles-1111/c-stat-08-pouce-au-bureau-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/css-styles-1111/faute-css-divers-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/design.scroll-ueberall.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/entlasten-1215/entlasten-1215-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/fp-audit-1208/gros1-fuhrpark-bereich-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/fp-audit-1208/motif-buehne.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/glocke-panel-1117/glocke-panel-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/h2bis/h2bis-tour8-sw.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/hf-1130-fix/tastatur-rand-chromium.test.js` | C1 | assemble | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/hf-assistent-updater-1122/tuer-updater-spaeter-chromium.test.js` | C1 | assemble | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/hf-beleg/stellvertretend-dialog-1214-chromium.test.js` | C1 | assemble | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/hf-beleg/stellvertretend-filter-1214-chromium.test.js` | C1 | assemble | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/hf-beleg/stellvertretend-journal-breite-chromium.test.js` | C1 | assemble | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/hf-kontingent-durchgehend-1120/hf2b-freigabe-nur-ueber.test.jsx` | C1 | assemble | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/hf-kontingent-durchgehend-1120/pastille-cliquable.test.jsx` | C1 | assemble | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/hf-kontingent-durchgehend-1120/schirm-schalter-recht.test.jsx` | C1 | assemble | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/hf-lage/cockpit-1214-chromium.test.js` | C1 | assemble | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/hf-lage/kacheln-1214-chromium.test.js` | C1 | assemble | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/hf-lage/lage-kette-tempo-1214-chromium.test.jsx` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/hf-lage/mein-zwilling-1214-chromium.test.js` | C1 | assemble | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/hf-lesbar-1215/klick-1215-chromium.test.js` | C1 | assemble | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/hf-lesbar-1215/lesbar-1215-chromium.test.js` | C1 | assemble | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/hf-unten/unten-frei-chromium.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/hf22/ln-drehen-buehne.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/hotfix-credit-1113/anmeldung-credit-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/hotfix-ecrans-bureau-1111/h7-datencenter-tablette.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/hotfix-fuhrpark-kw-1111/kw-kacheln-ohne-ueberlauf.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/hotfix-kraft-css-1111/ma-eingang-css.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/hotfix-kraft-scroll-css-1111/kopf-klebt-deckend.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/hotfix-lexoffice-vorschau-1214/vorschau-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/hotfix-ln-css-1113/ln-kopf-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/hotfix-nav-1111/seitenleiste-verteilt.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/hotfix-plan-update-1113/plan-saisie-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/hotfix-sakra-team-1113/sakra-team-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/hotfix-team-css-1111/h1-aufgaben-uebernehmen.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/hotfix-team-css-1111/h2-kopfleiste-ohne-bande.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/hotfix-team-css-1111/h3-rahmenhoehe-vollbild.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/hotfix-team-css-1111/h4-vollbild-am-titel.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/hotfix-team-css-1111/h5-rechtes-feld-ohne-faden.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/hotfix-team-css-1111/h6-tel-tap-ziele.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/hotfix-team-css-1111/h8-tablette-titel-nicht-zerschnitten.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/hotfix-team-css-1111/h9-anfragen-suchfeld-tap.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/hotfix-zentrale-390-1114/zentrale-band-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/hotfix4-signatur-pad-layout.test.jsx` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/k2-mein-zwilling-ma-1205/mein-zwilling-ma-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/k713-1215/k713-1215-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/kaskade-leiste-1117/kaskade-dialog-chromium.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/komm-j-knopf-1118/komm-j-knopf-chromium.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/komm-toast-composer-1118/komm-toast-composer-chromium.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/ln-postfach-breite-1117/ln-postfach-breite-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/lv-huelle-1216/lv-huelle-1216-chromium.test.jsx` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/m10-visuel-5/visuel-5-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/m10-visuel-6/visuel-6-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/m12-audit-glocke-1205/fuhrpark-ziele-ikonen-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/m12-audit-glocke-1205/ln-modus-gesperrt-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/m12-audit-glocke-1205/lot3-fuhrpark-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/m12-audit-glocke-1205/lot4-emoji-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/m13-assistent-format-1205/assistent-format-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/m13-audit-ln-1205/ln-rechnungen-titel-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/m13-audit-ln-1205/todo-format-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/m13-hotfix-zuordnung-1204/zuordnung-sichtbar-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/m13-important-1203/zwei-tote-important-chromium.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/m13-josan-vorwarnen-1205/vorwarnen-lage-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/m13-ln-format-1204/ln-format-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/m3-fix-tranche3-1208/css-browser.test.jsx` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/m3-iphone17-1208/iphone17-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/m8-nuit-1121/druck-hell-aus-dunkel.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/m8-nuit-1121/r17-ist-monat-390.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/m8-nuit-1121/r70-kasten-fluss.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/m8-nuit-css-d-1121/akte-probe-hover-kontrast-1280.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/m8-nuit-css-d-1121/assistent-fragen-frei-1280.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/m8-nuit-css-d-1121/chat-absender-kontrast-1280.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/m8-nuit-css-d-1121/cibles-linkbtn-1280.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/m8-nuit-css-d-1121/dc-kategorien-kontrast-1280.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/m8-nuit-css-d-1121/druck-kopf.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/m8-nuit-css-d-1121/druck-tabellen.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/m8-nuit-css-d-1121/frage-gefahr-kontrast-1280.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/m8-nuit-css-d-1121/glocke-knopf-polster-1280.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/m8-nuit-css-d-1121/glocke-schliessen-kontrast-1280.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/m8-nuit-css-d-1121/glocke-zeit-kontrast-1280.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/m8-nuit-css-d-1121/kunden-regeln-kontrast-1280.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/m8-nuit-css-d-1121/lnw-bearbeiten-kontrast-1280.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/m8-nuit-css-d-1121/ma-angeheftet-kontrast-1280.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/m8-nuit-css-d-1121/mx-nums-1280-375.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/m8-nuit-css-d-1121/nummer-title-1280-375-nr206.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/m8-nuit-css-d-1121/plan-assistent-kontrast-1280.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/m8-nuit-css-d-1121/plan-bereitschaft-kontrast-1280.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/m8-nuit-css-d-1121/plan-kopie-kontrast-1280.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/m8-nuit-css-d-1121/survol-kontrast-1280.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/m8-nuit-css-d-1121/uk-csv-knopf-1280.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/m8-nuit-css-d-1121/uk-leerstand-kontrast-1280.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/m8-nuit-css-m-1121/antrag-zeile-text-390.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/m8-nuit-css-m-1121/chat-absender-kontrast-390.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/m8-nuit-css-m-1121/ckl-akte-sombre-kontrast.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/m8-nuit-css-m-1121/glocke-knopf-polster-390.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/m8-nuit-css-m-1121/glocke-zeit-kontrast-390.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/m8-nuit-css-m-1121/kraftstoff-sombre-kontrast.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/m8-nuit-css-m-1121/ln-rechnung-zeitraum-sombre-kontrast.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/m8-nuit-css-m-1121/lnw-dokument-sombre-kontrast.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/m8-nuit-css-m-1121/plan-inhalt-liste-390.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/m8-nuit-css-m-1121/profil-nachweis-name-390.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/m8-nuit-css-m-1121/schicht-kacheln-390.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/m8-nuit-css-m-1121/team-kopfzahl-sombre-kontrast.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/m8-nuit-css-m-1121/treffpunkt-ellipse-390.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/m8-nuit-css-m-1121/uk-tabellen-390.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/m8-nuit-css-m-1121/verwaist-puce-390.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/m9-adac-speichern-1205/adac-formular-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/m9-audit-netz-1205/audit-netz-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/m9-fuenf-maengel/status-puce-zeiger-chromium.test.jsx` | C1 | assemble | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/m9-netz-emoji-1205/netz-emoji-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/m9-primaire-1205/primaire-kontrast-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/m9-schrift-1204/ln-band-chromium.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/m9-zaehler-1204/plan-tage-zaehler-kontrast-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/ma-blatt-sakra-1118/ma-blatt-sakra-chromium.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/ma-gruppe-unten-1118/ma-gruppe-unten-chromium.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/ma-sakra-rolle-knoepfe-1118/ma-sakra-rolle-knoepfe-chromium.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/manque-1214/plan-unterkunft-1218-chromium.test.js` | C1 | assemble | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/mobil-a/p1-alt-safari-chromium.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/mobil-a/p2-bureau-telefon.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/mobil-a/p3-ma-telefon.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/mobil-a/p3-reaktion-plus-chromium.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/mobil-b/hinweis-chromium.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/mobil-b/zahlfeld-urlaub-ereignisse-chromium.test.js` | C1 | assemble | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/mod-dispoteam-1111/p017-team-gruppe-zu-lang-stumm.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/mod-dispoteam-1111/p017-team-liste-liest-mit.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/mod-dispoteam-1111/p017-team-zu-langer-text.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/mod-dispoteam-1111/p027-6-schwarzes-brett-in-team.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/mod-dispoteam-1111/p027-team-einsatzleiter-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/mod-gemeinsam-1111/bildzuschnitt-ein-versand.test.jsx` | C1 | assemble | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/mod-gemeinsam-1111/bildzuschnitt-eine-lesung-je-foto.test.jsx` | C1 | assemble | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/mod-gemeinsam-1111/bildzuschnitt-rahmen-360.test.jsx` | C1 | assemble | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/mod-gemeinsam-1111/bildzuschnitt-telefon-quer.test.jsx` | C1 | assemble | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/mod-gemeinsam-1111/buendeln-1218.test.js` | C1 | assemble | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/mod-gemeinsam-1111/chromium-uhr.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/mod-gemeinsam-1111/josanwahl-escape-bleibt-in-der-liste.test.jsx` | C1 | assemble | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/mod-gemeinsam-1111/josanwahl-gesperrt-auch-per-tastatur.test.jsx` | C1 | assemble | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/mod-gemeinsam-1111/josanwahl-lange-liste-im-blick.test.jsx` | C1 | assemble | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/mod-gemeinsam-1111/josanwahl-tab-schliesst.test.jsx` | C1 | assemble | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/mod-gemeinsam-1111/josanwahl-telefon-schublade.test.jsx` | C1 | assemble | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/mod-gemeinsam-1111/json-als-modul-1219.test.js` | C1 | assemble | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/mod-gemeinsam-1111/modulnavigation-filterblatt-telefon.test.jsx` | C1 | assemble | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/mod-gemeinsam-1111/suche-emoji-und-andere-schrift.test.jsx` | C1 | assemble | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/mod-mab3-1111/p003-f2-tank-beleg-ungueltiger-betrag.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/mod-papierkorb-1111/papierkorb-verhalten-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/mod-pflichten-1111/pflichten-kopf-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/mod-pwa-1111/mod-pwa-2-pastille-360.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/mod-rev-navigation-1111/faden-360-im-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/mod-rev-navigation-1111/tastenblatt-rand-im-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/mod-unterkunft-1111/p029-uk-karte-format.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/mod-unterkunft-1111/p099-unterkunft-fahrtregel-komma.test.js` | C1 | assemble | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/n2-ecrans-1213/schirme-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/offenbach-circuit-1204/offenbach-circuit-1204-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/p31-sonde-1114/sonde-15-fils-390-820-1440.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/parcours-005-1111/p005-06-antrag-liste-langes-wort.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/parcours-029-1111/stamm-umbenennen-ohne-recht.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/parcours-065-1111/g4-antrag-notiz-laeuft-aus-der-karte.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/parcours-075-1111/antraege-qm-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/parcours-084-1111/p084-01-doppeltipp-frage-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/parcours-084-1111/p084-05-offline-miete-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/parcours-087-1111/team-push-banner-zeile.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/parcours-092-1111/zeiterfassung-telefon-sichtband.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/parcours-093-1111/doppeltipp-frage.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/parcours-094-1111/p094-03-transfer-komma-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/parcours-094-1111/p094-05-rueckgabe-baustelle-komma-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/parcours-097-1111/team-chat-geste.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/parcours-099-1111/fg-plaetze-plural.test.js` | C1 | assemble | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/parcours-099-1111/fuehrerschein-formular-telefon.test.js` | C1 | assemble | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/parcours-099-1111/fuehrerschein-geprueft-von.test.js` | C1 | assemble | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/parcours-099-1111/unterkunft-fahrtregel-komma.test.js` | C1 | assemble | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/postfach-grob-1117/postfach-breite-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/preuves-1111/p003-tank-beleg-ungueltiger-betrag.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/preuves-1111/p017-team-gruppe-zu-lang-stumm.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/preuves-1111/p017-team-liste-liest-mit.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/preuves-1111/p017-team-zu-langer-text.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/preuves-1111/p023-f3-kraftstoff-kasten-schnapp-telefon.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/preuves-1111/p051-grund-label-390.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/preuves-1111/p053-doppeltipp-frage-durchschlag.test.js` | C1 | assemble | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/preuves-1111/p065-g4-antrag-notiz-laeuft-aus-der-karte.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/preuves-1111/p069-kunde-anlegen-rueckmeldung.test.js` | C1 | assemble | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/r311-fein-1117/r311-fein-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/raccord-verdicts-1219/verdicts-cles-1219-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/rev-components-1111/p030-5-lupe-doppeltipp-telefon.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/rev-components-1111/p053-3-doppeltipp-frage-durchschlag.test.js` | C1 | assemble | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/rev-components-1111/p084-01-doppeltipp-frage-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/rev-components-1111/p093-f2-doppeltipp-frage.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/rev-dispoteam-1111/alte-fenster-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/rev-dispoteam-1111/feld-hoehe-layout-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/rev-dispoteam-1111/h3-gruppe-dringend-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/rev-dispoteam-1111/parcours/p067-gf-team-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/rev-dispoteam-1111/parcours/p087-team-push-banner-zeile.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/rev-dispoteam-1111/parcours/p097-team-chat-geste.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/rev-fuhrpark-1111/p029-fz-adac-abgelaufen.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/rev-fuhrpark-1111/p099-fuehrerschein-formular-telefon.test.js` | C1 | assemble | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/rev-fuhrpark-1111/p099-fuehrerschein-geprueft-von.test.js` | C1 | assemble | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/rev-gemeinsam-1111/aria-controls-zeigt-auf-etwas.test.jsx` | C1 | assemble | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/rev-gemeinsam-1111/bildzuschnitt-pinch-dann-ein-finger.test.jsx` | C1 | assemble | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/rev-gemeinsam-1111/josanwahl-gleicher-wert-kein-change.test.jsx` | C1 | assemble | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/rev-gemeinsam-1111/modulnavigation-modulwechsel.test.jsx` | C1 | assemble | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/rev-mateam-1111/p007-team-ma-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/rev-papierkorb-1111/papierkorb-revue-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/rev-papierkorb-1111/papierkorb-revue-css-breiten.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/rev-pwa-1111/rev-pwa-3-ziehen-pille-360.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/rev-pwa-1111/rev-pwa-5-ziehen-diagonal.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/sante-prod/horloge/horloge-navigateur.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/smart-ziele44/ziele-44-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/t44-p58/p58-48px.nav.test.jsx` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/t45-p60b-client/buerotage-r9-browser.test.jsx` | C1 | assemble | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/t45-tank-tagesabsage/tag-absage-r9-browser.test.jsx` | C1 | assemble | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/tank-notfall-ghost-1118/tank-notfall-ghost-chromium.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/tb2-fix10/abbrechen-kontrast-hover.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/team-chev-meta-1118/team-chev-meta-chromium.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/team-chev-premium-1118/team-chev-premium-chromium.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/team-chev-survol-1118/team-chev-survol-chromium.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/team-gruppe-anhang-1118/team-gruppe-anhang-chromium.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/train38/gemeldet-als-390-kasten.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/u-styles-1111/023-f3-kraftstoff-schnapp-telefon.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/u-styles-1111/026-2-refus-motif-telefon.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/u-styles-1111/hotfix-team-css-e-pastille-initialen.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/u-styles-1111/off-f-02-kein-netz-safe-area.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/u-styles-1111/p035-2-antrag-knopf-gesperrt.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/u-styles-1111/p051-f6-grund-label-390.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/u-styles-hotfix-1111/hotfix-team-1-mobbar-platz-vollbild.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/u-styles-hotfix-1111/p1-uebernehmen-knopf-in-der-zeile.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/v394-verlauf-1213/v394-verlauf-ehrlich-1213-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/zahlen-1215/hotfix-zahlen-1215-chromium.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/zero-ouv-1111/p029-fz-adac-abgelaufen.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/zero-ouv-1111/p029-uk-karte-format.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/zero-pr-1111/pr-tl-c-01-ist-feld-veraltet.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/zero-pr-1111/pr-tl-c-02-03-praesenz-zeit.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/zwei-tabs-c1/dossier-r6-zwei-tabs-pglite.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/zwei-tabs-c1/selbst-stopp-zwei-tabs.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/lib/zwilling/__tests__/signal-einmal-1204-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/assistent/__tests__/integration-josan-reiter-1213-browser.test.jsx` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/assistent/__tests__/rev-1111-spaete-ki-antwort-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/audit/__tests__/m2-audit-parcours-1111-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/audit/__tests__/mod-audit-1111-gleis-saisie-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/audit/__tests__/rev-audit-1111-gleis-fremder-stand-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/audit/__tests__/rev-audit-1111-gleis-tippen-waehrend-speichern-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/audit/__tests__/rev-audit-1111-mappe-geste-schnell-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/audit/__tests__/rev-audit-1111-umfang-zeitraum-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/autopilotRessourcen/__tests__/ressourcen-karte-1214-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/dateien/__tests__/dokument-ansicht-ln-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/dateien/__tests__/postfach-wahl-telefon-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/dispoteam/__tests__/chat-avatar-proportion-1119-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/dispoteam/__tests__/css-team-1111-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/dispoteam/__tests__/dispoteam-modern-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/dispoteam/__tests__/hotfix-dispo-standard-1111-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/dispoteam/__tests__/hotfix-team-css-1111-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/dispoteam/__tests__/hotfix-team-rubriken-1111-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/dispoteam/__tests__/lot-e-bearbeitet-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/erfahrung/__tests__/erfahrung-wahl-zeilen-chromium.test.js` | C1 | assemble | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/fuhrpark/__tests__/diag-1119-fuhrpark-pdf.test.jsx` | C1 | assemble | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/gemeinsam/__tests__/band-aktiv-sichtbar-1204-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/gemeinsam/__tests__/josanwahl-ref-1203-chromium.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/gemeinsam/__tests__/perf-rendu-1111-zentraleband-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/kraftstoff/__tests__/b1b5-wahl-zeilen-chromium.test.js` | C1 | assemble | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/kraftstoff/__tests__/b2-porte-visuelle-1204-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/kraftstoff/__tests__/beleg-flex-1208-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/kraftstoff/__tests__/beleg-zuschnitt-1208-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/kraftstoff/__tests__/css-hotfix-1202-teile-zeilen-chromium.test.jsx` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/kraftstoff/__tests__/kommentar-label-chromium.test.js` | C1 | assemble | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/kraftstoff/__tests__/lexoffice-schluessel-320-chromium.test.js` | C1 | assemble | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/kraftstoff/__tests__/lexoffice-schon-da-1208-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/kraftstoff/__tests__/lexoffice-streng-1208-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/kraftstoff/__tests__/lexoffice-tab-1212-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/kraftstoff/__tests__/stellvertretend-datei-breite-chromium.test.js` | C1 | assemble | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/ma-einreichen/__tests__/c25-antraege-css-chromium.test.jsx` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/maB3/__tests__/b5-rueck-taste-1204-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/maB3/__tests__/css-hotfix-1202-akte-im-blatt-chromium.test.jsx` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/maB3/__tests__/rev-mab3-1111-beleg-blur.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/maB3/__tests__/rev-mab3-1111-null-euro.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/maDesign2/__tests__/stunden-konto-erklaerung-1202-chromium.test.js` | C1 | assemble | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/statistik/__tests__/c-stat-09-perioden-tabs-daumenbreit.test.jsx` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/tagesbericht/__tests__/autopilot-cockpit-1214-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/tagesbericht/__tests__/autopilot-karten-1214-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/tagesbericht/__tests__/design-matrix-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/tagesbericht/__tests__/mission20-stufe3-aktiv-1206-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/tagesbericht/__tests__/netz-cockpit-1202-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/tagesbericht/__tests__/netz-echt-alles-text-1202-chromium.test.js` | C1 | assemble | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/tagesbericht/__tests__/netz-echt-text-1202-chromium.test.js` | C1 | assemble | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/tagesbericht/__tests__/netz-qe-saisie-320-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/tagesbericht/__tests__/netz-schutz-einstufung-1202-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/tagesbericht/__tests__/netz-schutz-liste-1202-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/tagesbericht/__tests__/netz-signal-kanal-1204-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/tagesbericht/__tests__/netz-simulationsbericht-2-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/tagesbericht/__tests__/netz-steuerung-tempo-1204-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/tagesbericht/__tests__/netz-stufe3-vorschlag-1204-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/tagesbericht/__tests__/netz-vorschlag-eindeutig-1208-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/tagesbericht/__tests__/profil-verteilung-1207-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/tagesbericht/__tests__/schritt-ende-greffe-1204-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/tagesbericht/__tests__/schritt-steuerung-1204-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/tagesbericht/__tests__/signal-einmal-kanaele-1204-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/tagesbericht/__tests__/zwilling-eskalation-1204-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/tagesbericht/__tests__/zwilling-funktion-regler-1204-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/tagesbericht/__tests__/zwilling-jumeau-1204-e2e-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/tagesbericht/__tests__/zwilling-kette-fusion-1204-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/tagesbericht/__tests__/zwilling-lernen-1203-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/tagesbericht/__tests__/zwilling-lernen-komplett-1204-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/tagesbericht/__tests__/zwilling-qv2-entlastung-1203-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/tagesbericht/__tests__/zwilling-rejeu-global-1204-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/tagesbericht/__tests__/zwilling-rejeu-reglage-1203-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/tagesbericht/__tests__/zwilling-signal-schwelle-1204-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/tagesbericht/__tests__/zwilling-verantwortung-1204-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/tagesbericht/__tests__/zwilling-was-waere-1203-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/tagesbericht/__tests__/zwilling-was-waere-komplett-1204-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/telPremium/__tests__/t1-chromium.test.jsx` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/telPremium/__tests__/t2-mitarbeiter-chromium.test.jsx` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/telPremium/__tests__/t4-fachbereiche-chromium.test.jsx` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/v2/ansicht/bedingungen/__tests__/bedingungen-libell-1218-chromium.test.js` | C1 | assemble | - | non | non | vrai vert (sonde : 2 passed (2), aucune lecture vide) | inchangé |
| `src/modules/v2/ansicht/glossar/__tests__/glossar-a30-chromium.test.js` | C1 | assemble | - | non | non | vrai vert (sonde : 4 passed (4), aucune lecture vide) | inchangé |
| `src/modules/v2/ansicht/lage/__tests__/lage-voll-1218-chromium.test.js` | C1 | assemble | - | non | non | vrai vert (sonde : 8 passed (8), aucune lecture vide) | inchangé |
| `src/modules/v2/ansicht/lagegesten/__tests__/lage-gesten-1218-chromium.test.js` | C1 | assemble | - | non | non | vrai vert (sonde : 2 passed (2), aucune lecture vide) | inchangé |
| `src/modules/v2/ansicht/tranchevgl/__tests__/c2-r3-tranche-telefon-1219-chromium.test.js` | C1 | assemble | - | non | non | vrai vert (sonde : 3 passed (3), aucune lecture vide) | inchangé |
| `src/modules/v2/ansicht/tranchevgl/__tests__/vergleich-tranche-1218-chromium.test.js` | C1 | assemble | - | non | non | vrai vert (sonde : 2 passed (2), aucune lecture vide) | inchangé |
| `src/modules/v2/ansicht/umfang/__tests__/lage-umfang-1218-chromium.test.js` | C1 | assemble | - | non | non | vrai vert (sonde : 2 passed (2), aucune lecture vide) | inchangé |
| `src/modules/v2/ansicht/zweiter/__tests__/a32-zweiter-1219-chromium.test.js` | C1 | assemble | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/v2/quellen/__tests__/quellen-montage-1218-chromium.test.js` | C1 | assemble | - | non | non | vrai vert (sonde : 5 passed (5), aucune lecture vide) | inchangé |
| `src/modules/v2/quellen/__tests__/widerspruch-lage-a42-1219-chromium.test.js` | C1 | assemble | - | non | non | vrai vert (sonde : 5 passed (5), aucune lecture vide) | inchangé |
| `src/modules/verwaltung/__tests__/b4-madokumente-personwechsel-browser.test.jsx` | C1 | assemble | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/verwaltung/__tests__/b4-plansperre-ehrlich-browser.test.jsx` | C1 | assemble | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/verwaltung/__tests__/b4-plansperre-lage-medizin-browser.test.jsx` | C1 | assemble | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/verwaltung/__tests__/b4-porte-visuelle-1204-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/verwaltung/__tests__/b4-verwaltung-lesefehler-refetch-browser.test.jsx` | C1 | assemble | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/zwillingRegler/__tests__/hotfix-ue-schmal-1214-browser.test.jsx` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/zwillingRegler/__tests__/integration-fristen-held-1213-browser.test.jsx` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/zwillingRegler/__tests__/integration-ue-spalte-1213-browser.test.jsx` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/zwillingRegler/__tests__/kette-im-leitstand-1214-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/zwillingRegler/premium/__tests__/browser/band-premium-breite-1219-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/zwillingRegler/premium/__tests__/browser/band-premium-reste-1214-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/zwillingRegler/selbst/__tests__/selbst-wahl-browser.test.js` | C1 | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/styles/refonte/__tests__/hint-fehler-chromium.test.js` | C1 | assemble | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/styles/refonte/__tests__/hint-rot-urlaub-zahlfeld-chromium.test.js` | C1 | assemble | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `scripts/c2-sicht-ma-hors-v2/sicht-ma-hors-v2.chromium.test.mjs` | c2 | assemble | - | oui | oui | vrai vert (sonde : 23 passed (23), aucune lecture vide) | inchangé |
| `src/modules/v2/anschluss/__tests__/maxalter-heiss-1219-browser.test.jsx` | c2 | assemble | - | non | non | vrai vert (sonde : 1 passed (1), aucune lecture vide) | inchangé |
| `src/modules/v2/ansicht/__tests__/c2-maquette-choix.test.jsx` | c2 | app | - | non | non | vrai vert (sonde : 5 passed (5), aucune lecture vide) | inchangé |
| `src/modules/v2/ansicht/__tests__/c2-maquette-maoptionen.test.jsx` | c2 | app | - | non | non | vrai vert (sonde : 10 passed (10), aucune lecture vide) | inchangé |
| `src/modules/v2/ansicht/__tests__/c2-maquette-stammqualitaet.test.jsx` | c2 | app | - | non | non | vrai vert (sonde : 13 passed (13), aucune lecture vide) | inchangé |
| `src/modules/v2/ansicht/__tests__/c2-maquette-strategie.test.jsx` | c2 | app | - | non | non | vrai vert (sonde : 6 passed (6), aucune lecture vide) | inchangé |
| `src/modules/v2/ansicht/__tests__/c2-maquette-zeit.test.jsx` | c2 | app | - | non | non | vrai vert (sonde : 5 passed (5), aucune lecture vide) | inchangé |
| `src/modules/v2/ansicht/__tests__/c2-zeit-schnitt-1219.test.jsx` | c2 | app | - | non | non | vrai vert (sonde : 5 passed (5), aucune lecture vide) | inchangé |
| `src/modules/v2/ansicht/karte/__tests__/liste-karte-1219-chromium.test.js` | c2 | assemble | - | non | non | vrai vert (sonde : 4 passed (4), aucune lecture vide) | inchangé |
| `src/modules/v2/ansicht/verantwortlich/__tests__/relecture-verantwortlich-fokus-1219-chromium.test.js` | c2 | assemble | - | non | non | vrai vert (sonde : 2 passed (2), aucune lecture vide) | inchangé |
| `src/__tests__/audit2-1113/a2-ma/a2-ma-06-07-material-browser.test.js` | zone interdite | assemble | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/mod-mab3-1111/p004-ma-material-browser.test.js` | zone interdite | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/preuves-1111/p024-material-blatt-escape.test.js` | zone interdite | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/preuves-1111/p024-material-schicht-bilanz.test.js` | zone interdite | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/preuves-1111/p024-material-zwei-fenster.test.js` | zone interdite | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/rev-dispoteam-1111/parcours/p087-team-material-gesten.test.js` | zone interdite | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/__tests__/rev-stammdaten-1111/adressen-panel-browser.test.js` | zone interdite | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/abwesenheit/__tests__/b4-urlaub-aenderung-doppelklick-browser.test.jsx` | zone interdite | assemble | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/durchfuehrung/__tests__/mod-durchfuehrung-1111-browser.test.js` | zone interdite | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/durchfuehrung/__tests__/rev-durchfuehrung-1111-browser.test.js` | zone interdite | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/einsatzsteuerung/__tests__/planungspanel-1218-chromium.test.js` | zone interdite | assemble | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/ma-suche/__tests__/ma-suche-ersatz-1218-chromium.test.js` | zone interdite | assemble | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/material/__tests__/fehler-hint-rot-chromium.test.js` | zone interdite | assemble | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/material/__tests__/miete-leiste-assistent-1205-browser.test.js` | zone interdite | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/material/__tests__/verlust-hint-chromium.test.js` | zone interdite | assemble | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/planspiel1215/host/pupitre/__tests__/pupitre-probe-1218-chromium.test.js` | zone interdite | assemble | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/planspiel1215/lesen/innen/ansicht/__tests__/krumel-1219-chromium.test.jsx` | zone interdite | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/planspiel1215/liste/__tests__/liste-1218-chromium.test.js` | zone interdite | assemble | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/planspiel1215/liste/__tests__/liste-h6-chromium.test.js` | zone interdite | assemble | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/projekte/__tests__/b3-nachtrag-zahlung-doppelklick-1204-browser.test.js` | zone interdite | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/projekte/__tests__/b3-porte-visuelle-1204-browser.test.js` | zone interdite | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/projekte/__tests__/ln-stand-massgeblich-1211-browser.test.js` | zone interdite | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/projekte/__tests__/nachtrag-modell-format-1204-browser.test.js` | zone interdite | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/projekte/__tests__/projekt-detail-lnversand-browser.test.js` | zone interdite | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/projekte/__tests__/projekt-format-1204-browser.test.js` | zone interdite | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/projekte/__tests__/projekt-format-css-grenze.test.js` | zone interdite | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/projekte/__tests__/projekt-format-graisses-browser.test.js` | zone interdite | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/projekte/__tests__/projekt-format-t17-browser.test.js` | zone interdite | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/projekte/__tests__/projekt-lesend-browser.test.js` | zone interdite | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/projekte/__tests__/soll-lv-gruppen-1212-browser.test.js` | zone interdite | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/projekte/lnVersand/__tests__/ln-versand-vorschau-voll-1212-browser.test.js` | zone interdite | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/stammdaten/__tests__/konten-hotfix-1213-browser.test.js` | zone interdite | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/v2/ansicht/ergebnis/__tests__/ergebnis-1218-chromium.test.js` | zone interdite | assemble | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/v2/ansicht/selbst/__tests__/selbst-faelle-1217-chromium.test.js` | zone interdite | assemble | - | non | non | vrai vert (sonde : 6 passed (6), aucune lecture vide) | inchangé |
| `src/modules/v2/ansicht/selbst/__tests__/selbst-geld-d3-1219.test.jsx` | zone interdite | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/v2/ansicht/selbst/__tests__/selbst-rueck-recht-a44.test.jsx` | zone interdite | app | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/v2/ansicht/ueberwachung/__tests__/ueberwachung-r8-chromium.test.js` | zone interdite | assemble | - | non | non | hors A61 (statique : aucun consommateur de la porte dans la fermeture d'imports) | inchangé |
| `src/modules/v2/ansicht/verantwortlich/__tests__/bestaetigung-verantwortlich-1219-chromium.test.js` | zone interdite | assemble | - | non | non | vrai vert (sonde : 4 passed (4), aucune lecture vide) | inchangé |
| `src/modules/v2/recette/__tests__/r34-maquette-browser.test.js` | zone interdite | app | - | non | non | vrai vert (sonde : 9 passed (9), aucune lecture vide) | inchangé |
| `src/modules/v2/recette/__tests__/terrain-recette-1218-chromium.test.js` | zone interdite | assemble | - | non | non | vrai vert (sonde : 6 passed (6), aucune lecture vide) | inchangé |
| `src/__tests__/preuves-1111/p057-lohn-kommunikation.test.js` | — | — | — | — | — | non ouvert (règle paie : nom en « lohn ») | — |
| `src/__tests__/rev-dispoteam-1111/parcours/p057-lohn-kommunikation.test.js` | — | — | — | — | — | non ouvert (règle paie : nom en « lohn ») | — |
| `src/__tests__/u-styles-1111/wagon4-x3-dispo04-lohn03-tl01-tablette.test.js` | — | — | — | — | — | non ouvert (règle paie : nom en « lohn ») | — |
| `src/modules/statistik/__tests__/c-stat-04-lohnkosten-periode-knoepfe.test.jsx` | — | — | — | — | — | non ouvert (règle paie : nom en « lohn ») | — |
