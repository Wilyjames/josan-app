# PREUVE-lohn-ouverts-T1 — coord/lohn-ouverts @ cfc21c8bb (première relecture)

Relecteur adverse C.rel-lohn, 07.11.2026. Arbre jugé : fusion cfc21c8bb + prod origin/coord/hotfix-accueil 9af5ce11f (merge-tree rc 0) = e1a0a86e4 (local, non poussé).

## VERDICT : REJETÉ (cfc21c8bb) — 2 Bloquants, 2 Majeurs.

## Identité et portes
- patch-id : aucun annoncé dans le RENDU 20261107T071801Z-C_aud-lohn-C-nb3x (noté, rien à comparer).
- Wortlaut n°560 : présent (184835a19, fin de docs/ANFORDERUNGEN-WORTLAUT.md), dit bien ÜZ 25 % > 8 h PAR JOUR CIVIL, cloches Lohn + master, Wartezeit EFZG §3 III. Le témoin T2 feiertag-sonntag-uez retourné est justifié par n°560 ①.
- Invariants (fusion) : App.jsx 22520, roles.js 1901, styles.js 21440.
- merge-tree : prod 9af5ce11f rc 0 ; **paie-reelle-prod 82484c68e rc 1 : 2 conflits** (App.jsx:532 import `mitUezVorlauf` ; add/add `temoin-audit-lohn-feiertag-sonntag-uez.test.js`, T2 retourné contre T2 ancien). Le RENDU annonçait 0. Résolution mécanique : côté lohn-ouverts dans les deux.
- liens.mjs --plan --controle : **code 1** (table de jeu périmée, portesCiteesInconnues 729396 vs 729438 octets), aussi sur cfc21c8bb seul. refus-motif-leer : 0 sur 7820. ESLint fichiers touchés : 1 error (dokumentation/repository.js:1153) identique sur la prod → préexistant. Build prod : 0.

## Bancs (fusion, maxWorkers 3)
lohn/__tests__/audit (46) + lohn/__tests__/*.test.js + lib/__tests__ + rel-paie (6) + voisins eigen (g6, lot-c schnell/zufall, kern-eigen-wache) : 675 fichiers, 7367 verts, **2 fichiers rouges** :
- wache1-jede-tabelle : rouge aussi sur la prod → préexistant.
- **lot-c/eigen-lesen-schnell-pglite : « Welt ohne Schlüssel für state:lohnfreigabe »** — VERT sur la prod 9af5ce11f, ROUGE sur la fusion : la spec eigen de 20261107190100 (L-D7) n'a pas de clé dans le monde du banc.

## Mutants (10, 9 tués)
M1 ÜZ double compte (lohn.js) tué · M2 Nachweis sans vorlauf tué · M3 Wartezeit +27 tué · M4 absenzBezahlt sans Wartezeit tué · **M5 Fixgehalt : garde week-end retirée — SURVIT** · M6 plancher 20 j retiré tué · M7 chefin rajoutée à LOHN_GLOCKE tué · M8 kvEigen sans lohnfreigabe tué · M9 « Unbezahlt » ignoré au Fix tué · M10 m11 sans saetze tué.

## Sondes (sondes/sonde-rel-lohn-ouverts.test.js)
- S1 3+3+4 h même jour : 2 h / 10 € paie = Nachweis = DATEV. OK.
- S2 nuit lun 22–06 + mar 08–14 : 0 ÜZ (la nuit compte au jour de son début). Mineur (lecture « Einsätze du jour »).
- S3 chevauchement 06–12 + 10–16 : 12 h comptées, 4 h ÜZ (double compte d'une saisie fausse). Mineur.
- S4 deux personnes le même jour : clés séparées. OK.
- **S5 Eintritt 15.02 + Austritt 14.06 : 6 j** (BUrlG §5 compte par Beschäftigungsmonat : 15.02–14.06 = 4 → 8 j). Avant le lot : 24.
- **S6 sans Eintritt, Austritt 31.08 : 16 j** < 20 légal ; contredit la règle écrite du lot « sans date lisible : l'année est pleine » (le plancher exige `ein`). Avant le lot : 24.
