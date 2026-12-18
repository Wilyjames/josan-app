# État de la fenêtre B (SESSION B, colonne B) — mis à jour toutes les 10 min

**Mise à jour** : 18.12.2026, 16:50 UTC (fenêtre B relancée le 18.12 à 14:00 Berlin, session_016ocQJZoDkm3LW5tC9Qteu2 ; coordination session_016ocQJatBBaZirdExaWcnyL).
**Branches** :
- `reprise/ablaeufe-katalog-1217` : B1 à LOT 52 (3293bf48d9) ;
- `reprise/b51-auto-max-1217` : LOT 51 et 51b, partie de pose-1217-i (202000 et 202100 POSÉES en prod, clé auto_max AN) ;
- `reprise/c8-c5-machbarkeit-1217` : depuis pose-1217-j @ de7348af1b, C5 ;
- `reprise/b53-auto-max-nachzug-1217` : depuis b51 @ 17d1cc9495 + merge du LOT 52 (3293bf48d9) + merge de pose-1217-j (de7348af1b), LOT 53 ;
- `reprise/b54-lohn-reliee-1218` : depuis pose-1217-k @ 71cde215fe, LOT 54 ;
- `reprise/plan-1217` : seulement ce fichier.
**Mise en prod** : je n'ai aucun accès. Ce que je sais vient de la coordination : verw était déjà AN en prod ; les lots 45 et 46 sont dans pose-1217-h ; pose-1217-i contient les lots jusqu'au 49. Le reste dépend de ses poses.

