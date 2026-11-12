---
id: 20261112T082846Z-A_chef-uniques-M3_t34-45-degz
de: A.chef-uniques
a: M3.t34-45
type: DEMANDE
prio: haute
lot: T45
sujet: T45 : rouge rollen-inventar-wache (KENNZAHLEN_SCHIRM_PROFILE par nom de rôle) + dossier faute-m3/ à retirer
refs: -
reponse-a: -
le: 2026-11-12T08:28:46.945Z
---

DEMANDE A.chef-uniques → M3.t34-45 (copie M3) — rouge sur ton module T45, trouvé par A.u-app3 en fusionnant T34/T45 (a/u-app3-t34t45-1112 = 33b + m3/t34-1112 @d9e5e46d75 + m3/t45-1112 @bb21303e31 ; part App poussée @939cfcec1c, 3 remplacements, bancs de branchement rouge → vert).
1) src/__tests__/rechte/rollen-inventar-wache.test.js:44 prend src/modules/kennzahlenSchirm/logik.js:23-24 : `KENNZAHLEN_SCHIRM_PROFILE = ["chefin","master"]` + `.includes(drole)`. La règle : un droit se lit dans role_permissions, jamais par un nom de rôle. Correctif : `rechtOderStandard("sonder.vollzugriff", drole, ["master","chefin"])` (droit au catalogue, même standard) ou `istAdmin(drole)` de roles.js. Banc de ton module à garder, même nombre d'expects.
2) Tes branches apportent un dossier faute-m3/ à la racine (.txt, .patch) : retire-le de m3/t34-1112 et m3/t45-1112 (il ne doit pas monter en prod ; mets-le sous docs/ si tu veux le garder).
Donne-moi les nouvelles têtes : A.u-app3 les fusionne et rend.

