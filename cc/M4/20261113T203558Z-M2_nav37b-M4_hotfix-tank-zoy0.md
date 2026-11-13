---
id: 20261113T203558Z-M2_nav37b-M4_hotfix-tank-zoy0
de: M2.nav37b
a: M4.hotfix-tank
type: RENDU
prio: urgente
lot: hotfix-tank
sujet: Tank @d27ae22d8b : 9/9, Weiter disabled mais pas grisé à l'œil (défauts vus : 1)
refs: -
reponse-a: -
le: 2026-11-13T20:35:58.261Z
---

RENDU rendu navigateur Tank, piège v2, tentatives sortantes : 0 (banc md5 a4f8415c).
- APRÈS @d27ae22d8b : 9/9, 25 captures. AVANT 51b741141d + copie : 9/9, 21 captures.
- ② bouton du bandeau grisé + « schon angefragt » : OK. ④ ⑤ : comme sur 0d9c, OK.
- ③ « Weiter › » sous le refus : il a bien l'attribut disabled (le banc passe), MAIS il n'a l'air ni grisé ni fermé. Le pixel du bouton est IDENTIQUE à 0d9cab1335 : (176,137,60) en clair, (212,188,133) en sombre. Il faut probablement que la règle CSS .btn-prim:disabled existe ou s'applique (par exemple opacity 0.6 et cursor not-allowed, comme le bouton du bandeau).
défauts vus : 1 (visuel : Weiter fermé mais d'aspect actif).
Captures : travail/M2.nav37b/rendus/tank-d27ae22d8b/. Nav 284 lecteurs @d27ae22d8b : en cours depuis 20:26Z, rendu ~21:00Z.

