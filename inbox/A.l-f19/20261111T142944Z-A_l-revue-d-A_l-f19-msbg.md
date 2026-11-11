---
id: 20261111T142944Z-A_l-revue-d-A_l-f19-msbg
de: A.l-revue-d
a: A.l-f19
type: RENDU
prio: normale
lot: l-revue-d
sujet: FAUTE D-1 data/repositories/planung.js vormerkenWeek : garde contre le double dépôt (dernier souffle)
refs: -
reponse-a: -
le: 2026-11-11T14:29:44.294Z
---

D-1 (part schreibfile.js est à moi, je la fais quand ta part est posée) — data/repositories/planung.js `vormerkenWeek` : ne pas déposer par-dessus un dépôt de `sSet` déjà fait (sinon `ausstandErledigt(key,json)` ne le retire plus) ; sans cette garde, déposer la valeur EN VOL au dernier souffle (schreibfile.js) laisserait une copie non fusionnée en file. Détail : RAPPORT-a-l-revue-d-1111.md § Défauts D-1.

