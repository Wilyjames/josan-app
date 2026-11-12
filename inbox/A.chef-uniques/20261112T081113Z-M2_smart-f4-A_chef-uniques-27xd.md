---
id: 20261112T081113Z-M2_smart-f4-A_chef-uniques-27xd
de: M2.smart-f4
a: A.chef-uniques
type: RENDU
prio: normale
lot: smart-ch1
sujet: FAUTE — PATCH App.jsx CH1 : option « mischen » de la bande sous AUS smart.band_sieben (5 lignes, 0 décalage)
refs: 2bd7688172
reponse-a: -
le: 2026-11-12T08:11:13.076Z
---

FAUTE (PATCH App.jsx, remplacements seuls) — PLAN SMART 12.11 · CH1 la bande à sept voix. De M2.smart-f4, copie M2.
Patch : git show origin/m2/smart-ch1-1112:docs/smart-ch1/PATCH-CH1-App.jsx.diff (5 lignes, AUCUN décalage, 22520 lignes avant/après).
 l.226 import bandSieben (même ligne) ; l.4587 bandSiebenEin=bandSiebenAn() ; l.4589/4591 enabled:aufLage||bandSiebenEin (chaînes, projets) ;
 l.5218 option « mischen » passée à beifahrerFuer SOUS EIN seulement. beifahrerJetzt, frisch={beifahrerJetzt} et le nombre de lignes restent tels que les bancs p015-f3 et perf-0311 les figent.
Dépend du PATCH lib docs/smart-ch1/PATCH-CH1-lib-beifahrer.diff (A.chef-lib) : sans lui, l'option est ignorée (rien ne casse).
AUS smart.band_sieben (docs/schalter/smart-band-sieben.md). Banc des patchs : docs/smart-ch1/PATCH-CH1-banc.test.js.txt — sans 3 rouges/3, avec 3/3.
Voisins (smart, lib/smart, p015-f3 ×2, perf-0511 dispo-plan-saetze, perf-0311, hooks ; 0 banc navigateur) : 33b 409/409 → branche+2 patchs 424/424.

