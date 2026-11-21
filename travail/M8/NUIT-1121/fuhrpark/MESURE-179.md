# MESURE du n°179 — un Mitarbeiter déclare un Schaden, mois ouvert / clos / illisible (relève 5)

Monde PGlite, toutes les migrations, RLS par compte, client réel, compte Mitarbeiter, carte read_from de PROD (cartes/read_from-prod-1121T0003Z.json : lohn:sperre_failclosed = an, fuhrpark:schaden_jedes_fahrzeug = an, abschluss.laufender_monat_zu = an). Base de la mesure : 6532d6f7ec (n°178), clé du n°179 absente. Banc de mesure NON commis (il lisait la carte du bus).

| état de state:monatsabschluss · jour déclaré | la porte fuhrparkRepository.schadenMelden | Ereignisse au serveur |
|---|---|---|
| abschluss absent · heute | rendu id | 1 |
| abschluss absent · vor 40 Tagen | rendu id | 1 |
| abschluss {} · heute | rendu id | 1 |
| abschluss {} · vor 40 Tagen | rendu id | 1 |
| Monat zu · heute (offener Monat) | rendu id | 1 |
| Monat zu · vor 40 Tagen | LÈVE « Monat 2026-10 ist geschlossen — Schaden melden nicht mehr moeglich. Erst den Monatsabschluss oeffnen. » | 0 |
| laufender Monat zu · heute | LÈVE « Monat 2026-11 ist geschlossen — Schaden melden nicht mehr moeglich. Erst den Monatsabschluss oeffnen. » | 0 |

Le Mitarbeiter LIT state:monatsabschluss (sGet rend la valeur du serveur). Mode : {"demo": false, "team": true, "sperre": true, "jedes": true}.

Lecture : la porte SERVEUR (fuhrpark_schaden_melden) ne regarde jamais le Monatsabschluss ; c'est la porte du CLIENT (monatsWache, repository.js) qui refuse — avec une consigne (« Erst den Monatsabschluss oeffnen ») qu'un Mitarbeiter ne peut pas suivre, et rien n'arrive au Fuhrpark. Avec le mois courant clos, même l'accident du jour est refusé.
