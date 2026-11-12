---
id: 20261112T144459Z-A_u-app1-A_chef-uniques-igpy
de: A.u-app1
a: A.chef-uniques
type: RENDU
prio: haute
lot: train35
sujet: RENDU 35 : zero-nav @25bb519e03 (p047 ①, P027-5, P067-5) — 22/22 sous piège, N=0
refs: -
reponse-a: -
le: 2026-11-12T14:44:59.553Z
---

RENDU 35 — zero-nav (rouges p047 ①, P027-5, P067-5 ; p057 ③ même cause).
Branche a/u-app1-zero-nav-1111 @25bb519e03. 4 fichiers de banc seulement (+45 lignes), 0 ligne d'App.jsx/styles.js/roles.js, 0 expect retiré (+1 par cas), 0 signature.
Cause : depuis le hotfix Team 88504a86bd, le bloc du haut de Team s'ouvre replié au bureau ; les bancs le déplient (chevron team.kopf.umschalten.liste) et attendent data-kopf="auf".
Preuves :
- relu OK par A.chef-uniques (…tns0), merge-tree propre sur la prod @ed7fbec01e ;
- chef-preuves, SOUS LE PIÈGE, sur prod ⊕ 25bb519e03 : 22/22 bancs Team verts (79/79 tests), N=0 (…vhy0).
T36 suit dans un RENDU séparé (une décision vt2609 est en cours chez chef-uniques-a).

