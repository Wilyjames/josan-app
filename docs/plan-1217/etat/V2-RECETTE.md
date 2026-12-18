# État V2-RECETTE (session_016ocQJarDNJwT9T71E5Qs6N)

Mis à jour : 18.12.2026 ~15:00 UTC (16:00 Berlin)

## PASSÉ
- LOT 1 livré : reprise/v2-recette-1217 @ c959ef5c1a6f (68 cas verts UTC + Berlin ; R36 ziel corrigé ; R25 gedaechtnis/wirtschaft.js). Fusionné par la coordination dans reprise/pose-1217-k.
- LOT 2 (ordre coordination 18.12 ~15:07) : branche reprise/v2-recette2-1218 depuis origin/reprise/pose-1217-k (1d6f26d11e).
- Écrit : src/modules/v2/recette/__tests__/r34-ecrans-chromium.test.js — vrais écrans ansicht (Lage-Kopf + Lage d'aujourd'hui, Wochenplan via PlanZwilling, Dossier 17.2, Vergleich, Krise), clés concept:v2_ecran_*_1217 AN : 390/768/1440/1920 × clair/sombre (largeur, éléments hors fenêtre, montants ≥ 12 px, mot + icône, contraste ≥ 4,5 via canvas), clavier seul + retour au contexte + langue (de seule), §17.2 étapes 1–7 (même id Lage/Wochenplan/Dossier, sans renfort, sites inversés, dimanche, source coupée), espions de toutes les portes d'écriture du navigateur, contre-épreuves (écrans sabotés ; espions). 14/14 UTC, 14/14 Berlin.
- Pièges notés : color-mix rend oklab() en style calculé (lecteur canvas obligatoire, sinon faux contraste 3,13) ; l'app coupe le débordement du document (contrôle élément par élément) ; l'app ouvre IndexedDB josan-dateien au chargement (src/lib/files.js, lecture de la file hors ligne) → noté à part, seules put/add/delete/clear comptent.
- Vergleich/Krise : monde du ch. 09 (autres engagements), leurs pastilles n'ont pas d'id (data-verdikt-id="") : pas le même objet que la tranche 17.2 ; étape 5 prouvée sur Lage/Wochenplan/Dossier (le comparateur de la tranche = tableau einzeln/zusammen du Dossier).

- R34 étendu à la Selbstständigkeit (porte de banc, « setzen » noté comme écriture) : r34-ecrans-chromium 14/14 UTC.
- R33 écrit : src/modules/v2/recette/__tests__/r33-recette-pglite.test.js — base entière (weltAufbauen), read_from simulé : ① exercice V2 + domaines AN (alarme verw part, tic komm tourne) ② V2 coupé au milieu : aucune migration ni fonction ne lit concept:v2_*, parcours d'hier identique ③ clés de domaine absentes / AUS / maîtresse seule / maîtresse AUS / valeurs illisibles / read_from supprimé : 55000 et { an: false }, rien écrit ④ GF relit faits (zwilling_fakten_lesen), cloches (glocke_meldungen), trace automatisch. 4/4 UTC.
- katalog : R33 → r33-recette-pglite, R34 → ansicht + r34-ecrans-chromium ; beweise VORBEHALT R33/R34 mis à jour ; générateur : §17.2 avec les tests écrans. Commit d7009ff599.

