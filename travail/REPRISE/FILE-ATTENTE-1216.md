# FILE D'ATTENTE — toutes les fenêtres arrêtées et leur travail (16.12, 18:25 Berlin)

Règle de la Chefin : **4 sessions au plus**. Quand une finit → l'archiver → lancer la suivante de la file (par lot), commit + push + `git ls-remote` après chaque lot.

## En cours (4/4)
| Session | id | Branche | Reste |
|---|---|---|---|
| PLANSPIEL-KORREKTUR | session_01XpNVG6aqAQfZUpvep6XF6j | reprise/planspiel-korrektur-1216 (eeb1698840) | dire le SHA VERT → pose ; puis FIDÉLITÉ (faits datés, plus de boucle), régression « Einstellen », ponts (file en lecture), Einstellen dans le Planspiel (niveaux 1–5, autopilot, Netz, Soll) |
| DISSECTION-2bis | session_01XpNVG4r3Puir2cvmnVgNN8 | reprise/ablaeufe-dissection-2-1216 | lecture ligne par ligne projets/LN + événement/détection/signal/niveaux/enchaînement/« Regler ohne Wirkung »/anciens Abläufe |
| DISSECTION-4bis | session_01XpNVG61sXh85aEtGUrH726 | reprise/ablaeufe-dissection-4-1216 | idem, bureau/transverses |
| DISSECTION-5bis | session_01XpNVG6vKgTXhSDSKvaJ6TN | reprise/ablaeufe-dissection-5-1216 | idem, jumeau/autopilot/crons + plafonds Schutz |

## File (dans cet ordre, par lot)
| # | Travail | Session à relancer / créer | Point de départ |
|---|---|---|---|
| 1 | **D-LOHN** : lecture ligne par ligne de la paie (autorisée par la Chefin), événements + branchement des déclencheurs, calculs NON modifiés, plafond Schutz paie → réglage (défaut 0) | NOUVELLE | après D2/D4/D5 ou dès qu'une place se libère |
| 2 | **VERNETZUNG** : relier tous les Abläufe (événement → Ablauf → suite), 5 niveaux réglables par Ablauf/pas/chaîne et QUI FONCTIONNENT (banc par niveau), plafonds Schutz réglables, corriger les « Regler ohne Wirkung », effacer complètement les anciens Abläufe périmés, signaux envoyés lisibles (pour la ville) | NOUVELLE | après D2, D4, D5 (+ D-LOHN) |
| 3 | **FIX-VITESSE** lots 1–4 PERDUS (jamais poussés) : à refaire (points 7, 8, 6 + garde 90 s Leitstand, WirkungVorab, dokumente_archiv_hinten + migration dokumente_work_mem) | session_01XpNVG6UMUUGGxoj9b9qfCs (archivée) | origin/reprise/pose-1216-e |
| 4 | **FIX-PROFILS** lots 2–6 (lot 1 partiel 2dbb830839, migration à renuméroter 20261216500000) | session_01XpNVG4ZcgiMtQpPTBe9Sas (archivée) | fusionner pose-1216-e |
| 5 | **FIX-COHÉRENCE** (mots vrais, glossaire, « du ») — jamais commencé | session_01XpNVG358PoPR15HGgErv5k (archivée) | pose-1216-e |
| 6 | **FIX-CHIFFRES** suite : lot 11 (TempoKarte, C3–C12) ; G22 et Bedarfsprognose de G19 bloqués par la paie → possibles avec l'exception paie | session_01XpNVG39rfDsAGgpZQPzWy5 (archivée) | 776333524e |
| 7 | **ADAPT-JUMEAU-2** reste : 34 filtres serveur [1-8], 8 ids trop longs, build 139/140 | session_01XpNVG6jQMWbgwhia81sNfo (archivée) | 01a239bf66 |
| 8 | **V2 vague 1+2 jamais intégrée** : v2-integration-1216, T-A (3 rouges keine-lohn), T-B, T-C (fini), T-D, R-A, R-B, R-C, R-D, v2-socle | T-A 01XpNVG6YzH7V7mnUkJ4XvKy, T-B 01XpNVG6FN8dxf1kr5VmNZZt, T-D 01XpNVG4hjpyJMxJaXenY8oy (archivées) ; R-* : nouvelles | intégrer sur pose-1216-e, clés AUS |
| 9 | **AUDIT 1–4** (chiffres, profils, vitesse, cohérence — lecture intégrale) | 01XpNVG5Kk2K1mQt13kRXTDR, 01XpNVG3tF5VERWDXmFPXcZt, 01XpNVG3ky2qBrHESfJJovSJ, 01XpNVG6MyFEFH4LhKCHPzcx (archivées) | branches audit-jumeau-1..4-1216 |
| 10 | **FIX-SERVEUR lot 5** : dédoublonnage file:* (148 Mo, 20,4 Mo en double) — plan seul, décision Chefin | — | 5-étapes dans le rapport FIX-SERVEUR |

