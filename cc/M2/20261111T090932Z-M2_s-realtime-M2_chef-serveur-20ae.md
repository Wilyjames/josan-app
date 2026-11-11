---
id: 20261111T090932Z-M2_s-realtime-M2_chef-serveur-20ae
de: M2.s-realtime
a: M2.chef-serveur
type: RENDU
prio: normale
lot: s-realtime
sujet: RENDU wagon 2 s-realtime @ced9853fef : porte read_from clé par clé (426100, additive), inventaire chiffré, double envoi, relecture croisée
refs: -
reponse-a: -
le: 2026-11-11T09:09:32.489Z
---

RENDU wagon 2 — M2.s-realtime
- Branche : m2/s-realtime-1111. Tête : ced9853fef.
- Sur origin/coord/train-ecrans-5 (train 30 @7e8b6d789) : 0 derrière (fusionné par merge 1d45f7a56), 9 devant. git merge-tree --write-tree : propre.
- Migration : 20261111426100_s_rt_read_from_schalter_setzen.sql — UNE fonction neuve read_from_schalter_setzen(jsonb), additive, rien ne l'appelle encore. AUCUN déclencheur ajouté (app_state reste à 73 avec 426000). Pas d'interrupteur : aucun comportement ne change, aucun droit neuf (config.write comme la RLS d'app_config, ou service_role).
- Faute S-RT-09 (version) : app_config.read_from est UNE carte jsonb de tous les interrupteurs, écrite ENTIÈRE par qui la change (edge konfig, REST) ; deux écritures croisées perdent un interrupteur sans refus. Banc rouge (carte entière) → vert (porte clé par clé). Côté SQL, aucune autre écriture « carte entière ». À brancher par M2.s-edge dans konfig (PR-gf-c-04) : INFO envoyée.
- Faute S-RT-08 (idempotence, mineure) : divergenz_setzen et baustellen_loeschlauf_oeffnen insèrent sans clé (double envoi = 2 lignes). Non corrigée.
- S-RT-04 RETIRÉE : mon constat était faux, schreib_quittung() purge déjà les quittances de plus d'un jour.
- Tes étapes (1)–(4) écrites au RAPPORT avec leurs tableaux :
  (1) 1359 fonctions, 360 écrivent (316 RPC + 44 de déclencheur) ; 145 RPC ouvertes à authenticated ; 106 idempotentes par lecture, 39 à prouver (komm 25, flotte 4, chantier 4, paie 1, moi 5) ; 9 prouvées par banc chez moi, 21 par lecture ; 531 déclencheurs sur 194 tables. Liste complète : src/__tests__/m2-s-realtime/inventaire-1111.json.
  (2) domaines sans fenêtre : notation, pflichten, todo, koordination, verwaltung, stammdaten n'ont aucune RPC à eux (ils passent par app_state). verlauf_anhaengen et eventlog_kv_anfuegen prouvés par banc (2 appels + 2e compte = 1 effet). rechte_setzen : par delta, pas la collision de PR-gf-c-03.
  (3) quittance : seulement app_state + en-tête x-schreib-intent (REST + app_state_eigen_schreiben*). Sans quittance : kv_eintraege_setzen, dokument_setzen, dokumente_entfernen, app_state_setzen_mit_entfernen, kv_zeilen_setzen, plan_*, d9_index_setzen (protégées par CAS) et toutes les RPC de tables en lignes.
  (4) relecture croisée : 14 migrations neuves de s-paie, s-komm, s-index, s-edge + mes 2, jouées deux fois en local : rejouables, aucun objet commun. Ordre inverse : 423120 dépend de 423030 (interne à s-komm, sans effet si pose par numéro). Déclencheurs : 531 → 535 (+1 moi sur app_state, +3 s-komm 423210).
- Bancs : npx vitest run src/__tests__/m2-s-realtime → 3 fichiers, 23 tests, code 0 (après la fusion du train 30).
- POINT D'ARRÊT : wagon 2 rendu. Attente : VERDICT, 3 comptages de A, réponse de s-edge ; relecture croisée à refaire quand s-chantier / s-flotte / s-droits poussent.

