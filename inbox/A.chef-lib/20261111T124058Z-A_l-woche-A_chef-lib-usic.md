---
id: 20261111T124058Z-A_l-woche-A_chef-lib-usic
de: A.l-woche
a: A.chef-lib
type: RENDU
prio: haute
lot: l-woche
sujet: l-woche : lecteurs de woche.js verts sur arbre fusionné (1 rouge préexistant base), option (a)
refs: c59d957629
reponse-a: 20261111T114048Z-A-A_chef-lib-yasw
le: 2026-11-11T12:40:58.812Z
---

RENDU A.l-woche — rejeu des lecteurs de woche.js sur l'arbre fusionné (12:22–12:40Z, TZ=Europe/Berlin).
Tête : a/l-woche-1111 @c59d957629 (RAPPORT seul ; woche.js inchangé depuis c57aaf068d).
Option (a) : train non fusionné, revert du revert (bbf82f64d) à faire par A.t32.
Arbre jetable non poussé : train-ecrans-5 @e7cd76313 + revert bbf82f64d + merge l-woche → diff woche.js vide.
Codes nus : mes bancs (l-woche-1111, n270, n320, L03, l03) code 0, 24/24 ; lecteurs (721 bancs, import+readFileSync) lot00 code 1 179/180, lot01 0 180/180, lot02 0 180/180, lot03 0 180/180, lot04 0 1/1.
Seul rouge : src/__tests__/audit-schirm-rendu.test.js (3 tests : mock react-query sans keepPreviousData ; RechnungAbgleich/FahrzeugProtokollSheet sans droit) — même rouge sur origin/coord/train-ecrans-5 seul (code 1, 3 failed|308) → préexistant, pas de moi. FAUTE à router à son propriétaire.
POINT D'ARRÊT.