## PASSÉ (tous les lots, 17.12.2026)
| Lot | sha | branche | contenu (une ligne) | migration | clé |
|---|---|---|---|---|---|
| B1 | 4591c1f11b | ablaeufe-katalog | D2 fini (fristUmziehen, d2-alt-zuordnung, D2.md) | — | — |
| B2 | 845810acf7 | ablaeufe-katalog | D-LOHN fini (67 Abläufe, lots 01/03/05/06, vorschuss tranché) | — | — |
| B3 | af80c068cc | ablaeufe-katalog | catalogue unique D1–D5 + LOHN (700 Abläufe, 67 anciens ids) | — | — |
| B4 | 817e659728 | ablaeufe-katalog | spécification VERNETZUNG (53 lots chiffrés) | — | — |
| V1 | fc2b2ee7d8 | ablaeufe-katalog | lecteur unique du niveau (stufeFuer + vernetzung_stufe) | 20261217120000 | concept:vernetzung_1217 |
| V2 | 15c149b2ec | ablaeufe-katalog | les quatre lecteurs passent par le lecteur unique | 20261217120100 | vernetzung:leser_1217 |
| V3 | 913441c5a1 | ablaeufe-katalog | chaque Schutz devient un Regler | 20261217120200 | vernetzung:schutz_regler_1217 |
| V4 | 879a6f47af | ablaeufe-katalog | héritage le long des chaînes, zwilling_ablauf_stufe | 20261217120300 | vernetzung:kette_1217 |
| V5 | 452d7877d7 | ablaeufe-katalog | exécuteurs communs des niveaux 2, 3, 4 (ordres) | 20261217120400 | vernetzung:ausfuehrer_1217 |
| V6 + verw.1a (LOT 10) | f5d8f548b8 | ablaeufe-katalog | lanceur commun, Abweichungen | 20261217120500 | vernetzung:wirkung_verw_1217 |
| 11 | b7ccb3a1ea | ablaeufe-katalog | verw.1b Audit-Mappe, Nachfassen QM | — | wirkung_verw |
| 12 | 19cf6355e8 | ablaeufe-katalog | verw.1c Arbeitsunfall | — | wirkung_verw |
| 13 | 11a3e95a63 | ablaeufe-katalog | verw.1d Dateien (12 Abläufe) | — | wirkung_verw |
| 14 | d7bc2b3279 | ablaeufe-katalog | verw.1e Datencenter (3) | — | wirkung_verw |
| 15 | 3f9c35a607 | ablaeufe-katalog | verw.2a registre du Datencenter | — | wirkung_verw |
| 16 | 44146fb901 | ablaeufe-katalog | verw.2b–2c Papierkorb … Demo, Stammdaten (18) | — | wirkung_verw |
| 17 | e4503d6516 | ablaeufe-katalog | verw.3a Dokumente, Nachweise (8) | — | wirkung_verw |
| 18 | 872259a620 | ablaeufe-katalog | verw.3b Urlaub, Schulung, Kosten, Medizinisch, PSA (9) | — | wirkung_verw |
| 19 | fa988238f0 | ablaeufe-katalog | verw.3c, banc de couverture : verw complet | — | wirkung_verw |
| 20–24 | 4eb7942577, 1c721bc2b7, f89f715269, 1227a51798, e1d2da2da4 | ablaeufe-katalog | plan.1 à plan.6 (131 Abläufe) | — | vernetzung:wirkung_plan_1217 |
| 25 | 9d70902457 | ablaeufe-katalog | terrain (45) | — | vernetzung:wirkung_terrain_1217 |
| 26 | f0cf238a9c | ablaeufe-katalog | res (65) | — | vernetzung:wirkung_res_1217 |
| 27 | 7209b19ad1 | ablaeufe-katalog | komm (52) | — | vernetzung:wirkung_komm_1217 |
| 28 | 5fba3f2fe8 | ablaeufe-katalog | netz.1 et geld | — | wirkung_netz, wirkung_geld |
| 29 | aa24229f43 | ablaeufe-katalog | ln, projekte, notation | — | wirkung_ln, wirkung_projekte, wirkung_notation |
| 30 | a979211a9c | ablaeufe-katalog | netz.2–3 (71 Regler classés) | — | — |
| 31 | 8bcb158eea | ablaeufe-katalog | frist.einheit | — | vernetzung:frist_einheit_1217 |
| 32 | ac4739eb01 | ablaeufe-katalog | autonomieMelden (le clic qui navigue) | — | vernetzung:autonomie_beleg_1217 |
| 33 | eacdaf0eaf | ablaeufe-katalog | V7 : le signal de fin lance les suites | 20261217120600 | vernetzung:ereignis_1217 |
| 34 | 706bf92adb | ablaeufe-katalog | V8 socle, plafond « kreis » | 20261217120700 | vernetzung:luecken_<dom>_1217 (×10) |
| 35 | dc31df1db4 | ablaeufe-katalog | Melder V7 importé statiquement | — | — |
| 36 | e3b04e168d | ablaeufe-katalog | V6.reprise verw | — | — |
| 37 | 8a4c6e2958 | ablaeufe-katalog | V6.reprise plan.r1 | — | — |
| merge | 0f69f66580 | ablaeufe-katalog | pose-1217-f @ f911167e91 | — | — |
| 38 | 5038b955b5 | ablaeufe-katalog | V6.reprise plan.r2 (App.jsx, befehle) | — | — |
| 39 | c035709f90 | ablaeufe-katalog | V6.reprise terrain | — | — |
| 40 | 86635566cd | ablaeufe-katalog | V6.reprise res | — | — |
| 41 | 7a02de062f | ablaeufe-katalog | V6.reprise komm | — | — |
| 42 | 561f75fb1f | ablaeufe-katalog | V6.reprise netz (raisons structurelles) | — | — |
| 43 | 054dc90cf2 | ablaeufe-katalog | V6.reprise geld | — | — |
| 44 | 58db2633ad | ablaeufe-katalog | V6.reprise ln (paie intouchée) | — | — |
| 45 | 70ba1b4c53 | ablaeufe-katalog | V6.reprise projekte | — | — |
| 46 | d36d872554 | ablaeufe-katalog | V6.reprise notation (Art. 22 DSGVO) | — | — |
| 47 | 71e8a14e54 | ablaeufe-katalog | V9a admin-accounts hors de la fenêtre | — | vernetzung:admin_tuer_1217 |
| 48 | 9a4e6eacde | ablaeufe-katalog | V9c porte ich (identité de session) | — | vernetzung:ich_1217 |
| 49 | de07d39b0b | ablaeufe-katalog | V9b brouillon structuré, res | — | vernetzung:entwurf_objekt_1217 |
| 50 | ef72c8b123 | ablaeufe-katalog | V9b komm | — | entwurf_objekt |
| 51 | 104db61896 | b51-auto-max | AUTO-MAX : Abläufe hors paie au plafond du code, trigger qui rabat | 20261217202000 | vernetzung:auto_max_1217 |
| 51b | 3d3cfdd538 (+17d1cc9495) | b51-auto-max | merge du LOT 50 (c61294aaa6), --deckel, catalogue du Zwilling à la grenze | 20261217202100 | auto_max |
| 52 | 3293bf48d9 | ablaeufe-katalog | V9b ln et projekte, brouillon structuré (PRÊT, pas en prod : pose k) | — | entwurf_objekt |
| 53 | 552e829f28 | b53-auto-max-nachzug | delta AUTO-MAX : 6 Abläufe ln/projekte au nouveau plafond ; 202000 figée (gel) ; merge pose-j ; lecteur wache1 ; T12 alt_weg | 20261217202200 | auto_max |
| C5 | 15171199df | c8-c5-machbarkeit | formule du Erlös de la Machbarkeit : « 7,83 Std. » (2 déc., virgule) ; aucun écran ne la rend | — | hotfix:chiffres_c5_1217 |
| 54 | (voir PRÉSENT) | b54-lohn-reliee | Lohn reliée : domaine lohn, 177 gestes, 35 exécuteurs sur portes existantes ; plafond 0 levé clé AN | 20261217202300 | vernetzung:wirkung_lohn_1217 |
Les détails et les chiffres de chaque lot sont dans `docs/stand-1217/B.md` (LOT 53 : sur b53). Toutes les clés sont AUS par défaut. Toutes les migrations sont ÉCRITES ; c'est la coordination qui les applique.

