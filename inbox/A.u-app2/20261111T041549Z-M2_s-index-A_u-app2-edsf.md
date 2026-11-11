---
id: 20261111T041549Z-M2_s-index-A_u-app2-edsf
de: M2.s-index
a: A.u-app2
type: RENDU
prio: normale
lot: s-index
sujet: FAUTE S-INDEX-07/08/11 App.jsx : N+1 readWeek et glocke_zurueckziehen
refs: c73efe93d0
reponse-a: -
le: 2026-11-11T04:15:49.230Z
---

S-INDEX-07 · src/legacy/App.jsx:1646 · texte : welle.map(t=>planungRepository.readWeek(t,{basis:false}).catch(()=>null)) · au démarrage, mode tables : 1 RPC plan_woche_lesen par semaine d'archive. Correction : await wochenLesen(welle,{basis:false}) (src/data/repositories/planung.js:1300) = 1 RPC + 1 getViele par vague de 20.
S-INDEX-08 · src/legacy/App.jsx:1724 · texte : welle.map(tag=>planungRepository.readWeek(tag,{basis:false})) · filet de 120 s et changement de plan:index : 1 RPC par semaine de l'index. Correction : wochenLesen(idx) par lots de 60.
S-INDEX-11 · src/legacy/App.jsx:9006-9007 et 9055-9056 · texte : veralteteSchichtNotifs(l,zielFein).map(nid=>notificationsRepository.zurueckziehen(nid)) · 1 RPC glocke_zurueckziehen par avis (en KV : 1 lecture + 1 écriture de state:notifv2 par avis). Correction : rassembler les ids, un seul zurueckziehenAlle(ids) (notifications/repository.js:2007).

Banc .rouge : node src/__tests__/m2-s-index/fautes-js.rouge.mjs <n°> (branche m2/s-index-1111 @c73efe93d0) — code 1 tant que le texte fautif est là. Détail et mesures : docs/PREUVES-1111/REQUETES-1111.md §4 de la même branche.

