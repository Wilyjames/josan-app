# Film : geste de l'app × animation × source (JUMEAU-2, 25.12.2026)

Règle du Chef : l'animation montre un événement réel. Chaque mouvement porte `quelle: { art, id, zeit }` et un état : **gemeldet** (écrit dans l'app), **geplant** (dans le plan), **nicht gemeldet** (aurait dû commencer, personne n'a rien signalé : la personne n'est pas dessinée au travail, la Baustelle le dit), **fehlt** (donnée absente, ou ce profil n'a pas le droit de la lire).

App `07569b90076d3a10cf28ca3414011514ce118813` (c4/jumeau2-suite-1224), page `4d7bf9578f0a3679b03dfe62f1b4d540cbc34475` (c4/jumeau2-film-pisten-1225). Le dessin est à JUMEAU-1.

| Geste ou fait | Ce qui bouge | Source | État |
|---|---|---|---|
| « Unterwegs » au téléphone | la personne part, à l'heure du geste ; le trajet est calculé | Vor-Ort-Meldung | geplant, « Abfahrt gemeldet, Weg laut Plan » |
| « Vor Ort », Check-in | la personne arrive et travaille | Vor-Ort-Meldung, Check-in, Anwesenheit | gemeldet |
| « Anwesend » mis par le bureau ou le Sakra | la personne travaille, l'heure est celle du plan et c'est écrit | Anwesenheit | gemeldet |
| « Feierabend » | la personne repart ; sans ce geste : « Feierabend nicht gemeldet » | Vor-Ort-Meldung, Anwesenheit | trajet geplant |
| Ist-Zeit validée, pauses | travail et pause aux heures vraies | Ist-Zeit | gemeldet |
| Schicht à venir | travail prévu | Schicht | geplant |
| Schicht commencée ou passée, rien de signalé | rien ne bouge ; la Baustelle : « noch nicht gemeldet » | Schicht | nicht gemeldet |
| Fahrgemeinschaft, Fahrt | la voiture et ceux qui sont dedans ; les passagers arrivent avec la voiture | Fahrgemeinschaft, Fahrt | geplant (jamais de GPS) |
| Véhicule | roule avec la personne qui conduit, sinon reste à sa place | Fahrzeugzuordnung, Fahrzeug | geplant ; Werkstatt : gemeldet |
| Unterkunft gebucht | le lit est « gebucht für … » | Buchung | gemeldet |
| Matériel sur place, réservé | posé à la Baustelle ; réservation commencée sans remise : « Ausgabe nicht gemeldet » | Material, Reservierung | gemeldet, geplant, nicht gemeldet |
| Leistungsnachweis | de la Baustelle au LN-Management, puis accepté ou refusé | Leistungsnachweis | gemeldet |
| Nachricht personne ↔ bureau | une lettre part ; jamais son texte | Nachricht | gemeldet |
| Aufgabe | change d'état dans la maison qui l'a | Aufgabe | gemeldet |
| Ordre du Zwilling | attend, court, fait | Auftrag des Zwillings | gemeldet |
| Antrag, Urlaub, Tausch | de la personne aux Anträge ; contenu fermé | Verlauf | gemeldet |
| Ausgabe, Rückgabe, clé de l'Unterkunft | vers le Material ou l'Unterkunft | Verlauf | gemeldet |
| Tankbeleg | vers le Kraftstoff ; sans montant | Verlauf | gemeldet |
| Schaden, Panne, Verlust, Problem | vers le Fuhrpark, le Material ou l'Unterkunft | Verlauf | gemeldet |
| Lit donné, prolongé, libéré | vers l'Unterkunft | Verlauf | gemeldet |
| **Tout autre geste écrit au journal** (plan, Zusage, Vertrag, fiches, droits, fichiers …) | un papier de la personne qui l'a fait vers la maison concernée | Verlauf | gemeldet |
| Schutzkleidung remise, signée, annulée | Material ↔ personne | PSA-Ausgabe | gemeldet |
| Message dans la Gruppe der Disposition, message à toute l'équipe | vers la Kommunikation ; jamais son texte | Dispo-Gruppe, Nachricht an alle | gemeldet |
| Lohn | un papier vers le Lohn, « der Inhalt bleibt geschlossen » | Verlauf | gemeldet |

## Ce qui n'a pas de mouvement, et pourquoi

| Fait | Pourquoi |
|---|---|
| Où est une personne sur la route | l'app n'a pas de GPS : « laut Plan » |
| Dort-elle, est-elle chez elle | l'app ne le sait pas : « nicht eingeteilt », rien d'autre |
| Quand un message à une personne a été lu | l'app garde « lu », pas l'heure : le texte le dit |
| Depuis quand un matériel est sur place | non gardé : pâle, avec cette phrase |
| Tagesbericht enregistré, Bautagebuch | la porte de lecture de la ville ne donne que le jour, pas l'heure |
| Réglages du Zwilling, rôles changés par une porte du serveur sans ligne au journal | pas d'heure lisible par la ville |

## Preuve

`seite/pruefen-film.mjs` : une semaine écrite à la main, 23 choses comparées à chaque arête et à 30 instants. Il compte les données et les mouvements dans les deux sens (chaque Meldung, Ist-Zeit et ligne du journal a son mouvement ; chaque mouvement a sa source) ; un mouvement dont on retire la source rend l'essai rouge. Un profil qui n'a pas le droit de lire les Meldungen ne voit jamais « nicht gemeldet ».

Sur la base d'essai, avec l'app construite : 326 mouvements, 0 sans source, 29 ms. La base d'essai n'a pas de journal : j'y ai mis 12 lignes inventées, une par sorte. Schutzkleidung et messages à l'équipe ne sont prouvés que par l'essai écrit. Rien n'a encore été lu en production.
