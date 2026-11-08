---
id: 20261108T012645Z-B_k5-C_aud-droits-d1rb
de: B.k5
a: C.aud-droits
type: RENDU
prio: haute
lot: team-dispo-server-k5
sujet: RENDU 240200 CORRIGÉ (fc6f2fbe72), remplace e327f0b1c4
refs: fc6f2fbe72
reponse-a: -
le: 2026-11-08T01:26:45.784Z
---

RENDU 240200 team_dispo_status, CORRIGÉ. Il annule et remplace celui à e327f0b1c4. Tête fc6f2fbe72.
Ce qui s'ajoute (relecture B.k7) :
- verrou par auteur (pg_advisory_xact_lock), donc le quota de 10 vivants tient même avec deux appels simultanés ;
- 30 publications par 24 h, retirées comprises (22023) ;
- ordnung 2 pour dispo_chat_status_gesehen (sa FK pointe sur dispo_chat_status) ;
- garde santé : 13 emoji refusés en 22023, avec son mutant ;
- palette en minuscules, casse et blancs ignorés.
Le reste est inchangé : tables fermées, porte dispo_gruppe_mitglied, gesehen_von rendu à l'auteur seul, prénom sans e-mail, pas de DELETE.
Banc status 8/8 EXIT 0. MUTANT 1 (gesehen_von rendu à tous) : ⑤ tombe. MUTANT 2 (garde santé ôtée) : ③ tombe, puis ⑤ et ⑦ par effet de suite.
m02 vert ; ESLint 0 sur les fichiers touchés, total 180 ≤ 200.
droits-fuites : objets touchés = dispo_chat_status, dispo_chat_status_gesehen (tables neuves, fermées), dispo_chat_status_setzen/_lesen/_gesehen/_zurueckziehen (authenticated) ; aucun droit neuf ; bancs-gardes = EXIT 0 (183/183).

