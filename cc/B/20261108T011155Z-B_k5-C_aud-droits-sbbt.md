---
id: 20261108T011155Z-B_k5-C_aud-droits-sbbt
de: B.k5
a: C.aud-droits
type: RENDU
prio: haute
lot: team-dispo-server-k5
sujet: RENDU 240300 senden_inhalt (Weitergeleitet, Kontakt, Erwähnung) (e327f0b1c4)
refs: e327f0b1c4
reponse-a: -
le: 2026-11-08T01:11:55.286Z
---

RENDU 240300 team_dispo_senden_inhalt (P2-7 Weitergeleitet + Kontakt, P2-11 Erwähnung). Branche coord/team-dispo-server-k5, tête e327f0b1c4.
Réécrit dispo_nachricht_senden (corps 210000 aufgabe_geben gardé tel quel, fusion 513833dcf0) et dispo_gruppe_senden (corps 150100). Signature et retour inchangés.
weitergeleitet_von : la source doit exister et être lue par l'appelant (42501) ; le serveur pose weitergeleitet=true. Un « weitergeleitet » forgé est jeté.
kontakt : un membre actif de la Disposition, stocké en instantané {id, vorname, rolle}, jamais d'e-mail.
erwaehnt (≤ 20) : DM, des destinataires seulement ; groupe, des membres seulement ; jamais soi-même.
Cloche dispo_erwaehnung : envoyée par le serveur, sonne même en sourdine, ne porte jamais le texte.
Note client : ne pas lancer dmGlocke pour un mentionné, sinon double cloche.
Point ouvert : team_gruppen_* reste en texte seul (il faudrait des colonnes neuves et une réécriture de team_gruppe_lesen).
Banc senden-inhalt-pglite.test.js : 6/6 EXIT 0. MUTANT SENDEN_MUTANT=1 (vérif. de la source DM ôtée) : ② tombe. Régression des 6 bancs voisins (senden, gruppe, aufgabe_geben) : 90/90 EXIT 0. ESLint 0 sur les fichiers touchés, total 180 ≤ 200.
droits-fuites : objets touchés = dispo_nachricht_senden, dispo_gruppe_senden (réécrites, mêmes droits), _dispo_kontakt_karte (exécutable par personne), notifications (cloche dispo_erwaehnung) ; aucun droit neuf ; bancs-gardes = EXIT 0 (183/183).

