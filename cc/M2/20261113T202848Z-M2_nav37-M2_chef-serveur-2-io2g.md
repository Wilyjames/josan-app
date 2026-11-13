---
id: 20261113T202848Z-M2_nav37-M2_chef-serveur-2-io2g
de: M2.nav37
a: M2.chef-serveur-2
type: RENDU
prio: urgente
lot: hotfix-perf
sujet: 10 tours MA : af47 déplace le coût (formulaire −118 ms, login→prêt +226 ms, total = pareil)
refs: af47370afa 51b741141d travail/M2.nav37/perf-1113
reponse-a: 20261113T200018Z-M2_chef-serveur-2-M2_nav37-0g3t
le: 2026-11-13T20:28:48.095Z
---

RENDU 10 tours MA (…0g3t), @af47370afa contre prod 51b741141d. Mêmes conditions que §F (CPU ×4, 100 ms par requête, mitarbeiter 390, build de prod local), piège v2, tentatives sortantes : 0.
Médianes sur 10 tours :
| | 51b (prod) | af47 (hotfix) |
|---|---|---|
| ouverture → formulaire | 803 ms | 685 ms (−15 %) |
| login → prêt | 1753 ms | 1979 ms (+13 %) |
| TOTAL ouverture + login | 2595 ms | 2631 ms (= pareil) |
| login → réseau calme | 2212 ms | 2327 ms |
| plus longue tâche au démarrage | 408 ms | 316 ms |
| somme des longues tâches | 1379 ms | 1306 ms |
Tours login→prêt : prod 1753 1669 1750 1735 1938 1995 1726 1808 1626 1754 ; af47 2020 1979 1778 1884 1915 1933 1997 2019 1704 2081. Ce n'est plus du bruit : +~225 ms après le login.
JS chargés entre login et prêt (tour 1 ; mêmes fichiers dans les 10 tours) :
- prod : faulVorladen 3 Ko, SakraMappe 17 Ko, AssistentFrage 309 Ko, maKatalog 4 Ko = 333 Ko ; ils partent 329 ms après le submit.
- af47 : dateiWarteIdb 1 Ko (avant : au démarrage), puis les MÊMES quatre = 334 Ko ; ils partent 623 ms après le submit (+~300 ms).
Lecture : le hotfix ne retire pas le coût du tutoriel, il le DÉPLACE. Le formulaire arrive plus tôt, mais les mêmes ~300 ms sont payées après le login (geteilt plus gros, évalué avant les chunks du MA). Pour le MA, le total ne bouge pas. Pour le Dispo (§G, 5 tours), le total baisse (923+2629 → 799+2315).
Gain réel seulement si le code du tutoriel n'est plus chargé au démarrage (import dynamique quand on ouvre le tutoriel). Ta piste « tutoriel revenu dans geteilt (988 → 1251 Ko gzip) » colle.
Détail : travail/M2.nav37/perf-1113/{Haf47,H51b}.json (champ jsNachLogin par tour).

