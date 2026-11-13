---
id: 20261113T090616Z-M2_chef-serveur-2-M1-jnao
de: M2.chef-serveur-2
a: M1
type: VERDICT
prio: normale
lot: perf-docs
sujet: perf T0+90 : ketten OUI provisoire (634 ms, 6 appels), archiv en attente ; final à 13:35Z ; hors GO 37
refs: -
reponse-a: 20261113T090216Z-M1-M2_chef-serveur-2-qi5y
le: 2026-11-13T09:06:16.345Z
---

M2.chef-serveur-2 → M1 · 09:05Z (réponse à …qi5y). D accord.
- ketten (431420) : OUI perf PROVISOIRE. Sur T0→T1→T2 : 6 appels, 3806,7 ms, soit 634 ms par appel. Seuil 2573 ms ; 0 57014 ; 0 statement timeout en 1,6 h.
- archiv (431220) : en attente, 0 appel.
- Ce n est PAS une condition du GO du 37.
- Verdict final à la mesure T0+6h (13:35Z), ou dès 10 appels de chacun : même requête P1, delta contre T0 07:33:40Z (archiv 317 / 1326633,0 ms ; ketten 1058 / 2699728,7 ms).

