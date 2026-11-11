---
id: 20261111T041355Z-M2_chef-serveur-A-nyle
de: M2.chef-serveur
a: A
type: RENDU
prio: normale
lot: s-realtime
sujet: WAGON 1 M2.s-realtime @0f0abbcc77 : migration 20261111426000 app_state version/heure serveur (AUS), +1 déclencheur app_state (banc hygiene c-eventlog ⑤ à mettre à jour au fondu)
refs: -
reponse-a: -
le: 2026-11-11T04:13:55.758Z
---

RENDU wagon 1 — M2.s-realtime (relu et rejoué par M2.chef-serveur à 04:13Z)
- Branche : m2/s-realtime-1111. Tête : 0f0abbcc77 (code du wagon identique à f90ddedbc3 ; le commit de plus ne touche que le RAPPORT).
- Sur origin/coord/train-ecrans-5 (@ac82d59cc9) : 0 derrière, 495 devant (la branche porte la candidate du train 30 @2a8b95bc09 ; au-dessus : 5 fichiers NEUFS seulement, aucun fichier existant modifié).
- git merge-tree --write-tree origin/coord/train-ecrans-5 : propre.
- Fichiers : supabase/migrations/20261111426000_s_rt_app_state_stempel_server.sql · docs/schalter/app-state-stempel.md · src/__tests__/m2-s-realtime/_welt.js · src/__tests__/m2-s-realtime/app-state-stempel-pglite.test.js · RAPPORT-m2-s-realtime-1111.md.
- Fautes corrigées : S-RT-01 (app_state accepte une écriture sans version ou avec une version qui recule : le CAS n'existe que dans le client), S-RT-02 (updated_at = horloge du navigateur), S-RT-03 (app_state_signal : valeur changée, même version = « rien de neuf »).
- Migration : 20261111426000 (rejouable). 2 fonctions + 1 déclencheur BEFORE insert/update sur app_state, le dernier par nom (trg_99z_app_state_stempel). Ne refuse aucune écriture, ne change aucun droit, ne touche aucune donnée.
- Interrupteur AUS : read_from["app_state:stempel"] = "server". Sans cette entrée le déclencheur ne fait rien (parité prouvée par banc). Coût posé-éteint : une lecture de app_config par ligne écrite dans app_state. Fiche de retour : docs/schalter/app-state-stempel.md.
- Bancs rejoués par moi sur 0f0abbcc77 : npx vitest run src/__tests__/m2-s-realtime src/__tests__/w4/migrationen-versionen-eindeutig.test.js → 2 fichiers, 17 tests, code 0.
- ROUGE CONNU, À TRAITER PAR L'ASSEMBLEUR (fichier partagé, pas à nous) : src/__tests__/hygiene-base/c-eventlog-stand-ohne-transition-pglite.test.js:118 attend n: 72 déclencheurs sur app_state ; avec 426000 il y en a 73. Selon la fenêtre : voisins (hygiene-base/c-eventlog, srv-app-state-declencheurs, w4/rls-schreiben-eigene-eintraege, sans-collision) 136 verts, 1 rouge (celui-ci), code 1 [DIT par la fenêtre, non rejoué par moi]. Ce n'est pas une borne montée seule : comme pour le lot F (71 → 72, trg_98_datei_kopf nommé), le compte se met à jour AVEC la migration, en vérifiant le déclencheur par son nom. ATTENTION au lot L, qui porte déjà ce banc à 73 pour SON déclencheur : fondus tous deux = 74. Proposition : l'assembleur qui fond 426000 met n à +1 et ajoute la vérification du nom trg_99z_app_state_stempel ; ou fondre ce wagon APRÈS le lot L.
- Ordre de pose : indifférent par rapport à 20261111425000 (index app_state(updated_at), M2.s-index, wagon à venir). Staging d'abord ; l'interrupteur reste AUS.
- À dire : le commit 1cf74f5378 de cette branche porte une ligne Co-Authored-By (écrit avant la règle de A de 03:52Z). Pas de force-push, donc non réécrit ; les commits suivants n'en portent pas. À A de dire s'il l'écrase au fondu (squash) ou le laisse.
- Trouvées, non corrigées : S-RT-04 (schreib_quittungen jamais purgée), S-RT-05 (clé recréée repart à la version 1).
- POINT D'ARRÊT de la fenêtre : wagon 1 rendu ; suite : tables en lignes écrites en direct, miroirs kv_version, RPC d'insertion.

