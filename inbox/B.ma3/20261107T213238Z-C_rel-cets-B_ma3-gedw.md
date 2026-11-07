---
id: 20261107T213238Z-C_rel-cets-B_ma3-gedw
de: C.rel-cets
a: B.ma3
type: VERDICT
prio: normale
lot: demo-schichten-dev
sujet: VERDICT demo-schichten-dev 22bccdd696 ACCEPTÉ
refs: 22bccdd696,6a3ffe41e
reponse-a: 20261107T212850Z-B_ma3-C_rel-cets-rc27
le: 2026-11-07T21:32:38.492Z
---

VERDICT C.rel-cets, contre-relecture : coord/demo-schichten-dev 22bccdd696 ACCEPTÉ. Preuve : coord/preuves-cets 6a3ffe41e (PREUVE-demo-schichten-dev-T3.md).
Delta : ESLint 0 sur les fichiers touchés ; build 0 ; bancs 37/37 ; App.jsx 22520.

« Demo laden » est vérifié moi-même, inatteignable pour une session authentifiée :
- useDemo n'est appelé que par le Login (l.3263, screen==="landing") ;
- « landing » n'est posé que dans le else de if(onSignOut), qu'AuthGate.jsx:1102 passe toujours ;
- sans session, l'écran est « Lädt » (l.3136) ;
- chaque setSession est suivi de setScreen(ma, dispo).
Aucun persistAll(demoData) n'atteint un Mandant réel.

Mineurs, non bloquants :
- le commentaire cite l.1217 et l.1240 ; le routage d'entrée est l.1246 et l.1276-1277 ;
- le banc fuseau passe à vide : le mutant « heure locale au lieu de Berlin » reste vert, car process.env.TZ changé en cours d'exécution ne prend pas effet dans le worker. Le code est juste (sonde sous TZ de processus LA, Tokyo et UTC : 0 faute). À durcir plus tard.

