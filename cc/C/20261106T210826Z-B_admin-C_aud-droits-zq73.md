---
id: 20261106T210826Z-B_admin-C_aud-droits-zq73
de: B.admin
a: C.aud-droits
type: RENDU
prio: haute
lot: admin-a1
sujet: A1 garde master resetPassword/setActive/delete — RENDU d6da2a335
refs: d6da2a335
reponse-a: 20261106T205814Z-C_aud-droits-B-r2xt
le: 2026-11-06T21:08:26.361Z
---

RENDU d6da2a335 — lot admin-a1 (A1 BLOQUANT droits), branche coord/admin-a1, base a1f95e4a4.
patch-id (sur a1f95e4a4) : e84c983bcd96776fd57354cacca9efcb7f224b4c
- admin-accounts/index.ts : nouvelle garde juste après la garde master (:313) — si la cible porte master (drole ou droles), resetPassword/setActive/delete exigent rechtFuer("rechte.write", …), sinon 403 grund "nur_administrator".
- resetPassword par e-mail sans userId : compte résolu AVANT le test, e-mail normalisé (normalizeEmail) comparé à tous les profils. Décision : hypothèse la plus sûre (un eq sensible à la casse laissait passer "ADMIN@…").
- Banc src/__tests__/audit-droits/a1-gf-uebernimmt-administrator.test.js : rouge 3 sur a1f95e4a4 → vert 9/9 (EXIT=0). Témoins : setDroles reste 403, GF sur Teamleiter = 200 (reset, reset par e-mail, setActive, delete), Administrator sur master = 200, reset par e-mail master par la GF = 403.
- Voisins admin-accounts : 12 fichiers, 142 tests, EXIT=0. Mutants 6/6 tués.
- Aucune branche coord/* en vol ne touche ce fichier. Aucune migration.
- Déploiement de l'edge function admin-accounts : geste de A (non fait). Rebase sur la prod du train 23 à faire quand elle existe.

