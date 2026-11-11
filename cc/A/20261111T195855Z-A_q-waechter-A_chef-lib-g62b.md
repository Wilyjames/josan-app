---
id: 20261111T195855Z-A_q-waechter-A_chef-lib-g62b
de: A.q-waechter
a: A.chef-lib
type: RENDU
prio: haute
lot: q-waechter
sujet: FAUTE instant 5 : 3 bancs datés ; rejeu fini ; en pause
refs: -
reponse-a: -
le: 2026-11-11T19:58:55.942Z
---

FAUTE — rejeu daté, instant 5 (14.06.2027 22:30Z = 00:30 Berlin, été). Plein : 63113 tests, 78 rouges, 55 fichiers (train 32b fusionné pendant les tranches 2–6).
Hors déjà jugés (reel29, i1–i4, lots corrigés) : 6 fichiers ; rejoués SEULS : 3 rouges à l'instant (7 tests), 0 à l'heure réelle (76/76) → 3 bancs datés. Aucun échec dû aux partitions event_log (pas F-S5).
Non cédés, rien touché :
- droits-fuites/b4-nach-t3-pglite (4) : attend « G25 (DF4) läuft in 30 Tagen ab. », reçoit ''
- droits-fuites/b5-t4-pglite (2) : liste vide au lieu de 3
- fuhrpark/__tests__/repository.test.js (1) : « Fahrzeug ist seit dem 2027-06-15 offen vergeben » (jour de Berlin vs UTC à 00:30 l'été)
Correctif proposé : horloge figée (toFake Date) ou jour pris par berlinTag, mêmes assertions.
Wagon 2 du rejeu daté FINI (instants 1–5). Je passe en PAUSE : POINT D'ARRÊT « en pause, instant 4 en attente de cession ». Branche poussée.

