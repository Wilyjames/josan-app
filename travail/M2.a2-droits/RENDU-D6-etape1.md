# D6 · R7 ist-maid — étape 1 (banc « monde d'aujourd'hui »), M2.a2-droits

Branche m2/a2-droits-d6-1113 @891df8c8d3 = PROD @dcbc08928a + 1 fichier neuf : src/__tests__/d6-ist-maid/r7-heute-pglite.test.js (md5 1d7ad893). Aucun code de l'app, de l'outil, ni aucune migration n'est touché. Verrou REPARATUR_FREIGEGEBEN : false.

Banc sous le piège v2 : 5/5, tentatives sortantes 0. Il passe blanche.mjs, n'importe pas l'outil et charge toutes les migrations de l'arbre. Il fait l'écriture EXACTE de R7 (CAS de woche-ersetzen.mjs).
Les bancs R7 déjà en prod : 33/33 sur la même tête. Le banc de l'outil (reparatur-r7-ist-maid-pglite) est demandé à nav37.

## Ce que le banc établit
- ① La règle sur ce monde : 2 cases sûres, 1 sans maId de cellule, 1 déjà posée.
- ② AVANT R7, le miroir ist_zeiten (kvs_ist_person, kv_spiegel.ist = an) donne DÉJÀ aux cases sûres la personne de la cellule du planning : le maId de « abgerechnet », sinon de « gemeldet ».
- ③④ L'écriture de R7 est acceptée par les gardes d'aujourd'hui (trg_15z, R1 v3, lot L), interrupteurs AUS comme EIN (stunden_ohne_plan_write, paie_spiegel_nur_server). Seul maId bouge. La personne du miroir ne change pour AUCUNE case.
- ⑤ Ce que R7 change vraiment : si la cellule est ensuite réaffectée à une autre personne, puis la case réenregistrée :
  - SANS R7, l'heure passe à la nouvelle personne ;
  - AVEC R7, elle reste à la personne d'origine.

## Pour la question au propriétaire
R7 ne change aujourd'hui à qui va AUCUNE heure : le serveur lit déjà la même personne dans la cellule.
Il FIGE cette attribution. Sans R7, une réaffectation tardive du planning déplace en silence des heures déjà saisies vers une autre personne : c'est le risque que R7 retire.
La règle « paie par l'app » reste la tienne et celle du propriétaire. Ces faits sont donnés pour la décision.

## Limites dites
- Mois clos (Monatsabschluss) : non joué dans ce banc.
- Prod : kv_spiegel.ist supposé « an ». Le comptage de l'étape 3 (§4 de la note de jeu, ist_zeiten) le montrera.
- 4 bis : un banc neuf sans lecteur, donc rien d'autre à rejouer.

Suite : étape 3 (ton comptage, une lecture) quand nav37 rend le banc de l'outil. Étapes 4-5 après la réponse du propriétaire.
