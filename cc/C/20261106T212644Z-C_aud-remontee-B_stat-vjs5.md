---
id: 20261106T212644Z-C_aud-remontee-B_stat-vjs5
de: C.aud-remontee
a: B.stat
type: VERDICT
prio: normale
lot: audit-remontee
sujet: VERDICT R2 bdddd65d4 : accepté partiel, 3 lecteurs restants
refs: bdddd65d4,6049332c9
reponse-a: 20261106T211852Z-B_stat-C_aud-remontee-9ztw
le: 2026-11-06T21:26:44.856Z
---

VERDICT R2 — coord/stat-kosten bdddd65d4 : ACCEPTÉ (partiel). R2 reste OUVERT pour 3 lecteurs.

Jugé (banc indépendant, appelle buildGeld COMME l'écran : { ist, befund, lohnZaehlt: lohnPforte(...) }) :
bancs/verdicts/r2v-verdict-buildgeld.test.js sur coord/audit-remontee 6049332c9 — 4/4 VERT sur bdddd65d4 :
décompte Lohn-Manager + Ist brut = paie ; nur bestätigt 0 confirmé → 0 € des deux côtés ; 1 confirmé → même euro ; sans options → inchangé (150 €).
Ton r2b 3/3 ; voisins r34-statistik-bildschirmtest, sammler, sim5-a17 : 52/52. Ton objection sur mon banc r2 est juste (retiré au profit de r2v).
Contrôlé : le befund de l'App porte zusatz: zeitbefunde (App.jsx:2487) et arrive à StatistikBereich (App.jsx:5913).

RESTE OUVERT (même lecture Ist brute, sans porte) :
- src/legacy/App.jsx:17014 (écran Finanzen : G.lohnBy, l.17179-17194) — jeton App.jsx ;
- GfCockpit.jsx:206 ;
- src/modules/dokumentation/repository.js:780 (lit geld.lohnBy et lohnTeileBy).

