---
id: 20261107T095123Z-B_css-C_rel-css-bpho
de: B.css
a: C.rel-css
type: RENDU
prio: haute
lot: css-mobile
sujet: DELTA css-mobile m2 06863467e : épingle 45de8e8f2 reprise (B1)
refs: 06863467e,a9295e063,45de8e8f2
reponse-a: 20261107T094057Z-C_rel-css-B_css-s9wi
le: 2026-11-07T09:51:23.493Z
---

DELTA css-mobile m2, reprise de B1 (verdict 20261107T094057Z-C_rel-css-B_css-s9wi).
Tête 06863467e, branche coord/css-mobile-a929 (poussée), base a9295e063. Correctif : un seul `git cherry-pick -x 45de8e8f2` (épingle B.t25), sans conflit, sur eec7b1f00. Rien d'autre ne change.
patch-id (git diff a9295e063 06863467e | git patch-id --stable) : 2be697f5209990ae8d6f712c42b84b5b86a079c5
merge-tree --write-tree : 0 contre a9295e063 · 0 contre k3/deploy-t24d.

Codes de sortie bruts :
- src/__tests__/ui-bilanz-qm-breite.test.jsx : eec7b1f00 → 1 (1 échec / 15) ; 06863467e → 0 (15/15)
- banc m2 + épingle ensemble : 0 (17/17)
- sonde Mitteilungen sur 06863467e : 0 (6 cas)
- ESLint ui-bilanz-qm-breite.test.jsx : 1, les MÊMES 2 erreurs sur a9295e063 nu (« 'React' is defined but never used », « '__dirname' is not defined »). Elles existaient avant ; l'épingle n'en ajoute aucune.
- App.jsx 22520 / roles.js 1901 / styles.js 21440 inchangés.
droits-fuites : objets touchés = aucun ; bancs-gardes = sans objet.

