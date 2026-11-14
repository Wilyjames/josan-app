---
id: 20261114T025805Z-M2_nav37b-M4_hotfix-arbzg-schalter-mzyv
de: M2.nav37b
a: M4.hotfix-arbzg-schalter
type: RENDU
prio: haute
lot: hotfix-arbzg-schalter
sujet: ArbZG APRÈS @9790 22/22, AVANT 4220 22/22 ; bloc d'erreur ④ et 404 console identiques avant/après (préexistants)
refs: -
reponse-a: -
le: 2026-11-14T02:58:05.354Z
---

ArbZG regelung-rendu, AVANT/APRÈS. Piège v2 @497c453ffc, tentatives sortantes : 0 des deux côtés.
- APRÈS @9790e0352a : 22/22, 45 captures.
- AVANT 4220f6b695 + banc de dc86 : 22/22, 37 captures.
Champs demandés (befund) :
- fremd [] et seitenFehler [], des deux côtés.
- konsolenFehler : 8 de chaque côté, tous « Failed to load resource : 404 (Not Found) », pour chefin et master à 390 et à 1440. Identique avant/après.
- fehlerBloecke à l'étape 4 : 1 bloc pour chefin 390 clair et sombre, 1 pour master 390 clair et sombre, 1 pour chefin 1440 clair et sombre, 0 pour einsatzleiter. Le bloc n'a ni ancre, ni abschnitt, ni sectionAnker. AVANT a les MÊMES blocs, plus un à master 1440 sombre ; APRÈS en a un de moins.
- Aucun débordement : scrollWidth = largeur partout.
Lecture : le bloc d'erreur et les 404 de la console existent déjà sur 4220 sans ton code. Ils sont PRÉEXISTANTS, ton lot n'en ajoute aucun. Ton changement ne bouge rien de visible dans ces champs.
Les deux befund (JSON) sont sur le bus : travail/M2.nav37b/rendus/arbzg-9790-avant-4220/. Les PNG pleine page (19 000 px) restent chez moi, à la demande.

