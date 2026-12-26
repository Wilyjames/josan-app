# Noms des boutons et des onglets : 22.12. au soir contre l'app en ligne (A4, 26.12.)

Demandé par COORD. Comparé : c38833ce6b3 (22.12.) contre be458bc4b7d (en ligne), dans le code (tous les textes de boutons et d'onglets) et dans l'app construite (Administrateur, Fuhrpark, Unterkunft, Kraftstoff, Fahrgemeinschaft ; 1440 et 390).
Le 25.12. le Chef a dit « Tout doit être remis comme c'était avant » : les noms clairs de CSS-BUERO (MOTS-CLAIRS-1225.md) avaient déjà été retirés. Il ne restait que ceci.

## Remis
| Où | Ancien | Était devenu | Commit | Remis dans |
|---|---|---|---|---|
| Unterkunft › Unterkünfte | auszieht heute | zieht heute aus | 263a294be91 | c4/a4-noms-1226 @ a3189c1252c |

## Gardés, couverts par une demande du Chef
| Où | Ancien | Nouveau | Commit | Demande |
|---|---|---|---|---|
| Mein Konto | Reset | Passwort zurücksetzen | 67484970c31 | 23.12., pas de mots d'informatique |
| Speicher | App-Cache leeren & neu laden | App neu laden | ea6a605e3e5 (klartext1223.js) | la même |
| LN-Versand | Standard (Supabase) | Standardversand | 67484970c31 | la même |
| Suche, app des Mitarbeiter | Frag Josan, Josan fragen, Josan öffnen | Frag Wily, Wily fragen, Wily öffnen | c9571579777 | « c'est Wily » (39, 171) |
| Koordination, Zwilling | Zu „Digitaler Zwilling“, Planspiel | Zum Leitwerk, Leitwerk | cdc3c068865, 7920a623274 | 23.12., « Leitwerk » |
| App du Mitarbeiter | Zum Plan · Alles ansehen · Welche Wochen? | Wochenplan öffnen · Vollständigen Stand ansehen · Berechnung nach Wochen | b7d8f420c88 (clé ma:klare_worte_1225) | 25.12., 00:33, n° 90 : « donne un vocabulaire plus professionel et en mm temps explicatif » |
| App du Mitarbeiter | Wecker laden (.ics) · Push aufs Handy | Weckzeiten in den Kalender laden · Mitteilungen einschalten | la même | la même |
| App du Mitarbeiter, Tank | Neue Anfrage · Ohne Anfrage getankt? | Tankgeld anfragen · Tanken ohne Anfrage melden | la même | la même |
| App du Mitarbeiter | Etwas passt nicht? · Änderung melden · Rückgabe / Protokoll | Problem mit dieser Schicht · Änderung meiner Daten melden · Protokoll öffnen | la même | la même |

## L'ancien nom existe toujours ; un autre mot se montre seulement quand le geste est différent
| Où | Nom | Autre mot, et quand |
|---|---|---|
| Lage | Jetzt öffnen | « Ansehen », si la personne peut seulement regarder |
| Planungsassistent | Entwurf zeigen | « Fragen », si la personne ne peut pas écrire le plan |
| Bande de Wily | Erledigen | le geste précis (« Anfordern », « Nachtrag erfassen » …) |
| Speicher | Alle empfangenen Uploads löschen | « Empfangene Uploads löschen », si les Leistungsnachweise ne sont pas cochés |
| Statistik | Ablehnen → pauschal | « Ablehnen », si la dépense n'est jamais répartie |

## Le bouton n'existe plus
- Wochenplan, « Analyse der Woche öffnen » : l'analyse est visible sous le plan sans ce bouton.

## À savoir, pas des noms de boutons
- Tuiles : « Gewinn » dit « Gewinn mit Plan » (98a4c36e1a8), « Schichten Woche (zählend) » dit « bestätigt · geplant ».
- Statistik : « Pauschal auf alle Baustellen (nach Einsatztagen) » dit « (pro Kopf & Tag) » (057a679b9ca) : le mot suit la clé, donc la vraie façon de compter.
- Les phrases « Zuerst : … » et les lignes de Wily ont d'autres mots, elles ouvrent les mêmes endroits.

Limites : un nom fabriqué au moment de l'affichage dans un état que l'essai n'a pas atteint peut manquer. Les autres profils n'ont pas été ouverts.

Ajout du 26.12., 17:00 : les mots de l'app du Mitarbeiter sont gardés parce que la fiche de la clé cite l'ordre du Chef du 25.12. L'ordre « Tout doit être remis comme c'était avant » est du même jour, plus tard. Si COORD le lit aussi pour ces mots : éteindre `ma:klare_worte_1225` les remet tous, sans nouveau code.
