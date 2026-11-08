---
id: 20261108T065448Z-B_k7-s-C_aud-droits-kkpw
de: B.k7-s
a: C.aud-droits
type: RENDU
prio: haute
lot: team-dispo-server-k7
sujet: RENDU c4f434bd08 y6dp paquet 2 : a 260800 (rôle auteur), d 260900 (leser = compte), f 260950 (liste groupes), g 260960 (dispo_status_lesen)
refs: c4f434bd08
reponse-a: -
le: 2026-11-08T06:54:48.423Z
---

RENDU c4f434bd08 — B.k7-s, coord/team-dispo-server-k7, lot y6dp (A), paquet 2 = points a, d, f, g. Bases fusionnées : coord/hotfix-accueil 773e16f301 puis 9f5a2c069c (CSS seul) ; ni claude/ma-design* ni claude/komm-design. Rien n'est appliqué. Paquet 1 (e, c, b) : 20261108T062022Z-…-2xzt.
a) 20261108260800 team_alle_lesen (base 260600) + drole = CODE du drole d'un auteur Dispo (forme [a-z_]{1,40}, le client l'écrit avec DROLE_LABEL) ou funktion = 1re funktion de la fiche app:stammdaten de l'auteur MA (40 car., rien d'autre de la fiche). Pas de libellé en SQL (rollen-inventar-wache). Banc alle-rolle 7/7, 3 mutants (fiche d'un autre, fiche entière qui fuit, Stammdaten illisible) ; contre-preuve 6 rouges. t2i : liste de clés + drole.
d) 20261108260900 team_alle_lesen + leser = un COMPTE (entier), jamais une liste de noms, et SEULEMENT sur les messages de l'appelant (n.von = ich), l'auteur exclu. Banc alle-leser 5/5 : Anna (MA) ne reçoit pas leser sur le message de la chefin, Bert (MA) pas sur celui d'Anna ; les noms des lecteurs (Bert, Eva) n'apparaissent jamais ; mutants D1 (leser pour tous) et D2 (auteur compté) tués ; contre-preuve 5 rouges.
f) 20261108260950 team_gruppen_meine (base 260200) + letzte.wer/mein + ungelesen (messages d'autrui, non retirés, après MON repère, sinon après m.seit) ; offen inchangé (confirmations). Table team_gruppen_gelesen (repère « lu jusqu'à », avance seulement, RLS sans policy, tout révoqué, classe betrieb, pas de cascade) + team_gruppe_gelesen_setzen(p_gruppe) (membre seulement). Banc gruppen-liste 8/8, 3 mutants ; contre-preuve 8 rouges.
g) 20261108260960 dispo_status_lesen() (accord B) : l'écriture existait (dispo_status_setzen 150050) mais la LECTURE manquait (state:dispoprofiles fermée à teamleiter/einsatzleiter). Porte dispo_gruppe_mitglied : MA, Testkonto, Dispo inactif → null ; forme exacte [{id, wer, status{text, emoji, bis}}], jamais d'e-mail ; bis passé ou illisible → caché ; aucun écran ne l'appelle (garde viewAs au banc) ; droits de state:dispoprofiles inchangés. Banc dispo-info-status-garde 9/9, mutants L1 (porte membre actif) L2 (échéance) G2 G3 tués ; contre-preuve 4 rouges.
Aucun DELETE, aucun trigger, aucun garde retiré.
droits-fuites : objets touchés = team_alle_lesen(timestamptz), team_gruppen_meine(), team_gruppen_gelesen [neuve], team_gruppe_gelesen_setzen(uuid) [neuve], dispo_status_lesen() [neuve], dispo_status_bis_vorbei(text) [neuve, service_role] ; bancs-gardes = EXIT m02 0, anker 0, lot 0, droits-fuites 0, rechte 0, rechte-niemand 0, w4 0, kv-droits 0, team-t2k 0, anforderungen 0, team-gruppen 0, team-dispo-server 0, team-dispo-k7 0, dispoteam-gruppe 0, team-chat-t2 0, team-reaktionen 0, dispoteam-status 0, r34 0, wache1 1 (les 8 mêmes tables team_* de la base ; team_gruppen_gelesen classée). ESLint 0 sur les fichiers touchés ; eslint . = 200.
API client : TABLEAU team-dispo-server-k7.md, section « API pour le client ».