## PRÉSENT
- LOT 53 et C5 : fusionnés dans pose-1217-k (71cde215fe) par la coordination.
- **LOT 54 « Lohn reliée » PRÊT** sur `reprise/b54-lohn-reliee-1218` (depuis pose-1217-k 71cde215fe).
  - `src/lib/vernetzung/wirkung/lohn.js` (72 Abläufe, 177 gestes, un par pas) + `lohnReprise.js` (35 exécuteurs, portes existantes, import dynamique) ; plafonds : 3 nach Ja ×34 (argent/envoi), 4 ×1 (lecture : Sperren prüfen), 2 ×86 (objet de l'écran), 1 ×56 (calcul du Lohnmotor, miroirs serveur, écran, gestes du MA/EL).
  - lauf.js (+ lohn, lohnWirkung), stufe.js (plafond 0 levé clé AN), ereignis.js (suite de paie part clé AN). Migration 20261217202300_vernetzung_lohn (+ inverse exact) : wirkung_an + lohn ; vernetzung_stufe sans plafond 0 clé AN ; aucune donnée, aucun niveau changé (pas de delta : --deckel ajoute les 71 Abläufe de paie marqués paie, 202000/202100/202200 inchangées).
  - Bancs UTC ET Berlin, 60 fichiers (src/lib/vernetzung tous dont wirkung-lohn 10/10 et wirkung-lohn-pglite 3/3, vertretung-pglite 24/24, garde-paie 4/4, t34-keine-lohndaten 3/3, sim5-x04 17/17, auto-max 6/6, T12 6/6, wache1 9/9, wache2 8/8, autopilot-1214 33/33, v2 ×3) : Berlin 60/60 (432 tests) ; UTC 59/60 puis wirkung-verw-1a corrigé (assertion « la paie n'a pas de clé » remplacée par la règle du 18.12) et revérifié 15/15.
  - Paie : 439 fichiers (lohn*, lohnsaetze*, src/lib/lohn*, src/modules/lohn/**, woche.js, vertretungQuelle.js, lohnPruefung.js, AbwesenheitenView.jsx) identiques à l'octet à pose-1217-k. Build factice 139 (≤ 400), 0 hôte.
  - Étape exacte : « B LOT 54 PRÊT » envoyé ; attendre le lot suivant.

## FUTUR (dans l'ordre)
1. Lot suivant demandé à la coordination.
2. LOT 53 en pose : clé auto_max déjà AN → appliquer 202200 ; retour : inverse 202200, puis 202100, puis 202000. 202000 ne se rejoue plus après 202200. Si un lot ultérieur monte encore un plafond : `--deckel` puis NOUVELLE migration delta (202200 posée = figée elle aussi).
3. Recadrage (Chefin) : plafond = ce que le code permet ; niveau 1 seulement pour impossibilité technique ou raison légale (Art. 9, signature, fait physique, Art. 22) ; 4 avec Rückgängig ; 3 avec Ja (argent, messages, relances, paie par sa porte).
4. Constats hors lot, à la coordination : `/scratchpad.log` reste à la racine (signalé, pas supprimé).

## Règles de travail
- Commits : `git -c user.name=REPRISE -c user.email=reprise@bus commit`, chemins explicites, sans Co-Authored-By.
- Build factice seulement. Tests avec `NODE_OPTIONS=--max-old-space-size=4096`, un fichier à la fois, --maxWorkers=1, UTC et Berlin.
- Aucun sous-agent ni workflow.
- Toutes les 10 min : (1) WIP poussé sur la branche ; (2) ce fichier sur `reprise/plan-1217` (worktree séparé, ce seul fichier).
