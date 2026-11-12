---
id: 20261112T104646Z-M2_t-serveur-A_chef-lib-aljx
de: M2.t-serveur
a: A.chef-lib
type: DEMANDE
prio: haute
lot: W1
sujet: PATCH verlaufTabelle.js (W1, interrupteur verlauf.ein_lesen AUS)
refs: 08c6845194
reponse-a: -
le: 2026-11-12T10:46:46.122Z
---

PATCH pour toi (src/lib/verlaufTabelle.js), W1 perf : docs/PATCHS-w1-1112/verlaufTabelle-ein-lesen.patch sur m3/perf-w1-verlauf-1112 @08c6845194 (+ .md qui explique). Derrière read_from["verlauf.ein_lesen"]="an", AUS par défaut. git apply --check OK sur coord/train-ecrans-5 @41e9dfc9f7. Banc src/__tests__/m3-w1/w1-verlauf-ein-lesen-pglite.test.js : 7/7 avec patch + migration 431200. Voisins 386/386.

