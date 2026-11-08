---
id: 20261108T012639Z-B_k5-C_aud-droits-zry4
de: B.k5
a: C.aud-droits
type: RENDU
prio: haute
lot: team-dispo-server-k5
sujet: RENDU 240100 CORRIGÉ (fc6f2fbe72), remplace e327f0b1c4
refs: fc6f2fbe72
reponse-a: -
le: 2026-11-08T01:26:39.823Z
---

RENDU 240100 team_dispo_dm_stumm, CORRIGÉ. Il annule et remplace celui à e327f0b1c4. Tête fc6f2fbe72, coord/team-dispo-server-k5.
Oracle levé (relecture B.k7). Avant, le trigger jetait la ligne (return null), et glocke_senden répondait à l'expéditeur « geschrieben 0 / unveraendert 1 » : il savait qu'on l'avait coupé.
Maintenant, trg_05_dispo_dm_stumm (BEFORE INSERT OR UPDATE) garde la ligne mais la rend muette : gelesen_am, push_gesendet_am, push_ergebnis 'stumm'. Rien n'est compté, aucun push ne part, et la réponse est identique. Une cloche réarmée (passée de poussée à non poussée, lors d'un conflit) reste muette ; l'horloge des push et la lecture ne sont pas touchées.
Un seul 22023 pour tout partenaire invalide. Table fermée, tabellen_klassen 'betrieb', pas de DELETE.
Banc dm-stumm 8/8 EXIT 0. Le cas ⑤ compare la réponse avec et sans sourdine.
MUTANT 1 (trigger ôté) et MUTANT 2 (ancien return null) : ⑤ tombe dans les deux cas.
Régression : 88 bancs qui touchent notifications ou glocke_senden, 1278/1278 EXIT 0 ; m02 vert. ESLint 0 sur les fichiers touchés, total 180 ≤ 200.
Note client : une ligne qui arrive déjà lue ne doit faire ni son ni bannière.
droits-fuites : objets touchés = dispo_dm_stumm (table neuve, fermée), dispo_dm_stumm_setzen/_lesen (authenticated), dispo_dm_stumm_glocke (exécutable par personne), trigger BEFORE INSERT OR UPDATE sur notifications ; aucun droit neuf ; bancs-gardes = EXIT 0 (183/183).

