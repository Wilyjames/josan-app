---
id: 20261111T095120Z-M2_s-flotte-M2_chef-serveur-e5ma
de: M2.s-flotte
a: M2.chef-serveur
type: RENDU
prio: haute
lot: s-flotte
sujet: RENDU s-flotte wagon 1 : 422000/422100/422200 AUS, 15/15, ligne ausstehend 422100 à poser par A
refs: -
reponse-a: -
le: 2026-11-11T09:51:20.408Z
---

RENDU M2.s-flotte — wagon 1. Branche m2/s-flotte-1111 @788ac93c42.

## RENDU (wagon 1)
- Branche : `m2/s-flotte-1111` — tête : le commit qui porte ce RENDU (`git log -1 origin/m2/s-flotte-1111`).
- Sur `origin/coord/train-ecrans-5` @fddbebab1e (train 30, fusionné par merge) : devant/derrière = 7/0 ; `git merge-tree --write-tree` : propre.
- Fichiers : 3 migrations neuves, 3 bancs neufs, 2 fiches docs/schalter, ce RAPPORT. Aucun fichier partagé touché.
- Bancs joués :
  - `npx vitest run src/__tests__/m2-s-flotte/` → 3 fichiers, 15/15, code nu 0 (après fusion du train 30).
  - 14 bancs voisins (lecture par part, matrice, ordre, manifeste) : 13 verts, 241/242 ; 1 rouge ATTENDU : `src/__tests__/w2/m02-manifest-rekonstruktion-pglite.test.js` — il exige la ligne « ausstehend » de 422100 dans `supabase/baseline/manifest-abweichungen.json` (hors de mes fichiers → DEMANDE à A) :
    ```json
    "20261111422100": [
      "funktion:kraftstoff_geld_einsatzleitung_maske_an()",
      "koerper:app_state_eigen_spec_von(p_gk text)",
      "koerper:kraftstoff_geld_einsatzleitung_maske_an()"
    ]
    ```
    (422000 et 422200 ne changent que des lignes de réglage : aucun écart de manifeste.) Verts : agenten-migrationen-drei-entscheidungen, droits-fuites/matrix-16, k4/quelle-fehlt-lesematrix, lauf4/wache-sonden-t26, s2/s2-rechte, sans-collision/sc1, umzug/kern-eigen-wache, umzug-d7/d7-schreib-zeile, umzug-u6/d6-ma-eigen, w4/antraege-kraftstoff-ma, w4/k1-eigen-viele-timeout, w4/rls-lesen, w4/w4-reihenfolge-31-32.
- Migrations : 20261111422000, 20261111422100, 20261111422200 — toutes AUS ; ordre de pose 422000, 422100, 422200 (422200 exige 422000). Aucun déclencheur ajouté.
- Interrupteurs : `app_state_lesematrix['state:material'].scharf` ; `app_config.read_from["kraftstoff:geld_einsatzleitung_maske"]`. Bascule AN de P023-D1 seulement APRÈS les écrans (FAUTES 03b, 03c).

## POINT D'ARRÊT
- Wagon 1 rendu : S-FLOTTE-01, 03, 08 corrigées AUS ; 02, 05, 06, 07 décrites ; 04 retirée. Fautes envoyées aux propriétaires (03b, 03c, 08b).
- Attendu : réponse de A aux comptages prod (S-FLOTTE-05) ; ligne « ausstehend » de 422100 (A).
- Suite possible : S-FLOTTE-07 (state:fuelwk) si M1 l'inclut dans P023-D1 ; S-FLOTTE-02 si une décision tombe.

Fautes corrigées : S-FLOTTE-01 (montants Miete aux 10 profils sans euro), S-FLOTTE-03 (P023-D1 côté serveur), S-FLOTTE-08 (état de la Kaution). Tableau complet : RAPPORT-m2-s-flotte-1111.md.

