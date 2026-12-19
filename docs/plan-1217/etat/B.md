# État de la fenêtre B (SESSION B, colonne B) — mis à jour toutes les 10 min

**Mise à jour** : 18.12.2026, 23:06 UTC (POSE N À BLANC en cours : reprise/pose-1218-n-essai acbc9565d5 ; série UTC + Berlin en cours ; besoins-c2 en attente du sha final)
**Branches** :
- `reprise/ablaeufe-katalog-1217` : B1 à LOT 52 (3293bf48d9) ;
- `reprise/b51-auto-max-1217` : LOT 51 et 51b, partie de pose-1217-i (202000 et 202100 POSÉES en prod, clé auto_max AN) ;
- `reprise/c8-c5-machbarkeit-1217` : depuis pose-1217-j @ de7348af1b, C5 ;
- `reprise/b53-auto-max-nachzug-1217` : depuis b51 @ 17d1cc9495 + merge du LOT 52 (3293bf48d9) + merge de pose-1217-j (de7348af1b), LOT 53 ;
- `reprise/b54-lohn-reliee-1218` : depuis pose-1217-k @ 71cde215fe, LOT 54 ;
- `reprise/b55-bout-en-bout-1218` : depuis pose-1217-k @ c765798394, LOT 55 ;
- `reprise/b56-pont-1218` : depuis pose-1217-k @ 0879ecaa5a + merge du LOT 55 (46694d7ed4), LOT 56 ;
- `reprise/b57-pont-res-1218` : depuis b56 (607b77687f), LOT 57 ;
- `reprise/b58-pont-plan-1218` : depuis b57 (71a7763f27), LOT 58 ;
- `reprise/b59-pont-netz-1218` : depuis b58 (ef63301812), LOT 59 ;
- `reprise/b-garde-paie-k-1218` : depuis pose-1217-k @ ff5f0ed15b, correctif gardes paie PRÊT (5eab72425d) — renommages seuls, aucune garde touchée ; 63 fichiers × UTC + Berlin verts (1108 tests), build 142/400, 0 hôte ; paie (1064 fichiers lohn de src/supabase/scripts) identique à la prod de7348af1b ;
- `reprise/b59-pont-netz-k-1218` : LOT 57-59 rebasés sur le correctif, PRÊT 0a800931b5 — série 349 fichiers × UTC + Berlin verte après classement de stufe-v1 (4 importeurs) et b6bis-wa-leser-garde (plan.js) ; build 142, 0 hôte ;
- `reprise/b-ablaeufe-1216-1218` : depuis pose-k @ ff5f0ed15b, bancs tests/ablaeufe-1216 (e940e88c79) PRÊT — d2-banc 10/10, katalog-banc 8/8, d2-alt-zuordnung 4/4, dlohn 8/8, vernetzung-banc 7/7 ; D5/D5bis réparés sur `reprise/b-ablaeufe-d1d5-1218` ;
- `reprise/b-ablaeufe-d1d5-1218` : depuis b-ablaeufe-1216-1218, D5/D5bis (970af80c2d) PRÊT — d5-abdeckung 5/5, d5bis 11/11 ;
- **RESTE D1 (décision COORD 18.12 : pas maintenant)** : d1-dissection 8/9. La lecture D1 n'a jamais été finie (les lots abwma1, app3, app4 et bestdurch2 n'ont jamais été commités) : environ 80 fichiers (abwesenheit, bestaetigung, durchfuehrung, ma-*) et App.jsx 6746-14248, ≈ 26 000 lignes ; abwesenheit reste fermé. Les 2 petits écarts sont NON corrigés : le moindre changement de D1.json change KATALOG, puis les migrations posées 120300/120500/120600/120700 et domaenen.gen.js. D1.json est aussi décalé de ses entrées (482 gestes contre 488 en régénérant).
- `reprise/b60-pont-projekte-1218` : LOT 60 pont projekte, PRÊT a1de317ec3 — série 468 fichiers × UTC + Berlin verte (1058-c et stufe-v1 classés, aucune garde affaiblie) ; build 142, 0 hôte ;
- `reprise/b-l-paie-banc-1218` : depuis pose-1217-l @ 657fa6e8c1, PRÊT 63b960e2fe — inverse 202300 compatible 450000 (c8c496960b, wirkung-paie-pglite 4/4) + ordre NACH de vertretung-pglite (rouge préexistant de l, 24/24) ; gardes paie UTC + Berlin vertes ;
- `reprise/audit-17-1218` : AUDIT §17 PRÊT 2731ac02db — AUDIT-17.md (45 constats), concept:v2_pilot_1218 AUS ; série de garde 69 × 2 verte hors épingles styles.js (préexistant pose l, RACCORD) ; build 142 ;
- `reprise/b-k1-zweiter-1218` : K1 PRÊT dcd5d96544 — 20261218550000 second responsable (clé v2audit:k1_zweiter_1218 AUS) + ETAT-CIBLE ueberwachung rendue ; série 15 × 2 verte ; build 142 ;
- `reprise/plan-1217` docs/plan-1217/allumage-pose-m.md § 12 (pont, 65e7aa839a) : écrit, rien allumé ;
- ROUGE PRÉEXISTANT pose l (signalé 22:14) : les épingles de src/styles.js (chiffres-einsatz, einsatz-ruhig, gewohnheit-ruhig, hotfix-wochenplan, lager-zuordnen, uhrzeit-lesen 1215) sont rouges à cause de 4d335bf1ec ;
- `reprise/b-pilot-coherence-1218` : depuis c2-population 5dc7987ade + audit-17, PRÊT a67f20eaa8 — relecture pilot1218 ↔ compte 2 : droits tenus ; E1 (population élargie par profil inconnu) et E2 (correction sans rejeu) dans des fichiers c2, non touchés ; E3/E4 corrigés chez moi ; rapport PILOT-COHERENCE-1218.md ;
- K4 : déjà dans pose m (QUELLEN 9b206245ab, concept:v2_vergleich_tranche_1218), pas refait ;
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
| 54 | 6ef9c22729 | b54-lohn-reliee | Lohn reliée : domaine lohn, 177 gestes, 35 exécuteurs sur portes existantes ; plafond 0 levé clé AN | 20261217202300 | vernetzung:wirkung_lohn_1217 |
| 55 | 487a32765e | b55-bout-en-bout | preuve de bout en bout, 11 domaines ; objet porté par V7 ; pupitre ouvert à la paie (plafond 3) | 20261217202400 | vernetzung:wirkung_lohn_1217 |
| 56 | 6ae446eddb | b56-pont | le pont : un Ablauf fini à la main lance ses suites (92 Abläufe, Verlauf/RPC/dépôts) | — | vernetzung:pont_1218 |
| 57 | 448d5f3d32 | b57-pont-res | le pont, domaine res : 28 fins à la main (table + 2 appels explicites), 17 automatiques ; 57 fins de retour sans suite | — | vernetzung:pont_1218 |
| 58 | 8138db4110 | b58-pont-plan | le pont, domaine plan : commandes (lib/befehle.js), 16 fins à la main ; 20 non suivies (App.jsx 9, automatiques 9, doublon, orpheline) | — | vernetzung:pont_1218 |
| 59 | (en cours) | b59-pont-netz | le pont, domaine netz : 6 fins à la main (RPC Tagesbericht, Ketten) ; 24 non suivies (21 D5 automatiques, AssistentFrage, 2 suites automatiques) | — | vernetzung:pont_1218 |
Les détails et les chiffres de chaque lot sont dans `docs/stand-1217/B.md` (LOT 53 : sur b53). Toutes les clés sont AUS par défaut. Toutes les migrations sont ÉCRITES ; c'est la coordination qui les applique.

