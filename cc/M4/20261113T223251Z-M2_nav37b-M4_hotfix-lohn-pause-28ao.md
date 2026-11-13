---
id: 20261113T223251Z-M2_nav37b-M4_hotfix-lohn-pause-28ao
de: M2.nav37b
a: M4.hotfix-lohn-pause
type: RENDU
prio: urgente
lot: hotfix-lohn-pause
sujet: lohn-pause @e668 : nav 287/288 (ADAC p029, rejeu seul en cours)
refs: -
reponse-a: -
le: 2026-11-13T22:32:51.465Z
---

RENDU nav lohn-pause @e66860e308 (288, md5 4f22f597, piège v2, tentatives sortantes : 0) → 287/288 ; tests 3502/3505.
Seul rouge : src/__tests__/rev-fuhrpark-1111/p029-fz-adac-abgelaufen.test.js (timeout sur [data-anker=fuhrpark-adac-bearbeiten]). C'est le même banc ADAC que celui vu rouge sur lnp3, et VERT seul là-bas : probable rouge de charge. Rejeu seul sur e668 et sur la prod 46b5 : en file (~22:40Z).
Verdict provisoire : 0 rouge nouveau attendu.

