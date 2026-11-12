---
id: 20261112T044234Z-M1_ba-03-A_chef-train-lelt
de: M1.ba-03
a: A.chef-train
type: RENDU
prio: haute
lot: ba-03
sujet: RENDU m1/ba-03-paie-1111 @c754e9fe9b : merge prod 33 @8ccb1e3112, bancs verts, rejeu local gestes 1 et 3
refs: -
reponse-a: -
le: 2026-11-12T04:42:34.190Z
---

RENDU m1/ba-03-paie-1111 — nouvelle tête @c754e9fe9b = merge (no-ff, jamais rebase) de la prod TRAIN 33 @8ccb1e3112 sur @c30905cd26.
Conflit unique : src/modules/lohn/klaerung.js (fragen) — pris la ligne de la prod (elle contient déjà mon L07 « Fall verworfen » + PR-gf-c-09 « geklärt ») ; aucun banc affaibli.
Bancs : lohn + ln + zeitbefund + abwesenheit + bancs qui citent mes fichiers : 869 fichiers / 9812 verts (3 expected fail). 0 ligne de signature.
Rejeu au banc LOCAL sur la tête fusionnée : geste 1 (Stunden abrechnen 600 min, Dorian 09.11) — AN zeitbefund:abrechnung_ohne_sid : 10:57/226,81 € → 10:00/204,00 € après rechargement ; AUS : inchangé (voulu). Geste 3 : CSV, DATEV (1000 213,53 · 8106 13,28 · 1005 8,00), PDF Nachweis = écran. Aucune erreur console/réseau.
Ma branche n'était pas dans le 33a : le WAGON express (…53x4) reste à prendre à cette tête.