- Série lauf2 sur d7009ff599 : 55 fichiers par fuseau (54 V2 + hf1-zeile11) ; UTC 849/850, Berlin 849/850. Seul rouge, HÉRITÉ de pose-1217-k (aucun de mes fichiers) : v2/zeit/__tests__/zeit.test.js « AUS = l'app identique : aucun fichier hors src/modules/v2 n'importe v2 » — src/__tests__/design.klassen-existieren.test.js lit "src/modules/v2/ansicht/stil.js" (commit écrans 1b1bd2249e) et la garde cherche le texte « modules/v2/ » partout. Correctif proposé (pas le mien à poser) : garde limitée aux instructions import/from (comme recette R33), ou exclure les __tests__.
- RECETTE.md régénéré : 68 cas, vert 68 ; rouge hors grille listé en tête. Générés inchangés ; build factice 139 assets, 0 hôte.
- Résultats par fichier (lauf2) :
- v2/__tests__/keine-paie.test.js : UTC 128 passed (128) · Berlin 128 passed (128)
- v2/anschluss/__tests__/anschluss-lesen-1217.test.js : UTC 19 passed (19) · Berlin 19 passed (19)
- v2/anschluss/__tests__/anschluss-neuberechnen-1217.test.js : UTC 18 passed (18) · Berlin 18 passed (18)
- v2/anschluss/__tests__/registre-1217.test.js : UTC 6 passed (6) · Berlin 6 passed (6)
- v2/ansicht/__tests__/ecrans-172-1217-chromium.test.js : UTC 4 passed (4) · Berlin 4 passed (4)
- v2/ausfuehrung/__tests__/ausfuehren.test.js : UTC 9 passed (9) · Berlin 9 passed (9)
- v2/ausfuehrung/__tests__/reinheit.test.js : UTC 8 passed (8) · Berlin 8 passed (8)
- v2/ausfuehrung/__tests__/tore.test.js : UTC 15 passed (15) · Berlin 15 passed (15)
- v2/ausfuehrung/__tests__/wirkung.test.js : UTC 9 passed (9) · Berlin 9 passed (9)
- v2/autonomie/__tests__/zulaessigkeit.test.js : UTC 17 passed (17) · Berlin 17 passed (17)
- v2/dossier/__tests__/dossier.test.js : UTC 23 passed (23) · Berlin 23 passed (23)
- v2/dossier/__tests__/entscheidung.test.js : UTC 12 passed (12) · Berlin 12 passed (12)
- v2/dossier/__tests__/lesen.test.js : UTC 8 passed (8) · Berlin 8 passed (8)
- v2/dossier/__tests__/reinheit.test.js : UTC 10 passed (10) · Berlin 10 passed (10)
- v2/dossier/__tests__/segmente.test.js : UTC 16 passed (16) · Berlin 16 passed (16)
- v2/gedaechtnis/__tests__/beweis.test.js : UTC 16 passed (16) · Berlin 16 passed (16)
- v2/gedaechtnis/__tests__/lesen-skript.test.js : UTC 3 passed (3) · Berlin 3 passed (3)
- v2/gedaechtnis/__tests__/register-profil.test.js : UTC 18 passed (18) · Berlin 18 passed (18)
- v2/gedaechtnis/__tests__/reinheit.test.js : UTC 3 passed (3) · Berlin 3 passed (3)
- v2/gedaechtnis/__tests__/wochen-q6.test.js : UTC 13 passed (13) · Berlin 13 passed (13)
- v2/kern/__tests__/kern.test.js : UTC 20 passed (20) · Berlin 20 passed (20)
- v2/l0/__tests__/messung.test.js : UTC 9 passed (9) · Berlin 9 passed (9)
- v2/l0/__tests__/sechs-versuche.test.js : UTC 28 passed (28) · Berlin 28 passed (28)
- v2/personal/__tests__/fragen.test.js : UTC 9 passed (9) · Berlin 9 passed (9)
- v2/personal/__tests__/lesen.test.js : UTC 13 passed (13) · Berlin 13 passed (13)
- v2/personal/__tests__/motor.test.js : UTC 27 passed (27) · Berlin 27 passed (27)
- v2/personal/__tests__/quellen.test.js : UTC 3 passed (3) · Berlin 3 passed (3)
- v2/personal/__tests__/reinheit.test.js : UTC 10 passed (10) · Berlin 10 passed (10)
- v2/propagation/__tests__/propagation.test.js : UTC 26 passed (26) · Berlin 26 passed (26)
- v2/recette/__tests__/r33-recette-pglite.test.js : UTC 4 passed (4) · Berlin 4 passed (4)
- v2/recette/__tests__/r34-ecrans-chromium.test.js : UTC 14 passed (14) · Berlin 14 passed (14)
- v2/recette/__tests__/r34-maquette-browser.test.js : UTC 9 passed (9) · Berlin 9 passed (9)
- v2/recette/__tests__/recette.test.js : UTC 23 passed (23) · Berlin 23 passed (23)
- v2/recette/__tests__/rejeu-1218.test.js : UTC 9 passed (9) · Berlin 9 passed (9)
- v2/resilienz/__tests__/betten-kosten.test.js : UTC 9 passed (9) · Berlin 9 passed (9)
- v2/resilienz/__tests__/bruchstellen-lesen.test.js : UTC 8 passed (8) · Berlin 8 passed (8)
- v2/resilienz/__tests__/buero.test.js : UTC 7 passed (7) · Berlin 7 passed (7)
- v2/resilienz/__tests__/lesen.test.js : UTC 2 passed (2) · Berlin 2 passed (2)
- v2/resilienz/__tests__/letzterMoment.test.js : UTC 9 passed (9) · Berlin 9 passed (9)
- v2/resilienz/__tests__/reinheit.test.js : UTC 15 passed (15) · Berlin 15 passed (15)
- v2/resilienz/__tests__/ruptur.test.js : UTC 15 passed (15) · Berlin 15 passed (15)
- v2/resilienz/__tests__/stoerung09.test.js : UTC 21 passed (21) · Berlin 21 passed (21)
- v2/ressourcen/__tests__/r-c-lesen.test.js : UTC 4 passed (4) · Berlin 4 passed (4)
- v2/ressourcen/__tests__/r-c-reinheit.test.js : UTC 14 passed (14) · Berlin 14 passed (14)
- v2/ressourcen/__tests__/r-c-ressourcen.test.js : UTC 35 passed (35) · Berlin 35 passed (35)
- v2/szenario/__tests__/krise.test.js : UTC 13 passed (13) · Berlin 13 passed (13)
- v2/szenario/__tests__/profile.test.js : UTC 10 passed (10) · Berlin 10 passed (10)
- v2/szenario/__tests__/reinheit.test.js : UTC 8 passed (8) · Berlin 8 passed (8)
- v2/szenario/__tests__/schalter.test.js : UTC 1 passed (1) · Berlin 1 passed (1)
- v2/szenario/__tests__/szenario.test.js : UTC 9 passed (9) · Berlin 9 passed (9)
- v2/zeit/__tests__/zeit.test.js : UTC 1 failed | 32 passed (33) · Berlin 1 failed | 32 passed (33)
- v2/ziel/__tests__/reinheit.test.js : UTC 16 passed (16) · Berlin 16 passed (16)
- v2/ziel/__tests__/vague2.test.js : UTC 15 passed (15) · Berlin 15 passed (15)
- v2/ziel/__tests__/ziel.test.js : UTC 38 passed (38) · Berlin 38 passed (38)
- zwillingZustand/__tests__/hf1-zeile11-echtzeit-1213.test.js : UTC 9 passed (9) · Berlin 9 passed (9)

## PRÉSENT
- LOT 2 livré, rapport à la coordination.

## FUTUR
- Attendre la coordination.
