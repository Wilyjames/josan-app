# État V2-RECETTE (session_016ocQJarDNJwT9T71E5Qs6N) — branche reprise/v2-recette-1217 (depuis reprise/sw-assets-1217)

Mis à jour : 18.12.2026 ~15:30 Berlin (14:30 UTC)

## PASSÉ
- Lecture REPRISE-PROMPT §00, §1, §2bis ; concept §3.3, §3.4, ch. 18 ; banc src/modules/v2/recette.
- Départ : 41 « belegt », 26 « à rejouer » (H1 R03 R04 R11–R21 R24 R25 R28 R35 R36 R50 R53 R56–R60), R34 « en attente R-D ».
- 19 des 26 avaient déjà un test nommé (titre avec l'id) dans les tests des moteurs : `test` renseigné dans katalog.js.
- DÉFAUT MOTEUR corrigé (R36) : src/modules/v2/ziel/varianten.js — une recherche coupée par sa limite (vollstaendig=false, hors glouton) rendait la même phrase qu'une recherche complète, et « Der neue Auftrag ist so nicht haltbar » + « Höchstens … nachgewiesen » = fausse preuve d'impossibilité. Maintenant : hinweis UNTERBROCHEN, satz « Beste bisher geprüfte Variante (Suche nicht vollständig) » / « Unmöglichkeit nicht bewiesen », maximum « Bisher … mehr ist möglich ». Recherche complète inchangée (ziel.test inchangé).
- MOTEUR MANQUANT ajouté (R25) : src/modules/v2/gedaechtnis/wirtschaft.js `rechnungenAbgleichen` (facture multi-vacations, avoir, paiement retransmis, surpaiement, montant inconnu = nicht gemessen), export dans gedaechtnis/index.js, clé concept:v2_gedaechtnis_1216 AUS.
- Tests écrits : recette/__tests__/rejeu-1218.test.js (H1 R23 R25 R27 R28 R35 R36 R50 R53) 9/9 UTC + Berlin ; recette/__tests__/r34-maquette-browser.test.js (R34, 4 largeurs × 2 thèmes + clavier/retour/lang) 9/9 UTC + Berlin, contre-épreuve sur maquette sabotée : 8/9 rouges.
- katalog.js : test renseigné pour les 26 + R34 (modul docs/v2-1216/maquette) → stand : 68/68 belegt. beweise.js (EXTRA, VERWEIS §0, VORBEHALT). werkzeug/recette-lauf.sh + recette-bericht.mjs (génère docs/v2-1216/RECETTE.md depuis les JSON vitest).

- Série complète (recette-lauf.sh, un fichier à la fois, --maxWorkers=1) : 49 fichiers (46 V2 + rejeu-1218 + r34 + hf1-zeile11-echtzeit pour R35). UTC 770/770, Berlin 770/770 ; contrôle grep -E 'failed|:: *$' : vide (keine-paie rejoué seul en UTC : 112→113, le fichier recette-bericht.mjs créé entre les deux fuseaux).
- docs/v2-1216/RECETTE.md GÉNÉRÉ : 68 cas (E1–E6, H1–H2, R01–R60) — vert 68, rouge 0, sans test 0. Réserves écrites : R25 (moteur neuf, pas de lecture réelle), R33 (clés de domaine en env. de recette non rejouées), R34 (maquette, à rejouer sur ansicht), R35 (contrôles serveur navigateurs fermés non rejouables ici), R59.
- Générés : fichen-index, schalter-manifest, echtzeit-karte, rassembler --check → aucun changement. Build factice : 139 assets, 0 hôte, MAX_ASSETS = 400 dans dist/sw.js. Garde lauf4/imports-pass : 5/5 UTC + Berlin.
- Résultats par fichier :
- __tests__/keine-paie.test.js : UTC 113 passed (113) · Berlin 113 passed (113)
- ausfuehrung/__tests__/ausfuehren.test.js : UTC 9 passed (9) · Berlin 9 passed (9)
- ausfuehrung/__tests__/reinheit.test.js : UTC 8 passed (8) · Berlin 8 passed (8)
- ausfuehrung/__tests__/tore.test.js : UTC 15 passed (15) · Berlin 15 passed (15)
- ausfuehrung/__tests__/wirkung.test.js : UTC 9 passed (9) · Berlin 9 passed (9)
- autonomie/__tests__/zulaessigkeit.test.js : UTC 17 passed (17) · Berlin 17 passed (17)
- dossier/__tests__/dossier.test.js : UTC 23 passed (23) · Berlin 23 passed (23)
- dossier/__tests__/entscheidung.test.js : UTC 12 passed (12) · Berlin 12 passed (12)
- dossier/__tests__/lesen.test.js : UTC 8 passed (8) · Berlin 8 passed (8)
- dossier/__tests__/reinheit.test.js : UTC 10 passed (10) · Berlin 10 passed (10)
- dossier/__tests__/segmente.test.js : UTC 16 passed (16) · Berlin 16 passed (16)
- gedaechtnis/__tests__/beweis.test.js : UTC 16 passed (16) · Berlin 16 passed (16)
- gedaechtnis/__tests__/lesen-skript.test.js : UTC 3 passed (3) · Berlin 3 passed (3)
- gedaechtnis/__tests__/register-profil.test.js : UTC 18 passed (18) · Berlin 18 passed (18)
- gedaechtnis/__tests__/reinheit.test.js : UTC 3 passed (3) · Berlin 3 passed (3)
- gedaechtnis/__tests__/wochen-q6.test.js : UTC 13 passed (13) · Berlin 13 passed (13)
- kern/__tests__/kern.test.js : UTC 20 passed (20) · Berlin 20 passed (20)
- l0/__tests__/messung.test.js : UTC 9 passed (9) · Berlin 9 passed (9)
- l0/__tests__/sechs-versuche.test.js : UTC 28 passed (28) · Berlin 28 passed (28)
- personal/__tests__/fragen.test.js : UTC 9 passed (9) · Berlin 9 passed (9)
- personal/__tests__/lesen.test.js : UTC 13 passed (13) · Berlin 13 passed (13)
- personal/__tests__/motor.test.js : UTC 27 passed (27) · Berlin 27 passed (27)
- personal/__tests__/quellen.test.js : UTC 3 passed (3) · Berlin 3 passed (3)
- personal/__tests__/reinheit.test.js : UTC 10 passed (10) · Berlin 10 passed (10)
- propagation/__tests__/propagation.test.js : UTC 26 passed (26) · Berlin 26 passed (26)
- recette/__tests__/r34-maquette-browser.test.js : UTC 9 passed (9) · Berlin 9 passed (9)
- recette/__tests__/recette.test.js : UTC 23 passed (23) · Berlin 23 passed (23)
- recette/__tests__/rejeu-1218.test.js : UTC 9 passed (9) · Berlin 9 passed (9)
- resilienz/__tests__/betten-kosten.test.js : UTC 9 passed (9) · Berlin 9 passed (9)
- resilienz/__tests__/bruchstellen-lesen.test.js : UTC 8 passed (8) · Berlin 8 passed (8)
- resilienz/__tests__/buero.test.js : UTC 7 passed (7) · Berlin 7 passed (7)
- resilienz/__tests__/lesen.test.js : UTC 2 passed (2) · Berlin 2 passed (2)
- resilienz/__tests__/letzterMoment.test.js : UTC 9 passed (9) · Berlin 9 passed (9)
- resilienz/__tests__/reinheit.test.js : UTC 15 passed (15) · Berlin 15 passed (15)
- resilienz/__tests__/ruptur.test.js : UTC 15 passed (15) · Berlin 15 passed (15)
- resilienz/__tests__/stoerung09.test.js : UTC 21 passed (21) · Berlin 21 passed (21)
- ressourcen/__tests__/r-c-lesen.test.js : UTC 4 passed (4) · Berlin 4 passed (4)
- ressourcen/__tests__/r-c-reinheit.test.js : UTC 14 passed (14) · Berlin 14 passed (14)
- ressourcen/__tests__/r-c-ressourcen.test.js : UTC 35 passed (35) · Berlin 35 passed (35)
- szenario/__tests__/krise.test.js : UTC 13 passed (13) · Berlin 13 passed (13)
- szenario/__tests__/profile.test.js : UTC 10 passed (10) · Berlin 10 passed (10)
- szenario/__tests__/reinheit.test.js : UTC 8 passed (8) · Berlin 8 passed (8)
- szenario/__tests__/schalter.test.js : UTC 1 passed (1) · Berlin 1 passed (1)
- szenario/__tests__/szenario.test.js : UTC 9 passed (9) · Berlin 9 passed (9)
- zeit/__tests__/zeit.test.js : UTC 33 passed (33) · Berlin 33 passed (33)
- ziel/__tests__/reinheit.test.js : UTC 16 passed (16) · Berlin 16 passed (16)
- ziel/__tests__/vague2.test.js : UTC 15 passed (15) · Berlin 15 passed (15)
- ziel/__tests__/ziel.test.js : UTC 38 passed (38) · Berlin 38 passed (38)
- src/modules/zwillingZustand/__tests__/hf1-zeile11-echtzeit-1213.test.js : UTC 9 passed (9) · Berlin 9 passed (9)

## PRÉSENT
- LOT 1 livré (commit + push), rapport à la coordination.

## FUTUR
- Attendre la coordination. À rejouer quand ils arrivent : R34 sur les écrans V2 (ansicht), étapes 5 et 7 du §17.2 à l'écran ; R35 dans un environnement isolé avec contrôles serveur.
