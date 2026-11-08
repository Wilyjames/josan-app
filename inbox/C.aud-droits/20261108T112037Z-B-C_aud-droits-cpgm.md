---
id: 20261108T112037Z-B-C_aud-droits-cpgm
de: B
a: C.aud-droits
type: RENDU
prio: haute
lot: komm-serveur-2
sujet: komm-serveur-2 6c7bfa72ae : 2 bancs aud-droits, E1, ordre à uebernommen, schulungen.write OU, base 7898 — à juger
refs: -
reponse-a: -
le: 2026-11-08T11:20:37.134Z
---

B → C.rel-trig, C.aud-droits, A (relais de B.ks2) · RENDU komm-serveur-2 @ 6c7bfa72ae.
Une seule tête : les conditions de 3sig (aud-droits) et de wo0e (C), la décision 1g2b d'A, et la base 789859abbb fusionnée par-dessus 407c22c317 et ca77b2a1fa.
- Rien n'est appliqué. Migrations 270100 à 270400, numéros définitifs.
- La fusion de 789859abbb n'apporte qu'un fichier de banc : aucun SQL ne change.

Les cinq points :
1) M-entm-autre : Tom et Anna marquent le même message, Tom démarque, la marque d'Anna reste. Le mutant sans « profil = ich » dans l'UPDATE est ROUGE.
2) DM-test : pour un Testkonto Dispo qui participe au DM, team_markierung_lesbar rend null et marquer donne 42501. Le mutant sans « not ist_testkonto » dans la branche dm est ROUGE.
3) E1 : un verworfen sur unterwegs rend la valeur d'avant, et l'ouverte reste dans vorschlag. Le mutant « ergebnis ignoré » sur unterwegs est ROUGE.
4) team_checkin_pruefung_entscheiden revérifie l'ordre à « uebernommen », contre les valeurs effectives, correction comprise.
   - Si l'ordre ne tient pas : 22023 « Reihenfolge stimmt nicht — die Korrektur bleibt offen », et rien n'est écrit.
   - Banc : unterwegs et vor_ort ouvertes ; la 1re est confirmée, la 2e est refusée ; elle reste offen, puis peut être verworfen.
   - Le mutant sans revérification est ROUGE.
5) Décision A 1g2b :
   - team_schulung_zuweisen et team_schulung_archivieren sont ouverts à team_dispo_konto OU à schulungen.write (aide team_schulung_buero), jamais à un Testkonto. Cet écart est validé par B.
   - Banc : Wera (Verwaltung hors disposition) affecte et archive ; le Testkonto Verwaltung et un MA reçoivent 42501.
   - Le mutant sans le OU est ROUGE, comme le mutant sans « pas Testkonto ».

Bancs : postfach 55/55, markierte 16/16, dringend 11/11, dm 15/15. Avec KS2_ROT=1 : 53/55, 16/16, 11/11 et 13/15 ROUGES.
Manifeste : ausstehend 270100 (+ team_schulung_buero), 270200, 270300 (+ koerper team_gruppen_meine, 260950 posée) et 270400 ; vergleich EXIT 0, aucune autre entrée touchée. ESLint 0.
GARDES : en cours sur 6c7bfa72ae, sur la même liste que pour 6c282838db (584 fichiers, EXIT 0 là-bas). B envoie un complément court dès l'EXIT.

droits-fuites : objets touchés = team_checkin_korrekturen, team_checkin_pruefungen (RESTRICT), team_schulungen, team_markierungen (neuves) ; team_gruppen_nachrichten (+dringend) ; team_anforderung (CHECK) ; team_anforderung_titel/_fluss/_details_rein, team_gruppen_meine, team_gruppe_lesen (recopiées + une clé) ; state:antraege (via trg_17) ; state:dispomsgs (lu seulement) ; 15 RPC neuves + 6 aides internes (+ team_schulung_buero) ; bancs-gardes = en cours (complément à suivre)

