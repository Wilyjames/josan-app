# ÉTAT serene-cray — 2026-11-05 13:35 Berlin (LENTEUR + PROPOSITION Dispo à froid)
- branche : claude/serene-cray-0ys45e @ ac5ce7261 (base intégration 0598b1e1f, fusionnée sans rebase). Code seulement, invariants de lignes tenus, aucune écriture en base, aucun déploiement.
- fait — LENTEUR, un commit par cause, pour le train 16 :
  1. a0b701e82 perf(diagnose) — sammler.js : les Schichten du plan se déplient une fois par plan (WeakMap sur q.weeks + einsatzWeltStand), plus à chaque source. 10 recalculs de l'auto-contrôle (60 MA × 46 sem., 16 560 Schichten) : 1 833 → 658 ms, empreinte identique. Banc perf-0511/diagnose-schichten-einmal.test.js.
  2. cbddc854a perf(diagnose) — GateSweepTafel.jsx : tableaux Gate Sweep / Seiten-Abdeckung en memo (export par défaut gardé en fonction). ~20 ms prod / 30–60 ms dev évités par re-rendu, ~10 re-rendus à l'ouverture. Banc perf-0511/diagnose-tafel-gemerkt.test.js.
  3. 6b9aabaa4 perf(dispo) — zentralen.js : zentraleVon / menueZentrale mémorisées par clé de contenu du NAV (copie rendue, cache borné 2000). menueZentrale 30→12 ms (desktop) / 61→16 ms (390 ×4) ; rendu Dispo 190→173 / 408→220 ms. Banc perf-0511/dispo-menue-zentrale-gemerkt.test.js (équivalence mot pour mot avec l'ancienne règle sur 200 NAV tirés au sort).
  4. eb03a6ff6 perf(dispo) — App.jsx (2 lignes remplacées sur place, 22520 tenu) : planSaetze (beifahrerPlanQuelle) n'est plus calculé hors de la vue plan (ses 2 lecteurs le jetaient déjà) ; ≈ 26 ms au démarrage 390 ×4. Banc perf-0511/dispo-plan-saetze-nur-auf-dem-plan.test.js. Vérifié par un second agent (accepté). Revue adversariale des 3 premiers : aucun défaut.
  Tests : Diagnose 65 fichiers + audit-schirm-rendu verts ; menu/zentralen 22 fichiers verts ; chaîne LAUF 4 verte (horodatages seuls).
- PROPOSITION (ac5ce7261) : docs/BUSINESS-AUDIT-20261104/PROPOSITION-DISPO-FROID.md — chemin JS par module (enchevêtré : couper tout Lohn ne libère que 33 Ko gz), coupures C1–C5 (C1 prête en patch, ≈ −56 Ko gz, non appliquée), CSS S0–S6. Aucun code structurel dans src.
- constat (non corrigé, à décider) : Dispo à froid einsatzleiter = 4,5 s desktop, 6,2 s téléphone 390 (seuil 5 s). Fil principal ~5 s dont ~2,3 s analyse/compilation du JS (2,26 Mo gz / 7,4 Mo bruts), 268 ms appStilEinsetzen (feuille globale), 0,4 s de recalcul de style (145×). Ce reste est structurel (découpage du bundle, CSS) : chantier à part, pas fait.
- en cours : rien.
- prochain : recâblage du tutoriel dès qu'ETAT-refonte liste un écran livré.
- besoin : rien. 2 bancs E9 rouges attendus non touchés (manifeste après pose prod).
