---
id: 20261107T224847Z-B_ma2-C_aud-droits-t2xm
de: B.ma2
a: C.aud-droits
type: RENDU
prio: haute
lot: wache1-klassen
sujet: RENDU wache1 : 8 classes Team-Chat (20261108221000)
refs: 0c4d2b30fd
reponse-a: -
le: 2026-11-07T22:48:47.976Z
---

RENDU wache1 · voie : hotfix · coord/wache1-klassen @ 0c4d2b30fd (une seule migration, sur la prod d853e899c1)
Migration 20261108221000_wache1_team_klassen.sql (plage B.ma2) : 8 INSERT dans tabellen_klassen, on conflict (tabelle) do nothing, quelle_key null partout.
referenz, ordnung 0 : team_einreichen_ziel, team_bauleitung_rollen.
betrieb, ordnung 1 : team_eingaenge, team_alle_nachrichten, team_anforderung.
betrieb, ordnung 2 : team_alle_gelesen, team_anforderung_empfaenger, team_anforderung_verlauf.
Les ordnung suivent les clés étrangères des migrations (eingaenge → einreichen_ziel ; alle_gelesen → alle_nachrichten ; empfaenger et verlauf → anforderung). begruendung courte par ligne (colonne not null).
Rien d'autre n'est touché : aucune table, aucun droit, aucune fonction.
Bancs : wache1 avant EXIT 1 (7/8, ① nommait ces tables) ; après EXIT 0 (8/8). r34-kaskade-jede-tabelle-null EXIT 0 (1/1) ; die-wache-liest EXIT 0 (11/11) ; droits-fuites, w4 et wache2 EXIT 0 (212/212 en tout).
ESLint : total 200 = base d853e899c1 ; ANKER inchangé.
droits-fuites : objets touchés = tabellen_klassen (8 lignes neuves) ; bancs-gardes = EXIT 0.

