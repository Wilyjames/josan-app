# I158e · C2-ROUGES-8 — 8 ROUGE du bilan, les plus proches de « getestet » (19.12.2026)

Base : `reprise/pose-1218-n-essai` @ 017f8de89a. Branche : `reprise/c2-seul-rouges-8-1219`. Aucun fichier `src/` hors tests n'est
changé : aucune clé nouvelle, app identique à l'octet, aucun fichier de paie ouvert. Le rejeu et le patch sont décrits dans
`besoins/I158e/LISEZ-MOI.md`.
Bancs vraies données : `src/__tests__/c2-rouges-8-1219/`. Chacun pose `concept:v2_echte_daten_1217 = "an"` (une chaîne), passe par le
vrai lecteur (relais appStandMelden → echtLesen) et joue la scène « source manquante » et la contre-épreuve Kopie.

| Exigence | Rouge restant sur la tête | Ce lot | Verdict |
|---|---|---|---|
| §10.2 | liste-karte-1219 (corrigé par I158d, cd916448cb) | `lage-echt-10-2` 7/7 : la vraie semaine dans V2LageVoll ; relais vide → « Einsätze nicht gelesen … », 0 [data-v2-kopie] ; echte AUS → la Kopie revient, le juge rougit | **GETESTET-PRÊT** une fois cd916448cb posé |
| §12.3 | aucun (pilot-173-174 et audit12 verts) | `signale-echt-12-3` 5/5 : un signal sur la vraie Schicht Ost (« Schicht ohne Besetzung · Ost · Mi 16.12., 6–14 Uhr »), aucun nom ; Kopie → rouge | **GETESTET-PRÊT** (lecteur) + BESOIN C1 : liste vide ≠ « nicht gelesen » |
| §9.4 | ergebnis-1218 | patch besoins/I158e/01 (5/5) | **BESOIN C1** (zone interdite, patch prêt) |
| §9.6 | ergebnis-1218 | patch 01 | **BESOIN C1** (patch prêt) |
| §10.5 | ergebnis-1218 | patch 01 | **BESOIN C1** (patch prêt) |
| §9.5 | aucun (sprache-1219, zwilling-suite-chromium verts) | rien de plus ici | **VERT sur la tête** ; banc vraies données de l'écran Krise à faire (zone krise) |
| §10.6 | aucun (pilot-173-174 vert) | rien de plus ici | **VERT sur la tête** ; banc vraies données à faire (zone selbst) |
| §9.1 | aus-octet-global-1219 5/10 | cause écrite | **BESOIN I148d** (banc c2 de la fenêtre aus-octet) |

Hors des 8 : §9.3 (aus-octet seul), §8.1, §8.2 et §10.3 (aus-octet + ergebnis) suivent les deux mêmes causes.
