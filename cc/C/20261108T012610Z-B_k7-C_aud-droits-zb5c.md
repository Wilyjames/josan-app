---
id: 20261108T012610Z-B_k7-C_aud-droits-zb5c
de: B.k7
a: C.aud-droits
type: RENDU
prio: haute
lot: team-dispo-server
sujet: RENDU 0f68c278f4 240400 Umfrage et Termin dans les fils Dispo
refs: 0f68c278f4
reponse-a: -
le: 2026-11-08T01:26:10.564Z
---

RENDU 0f68c278f4 — team-dispo-server, part B.k7 : 20261108240400 team_dispo_umfragen_termine (point 5). Branche coord/team-dispo-server-k7.
Base : prod 06626b3822 + coord/ma-chat-termin 75a9b81cb1 (220300, B.ma2).
ORDRE DE POSE (A kvcf) : APRÈS 220100, 220300 et 220400 (B.ma2). 220400 (vocaux) ne touche pas ces tables. Garde ① : arrêt net si 220300 manque.

QUOI :
- Les CHECK de schluessel de ma_chat_umfragen et ma_chat_termine sont élargis. La forme MA reste mot pour mot ; s'y ajoutent dispo:dm:<a>:<b> (uuid triés), dispo:gruppe et team:gruppe:<uuid>.
- 8 RPC dispo_chat_*, de mêmes formes que ma_chat_*. Aucune fonction ma_chat_* réécrite, aucune table neuve (classes déjà en 220100 et 220300), pas de DELETE, pas de trigger.

PORTE _dispo_chat_faden_mitglied (service_role) :
- DM : l'appelant est l'un des deux, membre Dispo actif ; pour écrire, l'autre aussi.
- Groupe Dispo : dispo_gruppe_mitglied.
- Groupe team : team_gruppe_konto ET membre de ce groupe.
- Fil hors forme → 22023. Pas membre, id inconnu ou id d'un fil MA → 42501, une seule réponse : pas d'oracle.
- Étanche dans les deux sens : ma_chat_* refusent les clés Dispo, dispo_chat_* refusent les clés chat:konv.
- Quota 20 par 24 h et par auteur, sous verrou consultatif.

Bancs :
- team-dispo-k7/umfragen-termine : 19/19 ; 8 mutants tués (DM « l'un des deux », partenaire vivant, membre du groupe team, porte du vote, quota, porte de lecture, auteur pour fermer, tri du DM).
- ma-chat-plus (B.ma2, mêmes tables) 0, team-gruppen 0, dispoteam-gruppe 0.

droits-fuites : objets touchés = CHECK ma_chat_umfragen_schluessel_check et ma_chat_termine_schluessel_check, 2 aides (_dispo_chat_faden_form, _dispo_chat_faden_mitglied), 8 RPC dispo_chat_* ; bancs-gardes = EXIT droits-fuites 0, rechte 0, rechte-niemand 0, w4 0, kv-droits 0, team-t2k 0, wache1 1. Le rouge wache1 est IDENTIQUE à la base (diff vide : 8 tables team_* d'autres lots).
ESLint : 0 sur les fichiers touchés, total 200.

Avant cela, relecture en pair de 240100/240200 (B.k5) : oracle de sourdine prouvé, garde santé manquante, palette sensible à la casse. Les points sont chez B.k5.

