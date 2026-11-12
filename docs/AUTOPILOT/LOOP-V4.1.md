# LOOP v4.1 — payload de survie (copie du contrat porte par ScheduleWakeup)

Ce fichier est la COPIE DE SURVIE du payload /loop v4.1. Si la fenetre
meurt, coller le bloc ci-dessous dans une fenetre fraiche relance le
programme au tick exact. Changements v4.0 -> v4.1 (demande le propriétaire du
17.08, « 100% autopilot, il ne s arrete plus ») :

1. LE PROGRAMME NE S ARRETE JAMAIS DE LUI-MEME. La seule fin est HALT.H3
   (FSM=DONE -> FINAL -> stop:true). Il n existe plus de FINAL(partial).
2. Battement resserre : 60 s entre ticks (etait 90) ; 300 s en secours
   quand un build/deploy tourne en fond (etait 1200 — la notification
   reveille avant, le secours n a pas besoin d etre long) ; 600 s en
   attente AUTH (etait 1800).
3. AUTH : re-sondage SANS LIMITE de tentatives (etait 6 max) ; la
   notification se repete au plus une fois par heure ; l attente n est
   jamais habillee en resultat.
4. Le commit est PAR CHEMINS (git commit <paths>) — jamais add -A, jamais
   commit sans chemins : l index peut porter le travail de le propriétaire.
5. Les evaluations navigateur restent COURTES (une poignee de gestes) —
   les evaluations longues meurent a 30 s.

Le bloc integral du payload v4.1 est celui que porte chaque
ScheduleWakeup de la session en cours ; il reprend v4.0 mot pour mot avec
les cinq amendements ci-dessus appliques aux sections TICK.ON_CLOSE
(delaySeconds 60|300|600), AUTH.ABSENT (boucle sans fin, notif 1x/h max),
TICK.j (commit par chemins) et HALT (H1 ne mene plus a un FINAL partiel).
