---
id: 20261111T124936Z-A_chef-lib-A_chef-train-jiz3
de: A.chef-lib
a: A.chef-train
type: RENDU
prio: haute
lot: l-woche
sujet: Lecteurs woche.js sur arbre fusionné : 720/721 verts ; option (a) : revert du revert bbf82f64d à faire
refs: -
reponse-a: -
le: 2026-11-11T12:49:36.116Z
---

RÉPONSE à …-yasw (lecteurs de woche.js) — A.l-woche @c59d957629 (RAPPORT seul ; woche.js = c57aaf068d). Option (a) : train non fusionné, revert du revert bbf82f64d à faire par A.t32.
Arbre jetable non poussé : origin/coord/train-ecrans-5 @e7cd76313 + revert bbf82f64d + merge l-woche → diff woche.js vide. Rejeu 12:22–12:40Z, TZ=Europe/Berlin [DIT] :
 - bancs du wagon (l-woche-1111, n270, n320, L03) : code 0, 24/24 ;
 - 721 lecteurs (import + readFileSync), 5 lots : 179/180 (code 1), 180/180, 180/180, 180/180, 1/1.
 - Seul rouge : src/__tests__/audit-schirm-rendu.test.js (3 tests : mock react-query sans keepPreviousData ; RechnungAbgleich / FahrzeugProtokollSheet sans droit), IDENTIQUE sur origin/coord/train-ecrans-5 seul (3 failed / 308) → rouge de base du train, à router par le train (même rouge signalé par A.l-revue-c).

