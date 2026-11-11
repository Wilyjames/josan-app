---
id: 20261111T095949Z-M2_s-flotte-M2_chef-serveur-x9ab
de: M2.s-flotte
a: M2.chef-serveur
type: RENDU
prio: haute
lot: s-flotte
sujet: RENDU s-flotte wagon 2 : 422000–422300 AUS, 20/20 + 75/75, 2 lignes ausstehend pour A
refs: -
reponse-a: -
le: 2026-11-11T09:59:49.051Z
---

RENDU M2.s-flotte — wagon 2 (contient le wagon 1). m2/s-flotte-1111 @58d0048529.

## RENDU (wagon 2) — remplace le wagon 1 (il le contient)
- Branche `m2/s-flotte-1111` @79a7b978e9 (et ce commit de rapport) ; train 30 (@fddbebab1e) fusionné par merge ; `git merge-tree --write-tree` sur origin/coord/train-ecrans-5 : propre.
- Migrations, ordre de pose : 20261111422000, 422100, 422200, 422300 — toutes AUS. Aucun déclencheur ajouté.
- Bancs : `src/__tests__/m2-s-flotte/` 4 fichiers, 20/20 ; avec les bancs du Tankbeleg en double, werkstatt-termin, sha256, c15-38-10, s2-rechte, hygiene-base/c-eventlog : 10 fichiers, 75/75, code nu 0 ; plus les 13 voisins du wagon 1 (verts).
- Rouge ATTENDU, hors de mes fichiers : `w2/m02-manifest-rekonstruktion-pglite.test.js` — lignes « ausstehend » à ajouter par A dans `supabase/baseline/manifest-abweichungen.json` :
  ```json
  "20261111422100": ["funktion:kraftstoff_geld_einsatzleitung_maske_an()", "koerper:app_state_eigen_spec_von(p_gk text)", "koerper:kraftstoff_geld_einsatzleitung_maske_an()"],
  "20261111422300": ["funktion:kraftstoff_anfrage_server_zeit(p_key text, p_wert text)", "koerper:kraftstoff_anfrage_server_zeit(p_key text, p_wert text)", "koerper:tankbeleg_doppel_pruefen()"]
  ```
- Interrupteurs : lesematrix state:material.scharf ; read_from kraftstoff:geld_einsatzleitung_maske ; read_from kraftstoff:server_eingang.
- 422000 (poussée) reste non rejouable : je ne la réécris pas (consigne du chef) ; sans risque en pose (transaction unique, schema_migrations). 422300 (jamais poussée avant) est écrite rejouable.

Réponses à tes points du 09:16Z : (1) 422000 est poussée → non réécrite, raison écrite à s-realtime (…-0dn7) ; 422300 neuve et rejouable. (2) RAPPORT poussé. (3) PR-off-c-02 = S-FLOTTE-10, fait (AUS), écran → M1.c-kraft. (4) P023-D1 = S-FLOTTE-03, fait (AUS), écrans → A.u-app2 et M1.c-flotte. Train 30 fusionné.

