# Preuve de lecture des documents de reprise — COORD2 (compte 2), 19.12.2026

Bus reprise/plan-1217 @ 402fd48461. Empreintes sha256 : `sha256.txt` (même dossier).
Lecture faite PAR MOI (COORD2), ligne par ligne, avec numéros de ligne, sauf la partie B (7 gros fichiers lus par 7 agents, voir B — dit honnêtement).

## A. Lus par COORD2 lui-même

| Fichier | Lignes | Plage lue | Faits cités (ligne) |
|---|---:|---|---|
| REPRISE-COORD-COMPTE2.md | 285 | 1-285 | §1 prod e975655dc8 bundle index-Dh1eJneK.js ; §2 file de 8 déploiements, n°1 ROUGES lesbar 742efa43ac ; §3 pose n, 25 migrations ; fin = mon annonce de reprise |
| ARRET-1219.md | 16 | 1-16 | une ligne par fenêtre : C, SELBST, RECETTE, MZ, PLANSPIEL-2, RACCORD, COORD, TERRAIN, ROUGES, P, PLANSPIEL-3, QUELLEN, DOSSIER, B, V2, PLANSPIEL |
| coord-compte1/HISTORIQUE-COMPTE1.md | 146 | 1-146 | §1 13 déploiements 05:58→09:30 (hotfix7 … e975655dc8) ; §2 13 décisions ; §4 plan en 12 points ; §6 les 14 fenêtres |
| coord-compte1/INVENTAIRE-LOTS.md | 1259 (+ fin sans saut) | 1-1260 | l.1061 ESSAI c2-bilan-2-1219 34cce52ead ; l.1107 ESSAI c2-prod-r0-controle a32219d730 ; l.1111 « AUTRE — 145 branches (PROD 93, ESSAI 22, AUCUN 30) » ; l.1144 archive/planspiel-1219/fenster-ed02f72820 = 2e hotfix keine_fakezahlen ; l.1259 PROD hotfix-uuid-vide-1219 cea3d43f3d |
| controle/REPRISE-PROMPT-COORD-ancien.md | 189 | 1-189 | l.14 prod e975655dc8 ; l.42 lesbar 742efa43ac → reprise/hotfix-prod-lesbar-1219 ; l.59-65 revue SELBST V2 R2 (6 points) ; l.101 jamais "an" dokumente:blob / kv.spiegel_fehler_alarm / fix:ma_suche_ersatz_1218 ; l.113 5 PRÊT c2 en conflit ; l.175-189 sessions compte 1 |
| controle/LISTE-RESTE-V2-1218.md | 96 | 1-96 | l.7-9 trois études (429 / 690 lignes / Planspiel 11 lots E0-E10 ≈113 Std.) ; l.15 « Rien de la V2 n'est visible en production » ; l.85 prix renfort/location/nuit = décision de la Chefin ; l.94 ≈ 300-350 h |
| controle/a-livrer.txt | 157 | 1-157 | l.1 c24-garde-f-1217 +87 ; l.47 c2-a-ids-1219 +766 ; l.157 recup-historique-1217 +5 |
| controle/cles-aus.txt | 127 | 1-127 | l.12 concept:v2_echte_daten_1217 ; l.44 fix:ma_suche_ersatz_1218 ; l.127 zwilling_zeile_profile:157 |
| controle/allume21.txt / allume23.txt / allume31.txt | 21 / 23 / 31 | en entier | 21 : l.1 v2_ecran_lage_1217 → l.21 v2_krise_voll_1218 ; 23 ajoute ecran_krise et ecran_vergleich ; 31 : l.29 fix:v2_geld_sicht_1218, l.30-31 v2audit:g3/g6 |
| controle/regles-fenetre.txt | 15 | 1-15 | l.3 fenêtres : pas d'agents ; l.10 planspiel-1215-sicherheit ~24 min/fuseau, timeout 3600 ; l.13 état toutes les 10 min |
| controle/weg.sql | 7 (l.1 = 47 253 car.) | 1-7 | l.1 = uniquement la liste VALUES de 1 378 paires (Ablauf, nr), 526 Abläufe distincts (compté) ; l.2 verwaist ; l.3-6 ref (signale_v2_plan, netz_schutz_klassen, vernetzung_folgen) ; l.7 ziel |
| controle/smoke.sql, smoke3.sql | 14 / 14 | en entier | 4 RPC chacun (zwilling_regler_lesen… / zwilling_meine_ablaeufe…), en chefin |
| controle/qfull.mjs, q.mjs, mig.mjs | 3 / 3 / 8 | en entier | mig.mjs l.8 inscrit schema_migrations |
| controle/gen-resolve.sh, merge-suite.sh, run-tests.sh, run-tests2.sh, nach-union.mjs, resolve-commun.py, refresh-reprise.py, ids-zaehlen.sql | 9/14/10/10/13/32/46/29 | en entier | gen-resolve l.4 trois générés ; merge-suite l.10 états en theirs ; ids-zaehlen l.9-10 18 ids longs ↔ courts |

## B. Lus par 7 agents (fichiers trop gros pour un seul contexte : ≈ 900 Ko)

Chaque agent a lu chaque ligne par morceaux contigus, sans trou ; preuves complètes jointes (un fichier .preuve.md par fichier) :

| Fichier | Lignes | Morceaux | Preuve |
|---|---:|---|---|
| etude-1.md | 645 | 13 (1-50 … 601-645) | etude-1.preuve.md |
| etude-2.md | 908 | 11 (1-80 … 801-908) | etude-2.preuve.md |
| etude-3.md | 1060 | 7 (1-150 … 901-1060) | etude-3.preuve.md |
| concept-v2.md | 1800 | 3 + 3 (1-300 … 1501-1800) | concept-v2-a/-b.preuve.md |
| non-fusionnees.txt / cles-an.txt | 1099 / 1219 | 3 + 3 | nonfus-clesan.preuve.md |
| recentes.txt, oublis.txt, oublis2.txt, oublis3.txt, oublis-cherry.txt | 470/230/236/251/86 | voir preuve | recentes-oublis.preuve.md |

## C. Ce que la lecture change (décisions prises)
- Règle pathspec paie corrigée (trou trouvé par V2 : le dossier src/modules/lohn/ passait) : `':(exclude,icase,glob)**/lohn*' ':(exclude,icase,glob)**/lohn*/**' ':(exclude)src/modules/lohn' ':!src/lib/woche.js'`.
- repli-22 67bf8b58b0 REFUSÉ par SELBST (ids bruts) alors que B l'a posé : clés AUS, rien en prod ; correctif confié à I172.
- Fusion prod → essai (22 conflits) confiée à PLANSPIEL-3 + SELBST.
- J1 (scénario téléphone staging) NON JOUÉ : il faudrait ouvrir .env.staging.users, interdit.
