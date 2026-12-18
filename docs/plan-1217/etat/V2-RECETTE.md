# État V2-RECETTE (session_016ocQJarDNJwT9T71E5Qs6N)

Mis à jour : 18.12.2026 ~15:20 UTC

## PASSÉ
- LOT 1 livré : reprise/v2-recette-1217 @ c959ef5c1a6f (68 cas verts UTC + Berlin ; R36 ziel corrigé ; R25 gedaechtnis/wirtschaft.js). Fusionné par la coordination dans reprise/pose-1217-k.
- LOT 2 (ordre coordination 18.12 ~15:07) : branche reprise/v2-recette2-1218 depuis origin/reprise/pose-1217-k (1d6f26d11e).
- Écrit : src/modules/v2/recette/__tests__/r34-ecrans-chromium.test.js — vrais écrans ansicht (Lage-Kopf + Lage d'aujourd'hui, Wochenplan via PlanZwilling, Dossier 17.2, Vergleich, Krise), clés concept:v2_ecran_*_1217 AN : 390/768/1440/1920 × clair/sombre (largeur, éléments hors fenêtre, montants ≥ 12 px, mot + icône, contraste ≥ 4,5 via canvas), clavier seul + retour au contexte + langue (de seule), §17.2 étapes 1–7 (même id Lage/Wochenplan/Dossier, sans renfort, sites inversés, dimanche, source coupée), espions de toutes les portes d'écriture du navigateur, contre-épreuves (écrans sabotés ; espions). 14/14 UTC, 14/14 Berlin.
- Pièges notés : color-mix rend oklab() en style calculé (lecteur canvas obligatoire, sinon faux contraste 3,13) ; l'app coupe le débordement du document (contrôle élément par élément) ; l'app ouvre IndexedDB josan-dateien au chargement (src/lib/files.js, lecture de la file hors ligne) → noté à part, seules put/add/delete/clear comptent.
- Vergleich/Krise : monde du ch. 09 (autres engagements), leurs pastilles n'ont pas d'id (data-verdikt-id="") : pas le même objet que la tranche 17.2 ; étape 5 prouvée sur Lage/Wochenplan/Dossier (le comparateur de la tranche = tableau einzeln/zusammen du Dossier).

## PRÉSENT
- R33 : clés de domaine en environnement de recette (pglite + read_from simulé) — faisabilité.

## FUTUR
- beweise/katalog (R34 → écrans), série complète UTC + Berlin, RECETTE.md régénéré, build, « V2-RECETTE LOT 2 PRÊT ».
