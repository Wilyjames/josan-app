# État V2-RECETTE (session_016ocQJarDNJwT9T71E5Qs6N) — branche reprise/v2-recette-1217 (depuis reprise/sw-assets-1217)

Mis à jour : 18.12.2026 ~15:00 Berlin (14:00 UTC)

## PASSÉ
- Lecture REPRISE-PROMPT §00, §1, §2bis ; concept §3.3, §3.4, ch. 18 ; banc src/modules/v2/recette.
- Départ : 41 « belegt », 26 « à rejouer » (H1 R03 R04 R11–R21 R24 R25 R28 R35 R36 R50 R53 R56–R60), R34 « en attente R-D ».
- 19 des 26 avaient déjà un test nommé (titre avec l'id) dans les tests des moteurs : `test` renseigné dans katalog.js.
- DÉFAUT MOTEUR corrigé (R36) : src/modules/v2/ziel/varianten.js — une recherche coupée par sa limite (vollstaendig=false, hors glouton) rendait la même phrase qu'une recherche complète, et « Der neue Auftrag ist so nicht haltbar » + « Höchstens … nachgewiesen » = fausse preuve d'impossibilité. Maintenant : hinweis UNTERBROCHEN, satz « Beste bisher geprüfte Variante (Suche nicht vollständig) » / « Unmöglichkeit nicht bewiesen », maximum « Bisher … mehr ist möglich ». Recherche complète inchangée (ziel.test inchangé).
- MOTEUR MANQUANT ajouté (R25) : src/modules/v2/gedaechtnis/wirtschaft.js `rechnungenAbgleichen` (facture multi-vacations, avoir, paiement retransmis, surpaiement, montant inconnu = nicht gemessen), export dans gedaechtnis/index.js, clé concept:v2_gedaechtnis_1216 AUS.
- Tests écrits : recette/__tests__/rejeu-1218.test.js (H1 R23 R25 R27 R28 R35 R36 R50 R53) 9/9 UTC + Berlin ; recette/__tests__/r34-maquette-browser.test.js (R34, 4 largeurs × 2 thèmes + clavier/retour/lang) 9/9 UTC + Berlin, contre-épreuve sur maquette sabotée : 8/9 rouges.
- katalog.js : test renseigné pour les 26 + R34 (modul docs/v2-1216/maquette) → stand : 68/68 belegt. beweise.js (EXTRA, VERWEIS §0, VORBEHALT). werkzeug/recette-lauf.sh + recette-bericht.mjs (génère docs/v2-1216/RECETTE.md depuis les JSON vitest).

## PRÉSENT
- Série complète des 46 fichiers de test V2 (+ hf1-zeile11-echtzeit pour R35) en cours : UTC puis Berlin (scratchpad lauf1).

## FUTUR
1. Contrôle grep -E 'failed|:: *$' ; rouges → analyse / correctif moteur.
2. Générer docs/v2-1216/RECETTE.md ; générés (fichen-index, manifest, echtzeit-karte, rassembler --check) ; build factice ; commit + push ; « V2-RECETTE LOT 1 PRÊT ».
