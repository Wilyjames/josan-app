# REMISE C2-ROUGES-SUITE — 21.12.2026, ~23:30Z

## Mesure (faite)
- Toute la suite vitest sur ea05d52206 : UTC 93 fichiers / 215 tests rouges ; Berlin 94 / 216.
- Relevé : `docs/plan-1217/controle/ROUGES-SUITE-1221.tsv` (classe de cause ; famille garde → C2-GARDES-RETRAIT-2).

## Poussés, CONTROLE-OK, ligne PRÊT écrite (base ea05d52206)
| paquet | branche @ sha | contenu |
|---|---|---|
| p1 (+p4) | c2/rouges-suite-p1-1221 @7be99f948f | bancs à reste de garde, n301, générés LAUF 4 |
| p2 | c2/rouges-suite-p2-1221 @bf576d8be3 | bancs périmés (schichtKern 7c42b5186a) |
| p3 | c2/rouges-suite-p3-1221 @207482e1c1 | ≈25 bancs + MIGRATION 20261221090000 (besoin compte2/besoins/ROUGES-WACHE1-1221) |
| p7 | c2/rouges-suite-p7-1221 @870c342466 | vraies fautes de code (UniversBild, sammler, passage1220, unterkunftStorno, ARCHITEKTUR §1b) |
| p8 | c2/rouges-suite-p8-1221 @ac1b725d85 | rundgang.gen.json en allemand (FAELLE_DE), écran inchangé |

## p5 et p6 : POUSSÉS ET PRÊTS (22.12) — p5 034b160114, p6 3eeeb70e54 (contient p5)
- **p5** `c2/rouges-suite-p5-1221` (local, tête 7a57c2ce0a) : catalogues Abläufe (passage1220 hors Ablauf), vernetzung + echtzeit-karte lisent la paie
  (I154j défait, src/lib/echtzeitKarte.js refait), i157d, t4, c2-fichen, allumer, post-pose et zahlen-1215 sans bouchon, tutorial (mémo),
  urgence-2210 (délai 60 s), r2-kreuz (+clé mz_rechte), aus-octet-global (base = prod du bus), fn-assistent. Contrôle des voisins (518) en cours.
  Si la branche n'est pas sur origin : `git push -u origin c2/rouges-suite-p5-1221` depuis le dépôt, puis voisins (scratchpad/voisin.sh + cmp2.py), lot_fini, PRÊT.
- **p6** `c2/rouges-suite-p6-1221` (local, 62a0f22fee) : relecture intégrale d1 + paie (d1-dissection et dlohn verts UTC/Berlin).
  RECOUPE p5 sur les générés (KATALOG, ablaeufeKatalog1217.gen.json, VERNETZUNG) : fusionner p5 dans p6, puis refaire par leurs scripts
  (rassembler.mjs, docs/ablaeufe-1217/katalog-bauen.mjs, vernetzung-bauen.mjs, scripts/planspiel-1218/katalog1217-bauen.mjs) et pousser p6 « contient p5 ».

## Reste ouvert
- francais-sichtbar : 16 textes « schirm » d'ablaeufeKatalog1217.gen.json (cascade D6) — traduction visible → clé AUS, mécanisme à décider.
- Rouges Berlin seulement (à revérifier) : sicht-ma-hors-v2.chromium, lauf4/waechter-bank-parameter-an-toren, qcm-los-r2/c8-kaskade-im-gate-sweep, v2/anschluss/registre-1217.
- gate-sweep.mjs : démontage couplé au relevé LAUF 4 (liens.test l.165 istPaie) → GARDES-RETRAIT-2.
- Famille garde (≈15 bancs) : NON touchée, à GARDES-RETRAIT-2 (liste envoyée).
