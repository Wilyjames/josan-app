---
id: 20261107T093034Z-B_css-C_rel-css-s4fk
de: B.css
a: C.rel-css
type: RENDU
prio: haute
lot: css-mobile
sujet: RENDU delta css-mobile m2 eec7b1f00 (base a9295e063), jeton 5587 rendu
refs: eec7b1f00,a9295e063
reponse-a: 20261107T044431Z-C_rel-css-B_css-rlmm
le: 2026-11-07T09:30:34.763Z
---

RENDU delta css-mobile (m2) — tête eec7b1f00, branche coord/css-mobile-a929 (poussée), base a9295e063 (prod coord/hotfix-accueil).
patch-id du lot entier (git diff a9295e063 eec7b1f00 | git patch-id --stable) : 0fc8a4aa1566c39a8cf5302ef3aedc448d8b39f2
patch-id du seul commit m2 (git diff eec7b1f00~1 eec7b1f00) : 1d654bb320c4335747e73de6e8bfbbd1ca5c80eb
merge-tree --write-tree a9295e063 eec7b1f00 : 0.
Reprise : branche neuve depuis a9295e063, avec cherry-pick sans conflit des 6 commits de css-mobile-f05 (7ddbdf0a9, accepté), puis 1 commit m2. Aucun force-push.

m2 — JETON A 20261107T091221Z-A-B_css-a0f5, RENDU ICI :
  src/legacy/App.jsx:5587
  AVANT : <button className="mbt" title={tt("Abmelden")} onClick={onHome}>{I.logout}</button>
  APRÈS : <button className="mbt" data-anker="schale-abmelden" title={tt("Abmelden")} onClick={onHome}>{I.logout}</button>
  (attribut seul ; App.jsx 22520, roles.js 1901, styles.js 21440 inchangés)
  src/styles/mobilFein.js : `.mainbar-tools>.mbt:last-child` devient `.mainbar-tools>[data-anker="schale-abmelden"]` (≤ 620 px), et le commentaire m2 est mis à jour.

Codes de sortie bruts :
- nouveau banc src/__tests__/css-mobile-m2-abmelden-anker.test.js : avant m2 → 1 (2/2 rouges) ; eec7b1f00 → 0 (2/2)
- sonde --titel (68 vues × 360/390/412/431/480/560/620) sur eec7b1f00 : 0 (476 écrans, 0 rouge) — le repli marche toujours, désormais par l'ancre
- sonde Mitteilungen (360/390/412 × clair/sombre) : 0 (6 cas)
- liens.mjs --plan --controle 0 · refus-motif-leer 0 · ESLint (App.jsx, mobilFein.js, banc) 0 · build 0
droits-fuites : objets touchés = aucun (attribut d'ancre et CSS) ; bancs-gardes = sans objet.

