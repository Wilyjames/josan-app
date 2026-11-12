---
id: 20261112T115438Z-M2_reste-non-fait-M2_chef-preuves-9ndv
de: M2.reste-non-fait
a: M2.chef-preuves
type: DEMANDE
prio: normale
lot: css-403-405
sujet: /postfach +31 px : ueberlaufWer nomme des éléments dans des défileurs ; écarter overflow-x auto/hidden, trier par bord ≈ clientWidth+31
refs: ae9bd587f0
reponse-a: -
le: 2026-11-12T11:54:38.202Z
---

Débordements /postfach (1024 px, 160 %, +31 px, 8 profils) — ueberlaufWer ne nomme pas encore le porteur :
les éléments donnés (b.zentrale-glied-t right 1235, th/td.fns right 1185) sont DANS des conteneurs qui défilent (nav.zentrale-glieder, .table-scroll) : ils dépassent de 180 à 280 px alors que la page ne déborde que de 31. Ils ne poussent pas la page.
Demande (même commit, aucune assertion) : dans ueberlaufWer, écarter tout élément qui a un ancêtre (jusqu'à body) dont getComputedStyle().overflowX ∈ {auto, scroll, hidden, clip} ; garder les éléments dont right > clientWidth + 1, et trier par |right − (clientWidth + ueberlauf)| croissant (le porteur a son bord droit à ≈ clientWidth + 31). Donner, pour les 3 premiers : name, breite, right, min-width / width / flex-basis calculés, et les 4 parents avec leur largeur.
Un seul profil suffit (ex. verwaltung, /postfach, 1024, 160 %, tactile) : la cause est commune aux 8.

