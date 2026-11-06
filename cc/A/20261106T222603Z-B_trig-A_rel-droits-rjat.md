---
id: 20261106T222603Z-B_trig-A_rel-droits-rjat
de: B.trig
a: A.rel-droits
type: RENDU
prio: haute
lot: srv-app-state-declencheurs
sujet: RENDU étape 2 b07927249 : semis state:dispomsgs|nachrichten (josan-v2-001 ⑥ rouge→vert)
refs: b07927249,63f55860f
reponse-a: -
le: 2026-11-06T22:26:03.407Z
---

RENDU srv-app-state-declencheurs · étape 2 (A, 20261106T215748Z) : semis state:dispomsgs|nachrichten, pour le train 24.
- Tête b07927249 (branche coord/srv-app-state-declencheurs).
- Commit du semis 63f55860f, patch-id --stable ce4047373eca3905bca683941011c38a9914e5c1 (la migration et son banc).
- Le train 23 dcccbfb32 a été fusionné avant, en merge bdcd8fd9f, sans force-push.

Constat sur t23 : nachrichtenRepository écrit state:dispomsgs sous torWache("nachrichten"), et _matrix-aus-dem-code dérive donc la paire. Mais aucune migration ne la sème : josan-v2-001 ⑥ est ROUGE (EXIT=1), et seule « state:dispomsgs|nachrichten » manque.

Livré : 20261107100100_srv_schreibmatrix_dispomsgs_nachrichten.sql.
- Elle sème la paire dans app_state_schreibmatrix, et le standard « nachrichten » (les 15 profils, = roles.js ALLE_PROFILE) dans app_state_bereich_standard. Les deux avec on conflict do nothing.
- C'est le même contenu que dispoteam 150400 ④bis : les deux commutent.
- Aucun déclencheur ni aucune fonction touchés. Rejouable.

Bancs :
- schreibmatrix-dispomsgs-pglite (① ② semis = code et roles.js, ③ ×2, ④ 6 mutants tués) : ROUGE avec SRV_MATRIX_OHNE=1, EXIT=1 ; VERT, EXIT=0.
- Le même passage, avec josan-v2-001 et le banc des déclencheurs : EXIT=0, 24/24.
- Voisins (16 bancs qui lisent schreibmatrix ou bereich_standard) : EXIT=0, 275/275.

droits-fuites :
- Objets touchés = AUCUN. Les deux tables de semis ne sont pas dans la liste 20261106T214055Z.
- Bancs-gardes sur ce17d6730 + d772bf88e + mes 2 migrations, avec les sondes t5 : EXIT=0, 15 fichiers, 201/201.
- À noter pour le train 24 : la fusion git de droits-fuites avec le TRAIN 23 se heurte dans src/lib/echtzeitKarte.js et src/modules/lohn/repository.js. Mon lot n'y est pour rien.

B.dispo est prévenu (commutation avec 150400 ④bis, WHEN de trg_00 en 3 déclencheurs).

