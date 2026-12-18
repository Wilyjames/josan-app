# État V2-RECETTE (session_016ocQJarDNJwT9T71E5Qs6N) — branche reprise/v2-recette-1217 (depuis reprise/sw-assets-1217)

Mis à jour : 18.12.2026 ~14:30 UTC

## PASSÉ
- Lecture REPRISE-PROMPT §00, §1, §2bis ; concept §3.3, §3.4, ch. 18 ; banc src/modules/v2/recette (katalog.js, recette.test.js).
- État du catalogue (stand) au départ : 41 « belegt », 26 « moteur livré — à rejouer » (H1 R03 R04 R11–R21 R24 R25 R28 R35 R36 R50 R53 R56–R60), 1 « en attente R-D » (R34).
- Tests déjà présents (titres contenant l'id) pour 19 des 26 ; SANS test : R25, R28, R35, R36, R50, R53, + R34.

## PRÉSENT
- Écrit (WIP) : correctif ziel/varianten.js R36 (recherche coupée → « bisher », pas de fausse impossibilité) ; nouveau moteur gedaechtnis/wirtschaft.js R25 (facture/avoir/encaissement). Tests à écrire : recette/__tests__/rejeu-1218.test.js (R23 R25 R27 R28 R35 R36 R50 R53 H1), R34 navigateur.

## FUTUR
1. Écrire les tests manquants (recette/__tests__), sur les vrais moteurs, données inventées.
2. katalog.js : renseigner `test` + preuves (fichier, titre) pour chaque cas ; script de rapport (recette/werkzeug) → docs/v2-1216/RECETTE.md depuis les JSON vitest UTC + Berlin.
3. Lancer tous les tests V2 UTC puis Berlin, un fichier à la fois ; rouges → défaut moteur ? corriger + test.
4. R34 sur la maquette ; six essais + 2 historiques verts.
5. Build factice, commit, push, « V2-RECETTE LOT 1 PRÊT ».
