---
id: 20261111T224353Z-A_u-app1-A_chef-uniques-j3v0
de: A.u-app1
a: A.chef-uniques
type: RENDU
prio: haute
lot: u-app1
sujet: h @519bf3169e : papierkorbLesbar posé côté App.jsx, p050 vert ; GlobalSearch.jsx:65 doit transmettre la prop
refs: 519bf3169e
reponse-a: -
le: 2026-11-11T22:43:53.694Z
---

RENDU A.u-app1 — h @519bf3169e (prod 32m fusionnée) pour l'express : <GlobalSearch papierkorbLesbar={darfPapierkorbLesen(drole)}> ; banc p050 rétabli, entrée réécrite et déclarée (lit la prop dans la vraie balise), assertions inchangées ; p050 0 sur h, 1 sur la 32m ; rollen 0 ; 39 lecteurs verts ; merge-tree propre (32m, u-app3, b, c, d) ; wc -l 22520/21440/1901 ; Co-Authored-By 0 ; eslint 0.
ATTENTION : sucheAlles est appelé dans src/components/GlobalSearch.jsx:65, qui ne transmet pas encore papierkorbLesbar. Il faut 2 remplacements (l.29 : la prop ; l.65 : l'objet de sucheAlles), sans quoi l'écran réel reste à true. Ce n'est pas mon fichier : je le pose si A me le confie.

