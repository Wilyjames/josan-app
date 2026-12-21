# I164e C2-ROUGES-TETE — 3 rouges hérités (compte 2, 19.12.2026)

Branche `reprise/c2-seul-rouges-tete-1219`, base `pose-1218-n-essai` 5dbbb3f378 (merge-tree propre sur f6a860c6f8).
Tous les bancs tournent sous `paie-garde.wache.mjs` (PAIE_GARDE_MODUS=laden) : `[wache] …, 0 paie`.
Aucun patch de zone interdite : les trois bancs et leurs scripts sont des fichiers c2 (auteur COMPTE2).

## Commun : assembler SANS lire la paie (décision C1 08:00Z, voie a)
`src/__tests__/c2-rouges-tete-1219/_buendelnBouchon.js` : greffon `paieBouchon` (hook load, AVANT lecture ; PAIE_NAME importé
+ « lohn » toute casse) ; le bouchon exporte, inertes, les noms que l'IMPORTEUR demande (backendFlag.js appelle
lohnEntscheideQuelle au chargement : un bouchon vide plantait la scène) ; `cssOhnePaie` = feuille de l'app sans lohn.js
(les aides importaient src/styles.js côté node → refonte/lohn.js, refusé par le surveillant).
Mesure : sur 134f32f4bd (là où la référence fut écrite), avec bouchon, scène A = référence à l'octet (192/192) ; seule
B·lage diffère (12) : `src/lib/woche.js` (PAIE_NAME) nourrit la Lage.

## (1) aus-octet-global-1219 — VERT 11/11 UTC et Berlin
Cause : la tête a changé, la référence non (COORD 07:40 « TERRAIN à la fin ») :
- 9f027c75d4 (C1, TERRAIN voie 1) : F12/F17 2.75rem sous `concept:v2_zugang_c1_1219` → AUS = octet prod (168 empreintes) ;
- 49c6f42301 (C1) : C LANGUE / NULL-STATT-0 de V2LageVoll sous `fix:lage_voll_c1_1219` (B·lage, B·terrainLeitung) ;
- 7cfe0a5415 (C2) : lageVoll du banc sur echte_daten (lageVoll A/B).
Relevé DOM 134f32f4bd ↔ tête : 216 écarts, tous dans ces trois commits (+ woche.js en bouchon), aucune régression AUS.
Référence réécrite par `node scripts/c2-aus-octet/referenz-schreiben.mjs` (2 passes, sha256 31a2490b…, identiques) ;
prod 3da9 refaite avec bouchon (AUS_OCTET_PROD_SCHREIBEN=1, reproductible à l'octet) ; PROD_ABWEICHUNGEN 19 → 6, nommés.
c2-schluessel.mjs : pathspecs de paie en `icase` (un « Lohn… » entrait dans `git log -p`).
Contre-épreuve : AUS_OCTET_AN=concept:v2_zugang_c1_1219 (le défaut remis) → rouge (12 écarts).

## (2) post-pose — CAUSE CORRIGÉE, BANC NON PROUVÉ (5 rouges : woche.js)
Cause : d95023367a (C1, I150e/01, 07:49) étend `fix:assistent_ma_abwesend_1219` à TOUS les profils ; le banc attendait
« Disposition/GF AN = AUS ». Attente recalée : sous abwesend, l'assistant Büro perd le motif (AUS le montre), reste non vide ;
nur_id = octet AUS. Mesuré avec bouchon : prod 530e2e (motif) ; an-abwesend/an-beide 2e1d09 (sans motif) ; an-nur-id 530e2e.
Rouges restants (UTC et Berlin, 6/11 verts) : MaZwilling, MaPlan (`weekEinsaetze`, `nextShifts` de woche.js en bouchon) vides.
**BESOIN C1** : woche.js est classé paie (PAIE_NAME) mais porte le plan du Mitarbeiter. Sans décision (exception de
lecture pour woche.js dans un paquet de banc, ou bouchon fonctionnel fourni par C1), les écrans MA de ce banc ne se
prouvent pas en Chromium.

## (3) sicht-ma-tete ③ — VERT 11/11 UTC et Berlin
Rouge non reproduit sur la tête : le correctif I150i (8cff3aea24, `stadt` copie seulement sous HOTFIX7) y est. Seul
changement : assemblage avec bouchon. Relevé : stadt retiré sans copie sous echte AN ; c2-kopie monté, 608 car., bandeau copie.
Contre-épreuve : NUR_KOPIE = [] (défaut d'avant I150i) → rouge « stadt : non monté ».