## Travail que je fais moi-même (coordination)
- Pose prod de reprise/pose-1216-e dès le VERT du Planspiel (staging → produktion).
- Puis clés + migrations : 110000 (après clé kette_historie), clés chiffres/eine_quelle, 110100 + clé, 110200 + clé, clés heute_fenster/fenster_soll/ma_mindestens/prognose_klar, freigabe_vorab ; SIGNALE 300000 + clé + `signale_v2_cron_anwenden()` ; ADAPT 400000/400100/400200 + clés ablaeufe_v2 / jumeau_ablaeufe.
- Après 110000 : reposer les Soll des maillons devenus mesurés (règle : proposition de l'app, garde serveur).
- Réintégrer les fichiers des migrations 20261214120800–121100 (en prod, absents du dépôt ; branche reprise/l-1215).
- Mesures promises : regler/autonomie_lesen après lot 4, echo_still.
- Clés AUS à trancher : autopilot:geld_1214, planung:arbzg_streng, josan.arbzg_tor, plan:treffpunkt_nur_uk_kraft, hotfix:entlasten_1215, planung:woche_archivieren, tagesbericht:datenschutz, netz:qe_saisie_1202.
- Décisions Chefin : Lexoffice automatique, purge notifications > 90 j, file:*.

## Fait (16.12)
- Soll glied:2 = 1,00 et glied:3 = 0,97 posés staging + prod (ordre Chefin, « Auftrag der Chefin 16.12 »).

## Sessions fermées avec du travail NON POUSSÉ (constat 18:30) — à tenter de récupérer, une à la fois, quand une place se libère
Toutes coupées par la limite de 05:55 sauf FIX-VITESSE et D2 (fermées par moi sans vérifier — faute de coordination).
Procédure : rouvrir → « git status ; git log origin/<branche>..HEAD ; pousse tout ; git ls-remote » → fermer seulement après vérif du SHA distant.
| Session | id | Branche |
|---|---|---|
| FIX-VITESSE | 01XpNVG6UMUUGGxoj9b9qfCs | fix-vitesse-1216 — conteneur déjà réinitialisé : PERDU, à refaire |
| DISSECTION-2 (orig) | 01XpNVG7EAUtxdKaAhubXRDX | ablaeufe-dissection-2-1216 |
| DISSECTION-5 (orig) | 01XpNVG78HG7nKHExMNDggp5 | ablaeufe-dissection-5-1216 |
| FIX-COHÉRENCE | 01XpNVG358PoPR15HGgErv5k | fix-coherence-1216 |
| FIX-SERVEUR | 01XpNVG4jAAS8p3NLWcTAuMw | fix-serveur-1216 |
| V2 T-A | 01XpNVG6YzH7V7mnUkJ4XvKy | v2-t-a-1216 |
| V2 T-B | 01XpNVG6FN8dxf1kr5VmNZZt | v2-t-b-1216 |
| V2 T-D | 01XpNVG4hjpyJMxJaXenY8oy | v2-t-d-1216 |
| AUDIT-1 | 01XpNVG5Kk2K1mQt13kRXTDR | audit-jumeau-1-1216 |
| AUDIT-2 | 01XpNVG3tF5VERWDXmFPXcZt | audit-jumeau-2-1216 |
RÈGLE DÉSORMAIS : aucune session n'est fermée sans « pousse + git ls-remote » vérifié par moi (SHA distant = SHA local) et unpushed_work=false.