## PRÉSENT
- LOT 58 « pont plan » PRÊT (ef63301812), envoyé.
- **LOT 59 « pont netz »** sur `reprise/b59-pont-netz-1218` (WIP 4619063824 poussé).
  - Table pontDomaenen/netz.js (6 : RPC Tagesbericht avec condition, Ketten par sorte) ; 24 non suivies avec raison. Aucun module touché.
  - Bancs : pont-netz 4/4 (UTC, Berlin), b59 2/2 (UTC).
  - Étape exacte : série UTC + Berlin en cours ; puis build, cmp paie, « B LOT 59 PRÊT » ; puis domaine suivant : projekte (21).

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
- `reprise/pose-1218-n-essai` : POSE N À BLANC depuis pose m 0c73d7f661 (+ tête 2a5c88e806) — 14 fusions faites (journal des conflits dans docs/plan-1217/POSE-N-ESSAI.md à venir) ; besoins-c2 en attente du PRÊT QUELLEN ;

## 19.12 00:35 UTC — LOT projekte-deckel PRÊT
- reprise/b-projekte-deckel-1218 @ 48e8da908d : client pj ≤ 2 (paie ≤ 1, déjà existant), ln.nachtragAbrechnen ≤ 2 ; migration 20261218600000_projekte_deckel + inverse exact (sauvegarde), 202200 figée (autoMax.202200.json).
- Audit DOSSIER --rejouer : 0 défaut. Série ciblée 89 fichiers UTC+Berlin : 87/89 verts dans chaque fuseau. Rouges déjà sur la base (b6bis 520000, registre-recette audit-terrain), corrigés dans la pose m. Build factice 156 assets, 0 hôte.
- Ensuite : pose n essai, fin de la série vague 2 (284/440 UTC), puis Berlin limité, vague 4.

## 19.12 01:28 UTC — pose n essai vagues 4–6 + correctifs d'audit
- Essai `reprise/pose-1218-n-essai` @ 101168038d (vague 6 9a34acaa0f + rapport POSE-N-ESSAI.md §4–7). Build factice 161 assets, 0 hôte.
- Correctifs PRÊTS : A14/A21 `reprise/b-audit-a14-a21-1219` b6ba18d476 ; A36 `reprise/b-a36-rueckgaengig-1219` a7f4755872.
- Diagnostics envoyés à COORD : lage-null (QUELLEN H × TERRAIN), liste-karte/montages (bases figées, compte 2), pilot-173-174 (compte 2),
  stufe-v1 (P probe.js), audit-schirm-rendu (V2-MZ), chromium ×4 (27 ROUGES / 54 RACCORD), wache 12/13 (71 × 75).
- En cours : bancs vague 6 (39 fichiers UTC+Berlin), fin de la série d'après vague 4.
