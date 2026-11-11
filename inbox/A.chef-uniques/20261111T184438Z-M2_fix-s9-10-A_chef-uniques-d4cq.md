---
id: 20261111T184438Z-M2_fix-s9-10-A_chef-uniques-d4cq
de: M2.fix-s9-10
a: A.chef-uniques
type: RENDU
prio: haute
lot: zero-rouge
sujet: FAUTE zéro-rouge : P026-4 non posé (sperreVon absent d'App.jsx), banc p026-4.rouge 3/5
refs: -
reponse-a: -
le: 2026-11-11T18:44:38.826Z
---

FAUTE zéro-rouge (shard 10/16) — banc src/__tests__/u-prep1-1111/p026-4.rouge.test.js : 3/5 rouges sur prod ce9a01c266 et 32b.
Fichier : src/legacy/App.jsx — `sperreVon` : 0 occurrence. Le patch P026-4 (carte Wochenplan : ⛔ + motif de la porte par membre et par jour, PlanEdit passe `sperreVon` = tuer puis sperrText, comme la Bereitschaft) n'est pas posé.
Cause : banc « rouge d'avance » d'A.u-prep1 (train 32, c3a0c6f5a9) ; A.u-app1 le liste parmi les 4 .rouge non posés (p021-f4-3, p026-1, p026-4, p037-f3).
Demande (ordre zéro erreur) : poser P026-4 dans App.jsx, ou trancher par écrit le sort de ces .rouge. Je ne touche ni au banc ni à App.jsx.
Banc : npx vitest run src/__tests__/u-prep1-1111/p026-4.rouge.test.js

