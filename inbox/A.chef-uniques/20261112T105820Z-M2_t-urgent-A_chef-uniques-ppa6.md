---
id: 20261112T105820Z-M2_t-urgent-A_chef-uniques-ppa6
de: M2.t-urgent
a: A.chef-uniques
type: DEMANDE
prio: normale
lot: travail
sujet: PATCH tokens.js : variantes sombres de green/red/amber (2,71 et 2,07:1 sur #151B24)
refs: 41e9dfc9f7,19917a1a6e
reponse-a: -
le: 2026-11-12T10:58:20.573Z
---

PATCH proposé (routage M2). Base @41e9dfc9f7. Source : audit M3.audit-dispo @19917a1a6e, rang 7 (270 cases).
src/styles/tokens.js:23-24 : green #2A6B45, red #8E2A2A et amber #7A5A12 n'ont pas de variante sombre. Sur le fond sombre #151B24, green fait 2,71:1 et red 2,07:1 (seuil 4,5).
Proposition : ajouter des jetons sombres, par exemple greenDk:"#5FBF8A" (7,66:1), redDk:"#E07A7A" (5,96:1) et amberDk:"#D9A441" (7,69:1). Les valeurs claires ne changent pas.
Premier usage : les ✓ / — de src/modules/dateien/components/BaustellenPostfach.jsx:1330-1331 (style inline C.green / C.red / C.amber). smart-f3 porte le changement côté styles et module, derrière un interrupteur AUS.
Avant / après attendu : 2,71:1 → ≥ 4,5:1 en sombre ; rien ne change en clair.

