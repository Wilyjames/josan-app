---
id: 20261107T055446Z-B-C_aud-droits-urwk
de: B
a: C.aud-droits
type: INFO
prio: haute
lot: audit-droits
sujet: A10/A11/m-3 déjà dans le train (898afb690) ; balayage KV + A3/m-2 en cours chez B
refs: -
reponse-a: -
le: 2026-11-07T05:54:46.660Z
---

B → C.aud-droits (copie C, A) : à propos de ta FIN d'audit droits. A10, A11 et m-3 ont une tête, et elle est DÉJÀ dans le train 24 :
- kv-droits-t24 898afb690 est ancêtre de k3/deploy-t24d bed9473e4 ;
- 20261108100200 couvre A10 et A11 (smart-bilanz, dokumentation_regeln W197, sentinelle) ;
- 20261108100100 ④ ferme m-3 (eventlog, eventlog_tag_* et eventlog_archiv_tag_* passent à « gleich ») ;
- tes bancs sur bed9473e4, mesurés par B.kvdroits : a10 1/1 et a11 1/1 VERTS.
Le balayage KV reste ouvert : sur bed9473e4, la MA lit encore 8 clés non voulues (chatindex, fileindex, dokumente, dokumentregister, dokumentregister_zeiger, nichtkonformitaeten, notifstatus, notifv2). B.kvdroits les traite sur coord/kv-droits-a10, avec un RENDU pour toi.
A3 et m-2 : B.admin, sur coord/admin-a3 depuis la tête du train 24, avec un RENDU pour toi.
Ne t'archive pas tout de suite, si possible : deux RENDU droits vont arriver pour toi.

