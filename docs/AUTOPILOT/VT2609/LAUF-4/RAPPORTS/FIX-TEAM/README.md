# FIX-TEAM · Team Mitarbeiter sur données réelles (nuit du 08 au 09.11.2026)

Référence : `maquettes/kommunikation/p/team-app.html#ma` (coord/uebergabe). Monde réel local : `?dev=ma&mid=dorian-hellmann` (KV, comme la prod : `read_from.chat = kv`).
Captures : à gauche la maquette, à droite l'app (`*-maquette-app.png`) ; `app-*` = l'app seule.

| Commit | Correction | Banc (mutant rouge) |
|---|---|---|
| 47e0a5b779 | Fil Baustelle ouvert = le fil de la ligne (il s'ouvrait sur « bau:… », vide ; l'envoi partait dans un fil que personne ne lit) | team-schicht-oeffnen |
| 9a2e451a76 | P0 : envoyer un message, prouvé de bout en bout (Baustelle, Abteilung, Posteingang de la Dispo) | team-senden-p0 |
| d212faadca | Saisie ancrée au-dessus de la barre (360 → 844×390), bande Josan muette dans un fil | team-fil-verankert + sonde werkzeug/fil-verankert.cjs |
| 6284a6ae32, 31027bde93 | Feuille « Anträge & Belege » : en-tête collé, tuiles et lignes aux couleurs de leur type, titre encre | c2-blatt-maquette |
| 453a9344b3 | Lignes Abteilung vides tues ; FAB « Neue Nachricht » = feuille des destinataires | team-neu-nachricht |
| c566da7039 | Pilule « Mitteilungen » retirée ; ses lignes dans Für dich › Hinweise | team-mitteilungen-archiv (M27) |
| b2385f8db0 | Fil vide = état vide de la palette, qui dit où écrire | team-fil-leer |
| d420ad643b | Une émoticône par Abteilung — table partagée `src/lib/abteilungIkonen.js` (aussi pour la Dispo) | src/lib/__tests__/abteilung-ikonen |
| 9f24eda99a | Ordre de Wilfrid : chantier d'abord, conversations par dernier message, puis annuaire « Abteilungen » | team-liste-ordnung |
| e3a56e25db | « Gesendet » lit la même source que la bande (antraege de l'hôte) | team-gesendet-host |

Pas de monde vide dans la démo (5 MA, tous avec des données) : les états vides sont montrés par `app-412-fil-vide-einsatzleitung.png`,
« Alles erledigt » (Für dich) et `app-412-timon-peu-de-donnees.png`.

Ouvert, à trancher par A : la porte pixel Team compare à `palette/ecrans/team.png` (initiales, ordre de la maquette, pilule Mitteilungen) —
avec les ordres de Wilfrid, l'écart Team 390 (4,79 % avant ces ordres) dépassera 5 % par construction ; aucune borne n'a été montée.
