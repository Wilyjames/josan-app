# Preuve des moteurs, 25.12.2026

Chaque semaine est inventée. Le résultat attendu vient d’un calcul écrit à part, qui ne prend rien du moteur (`seite/abnahme/beweis-orakel.mjs`). Le résultat montré est lu sur l’écran de la page bâtie, au bureau (1440) et au téléphone (390).

Refaire : `PS_NUR=1440 PS_DIREKT=… PS_APP_DATEN=… node abnahme/beweis-motoren.mjs` (écran), `beweis-zufall.mjs 40000` (moteur seul), `beweis-tempo.mjs 3` (temps).

## Machbarkeit, Ziel, Empfehlung (JUMEAU-3)

40 sur 40 justes au bureau, 40 sur 40 au téléphone. Sans écran : 39 999 semaines au hasard sur 40 000 pareilles. La dernière porte une donnée qui se contredit : une personne a dit « non » pour hier, elle y était pourtant inscrite.

| Cas | Attendu : ouvertes, sauvables | Machbarkeit montre | Empfehlung montre | Ziel « toute la semaine » montre | 1440 | 390 |
|---|---|---|---|---|---|---|
| Nacht über Mitternacht, eine Person frei | 1 (450 min), 1 (450 min) | Nein. 1 Schicht ist noch nicht gesichert. | 1 Schritt, dann ist 1 Schicht mehr gesichert. | Dafür brauchst du 1 Schritt Danach ist das Ziel erreicht, sobald alle zusagen. | juste | juste |
| Nacht, danach zu wenig Ruhe für früh | 2 (900 min), 1 (450 min) | Nein. 2 Schichten sind noch nicht gesichert. | 1 Schritt, dann ist 1 Schicht mehr gesichert. | Dafür brauchst du 1 Schritt Danach fehlt noch 1 Person am Donnerstag. | juste | juste |
| Nacht, danach genau 11 Std. Ruhe | 2 (810 min), 2 (810 min) | Nein. 2 Schichten sind noch nicht gesichert. | 1 Schritt, dann sind 2 Schichten mehr gesichert. | Dafür brauchst du 1 Schritt Danach ist das Ziel erreicht, sobald alle zusagen. | juste | juste |
| 10 Std. 59 Min. Ruhe reichen nicht | 2 (810 min), 1 (450 min) | Nein. 2 Schichten sind noch nicht gesichert. | 1 Schritt, dann ist 1 Schicht mehr gesichert. | Dafür brauchst du 1 Schritt Danach fehlt noch 1 Person am Donnerstag. | juste | juste |
| Feiertag und Wochenende besetzt wie jeder Tag | 2 (900 min), 2 (900 min) | Nein. 2 Schichten sind noch nicht gesichert. | 1 Schritt, dann sind 2 Schichten mehr gesichert. | Dafür brauchst du 1 Schritt Danach ist das Ziel erreicht, sobald alle zusagen. | juste | juste |
| Den ganzen Tag abwesend | 2 (900 min), 1 (450 min) | Nein. 2 Schichten sind noch nicht gesichert. | 1 Schritt, dann ist 1 Schicht mehr gesichert. | Dafür brauchst du 1 Schritt Danach fehlt noch 1 Person morgen. | juste | juste |
| Halber Tag abwesend: gilt als ganzer Tag | 1 (360 min), 0 (0 min) | Nein. 1 Schicht ist noch nicht gesichert. | Mit eigenen Mitteln geht es nicht. Es fehlt eine Person. | Hier fehlt etwas Mit eigenen Leuten geht es nicht: Eine weitere Person für Sicherungsposten, frei und ausgeruht (Baustelle ID, morgen). | juste | juste |
| Nacht vor dem ersten Urlaubstag | 2 (900 min), 1 (450 min) | Nein. 2 Schichten sind noch nicht gesichert. | 1 Schritt, dann ist 1 Schicht mehr gesichert. | Dafür brauchst du 1 Schritt Danach fehlt noch 1 Person am Donnerstag. | juste | juste |
| Eingeteilt und dann krank, Ersatz da | 1 (450 min), 1 (450 min) | Nein. 1 Schicht ist noch nicht gesichert. | 1 Schritt, dann ist 1 Schicht mehr gesichert. | Dafür brauchst du 1 Schritt Danach ist das Ziel erreicht, sobald alle zusagen. | juste | juste |
| Zwei Baustellen am selben Tag, eine Person | 2 (990 min), 1 (540 min) | Nein. 2 Schichten sind noch nicht gesichert. | 1 Schritt, dann ist 1 Schicht mehr gesichert. | Dafür brauchst du 1 Schritt Danach fehlt noch 1 Person morgen. | juste | juste |
| Zwei Baustellen, die längere Schicht zählt mehr | 3 (1350 min), 2 (990 min) | Nein. 3 Schichten sind noch nicht gesichert. | 2 Schritte, dann sind 2 Schichten mehr gesichert. | Dafür brauchst du 2 Schritte Danach fehlt noch 1 Person morgen. | juste | juste |
| Vertrag endet am Mittwoch | 2 (900 min), 1 (450 min) | Nein. 2 Schichten sind noch nicht gesichert. | 1 Schritt, dann ist 1 Schicht mehr gesichert. | Dafür brauchst du 1 Schritt Danach fehlt noch 1 Person am Donnerstag. | juste | juste |
| Vertrag endet in der Nacht der Schicht | 1 (450 min), 0 (0 min) | Nein. 1 Schicht ist noch nicht gesichert. | Mit eigenen Mitteln geht es nicht. Es fehlt eine Person. | Hier fehlt etwas Mit eigenen Leuten geht es nicht: Eine weitere Person für Sicherungsposten, frei und ausgeruht (Baustelle ID, morgen). | juste | juste |
| Fahrzeug in der Werkstatt, ein anderes frei | 1 (450 min), 1 (450 min) | Nein. 1 Schicht ist noch nicht gesichert. | 1 Schritt, dann ist 1 Schicht mehr gesichert. | Dafür brauchst du 1 Schritt Danach ist das Ziel erreicht, sobald alle zusagen. | juste | juste |
| Fahrzeug in der Werkstatt, kein anderes | 1 (450 min), 0 (0 min) | Nein. 1 Schicht ist noch nicht gesichert. | Mit eigenen Mitteln geht es nicht. Es fehlt ein Fahrzeug. | Hier fehlt etwas Mit eigenen Leuten geht es nicht: Ein weiteres freies Fahrzeug (Baustelle ID, morgen). | juste | juste |
| Ein freies Auto für zwei Schichten zur selben Zeit | 2 (990 min), 1 (540 min) | Nein. 2 Schichten sind noch nicht gesichert. | 1 Schritt, dann ist 1 Schicht mehr gesichert. | Dafür brauchst du 1 Schritt Danach bleibt noch 1 Schicht offen, morgen. | juste | juste |
| Ein freies Auto für zwei Schichten nacheinander | 2 (900 min), 2 (900 min) | Nein. 2 Schichten sind noch nicht gesichert. | 2 Schritte, dann sind 2 Schichten mehr gesichert. | Dafür brauchst du 2 Schritte Danach ist das Ziel erreicht, sobald alle zusagen. | juste | juste |
| Niemand im Team darf fahren | 1 (450 min), 0 (0 min) | Nein. 1 Schicht ist noch nicht gesichert. | Mit eigenen Mitteln geht es nicht. Es fehlt jemand mit Führerschein. | Hier fehlt etwas Mit eigenen Leuten geht es nicht: Jemand im Team mit gültigem Führerschein (Baustelle ID, morgen). | juste | juste |
| Team aus zwei Funktionen, eine fehlt | 2 (2250 min), 1 (900 min) | Nein. 2 Schichten sind noch nicht gesichert. | 1 Schritt, dann ist 1 Schicht mehr gesichert. | Dafür brauchst du 1 Schritt Danach fehlt noch 1 Person am Donnerstag. | juste | juste |
| Wer beides kann, geht dorthin, wo er fehlt | 2 (900 min), 2 (900 min) | Nein. 2 Schichten sind noch nicht gesichert. | 2 Schritte, dann sind 2 Schichten mehr gesichert. | Dafür brauchst du 2 Schritte Danach ist das Ziel erreicht, sobald alle zusagen. | juste | juste |
| Leere Woche | 0 (0 min), 0 (0 min) | Fast. 14 Schichten brauchen noch etwas. | Es fehlt keine Person. Aber etwas anderes ist noch offen. | Schon erreicht  | juste | juste |
| Alles besetzt | 0 (0 min), 0 (0 min) | Fast. 14 Schichten brauchen noch etwas. | Es fehlt keine Person. Aber etwas anderes ist noch offen. | Schon erreicht  | juste | juste |
| 60 Std. je Woche: Die siebte Schicht geht nicht | 1 (450 min), 0 (0 min) | Nein. 1 Schicht ist noch nicht gesichert. | Mit eigenen Mitteln geht es nicht. Es fehlt eine Person. | Hier fehlt etwas Mit eigenen Leuten geht es nicht: Eine weitere Person für Sicherungsposten, frei und ausgeruht (Baustelle ID, am Sonntag). | juste | juste |
| Schicht läuft schon, Ersatz rettet den Rest | 1 (450 min), 1 (240 min) | Nein. 1 Schicht ist noch nicht gesichert. | 1 Schritt, dann ist 1 Schicht mehr gesichert. | Dafür brauchst du 1 Schritt Danach ist das Ziel erreicht, sobald alle zusagen. | juste | juste |
| Schicht ist vorbei | 1 (450 min), 1 (450 min) | Nein. 1 Schicht ist noch nicht gesichert. | 1 Schritt, dann ist 1 Schicht mehr gesichert. | Dafür brauchst du 1 Schritt Danach ist das Ziel erreicht, sobald alle zusagen. | juste | juste |
| Jahreswechsel: Woche 53 mit dem 1. Januar | 3 (1350 min), 3 (1350 min) | Nein. 3 Schichten sind noch nicht gesichert. | 2 Schritte, dann sind 3 Schichten mehr gesichert. | Dafür brauchst du 2 Schritte Danach ist das Ziel erreicht, sobald alle zusagen. | juste | juste |
| Woche 1 im neuen Jahr | 3 (1515 min), 3 (1515 min) | Nein. 3 Schichten sind noch nicht gesichert. | 1 Schritt, dann sind 3 Schichten mehr gesichert. | Dafür brauchst du 1 Schritt Danach ist das Ziel erreicht, sobald alle zusagen. | juste | juste |
| Zeitumstellung im März: Die Nacht hat eine Stunde weniger | 1 (390 min), 1 (390 min) | Nein. 1 Schicht ist noch nicht gesichert. | 1 Schritt, dann ist 1 Schicht mehr gesichert. | Dafür brauchst du 1 Schritt Danach ist das Ziel erreicht, sobald alle zusagen. | juste | juste |
| Schicht ohne Funktion und ohne Person | 1 (450 min), 1 (450 min) | Nein. 2 Schichten sind noch nicht gesichert. | 1 Schritt, dann ist 1 Schicht mehr gesichert. | Dafür brauchst du 1 Schritt Danach bleibt noch 1 Schicht offen, am Donnerstag. | juste | juste |
| Fünf Schichten, drei Personen, Tausch über die Tage | 5 (2970 min), 5 (2970 min) | Nein. 5 Schichten sind noch nicht gesichert. | 5 Schritte, dann sind 5 Schichten mehr gesichert. | Dafür brauchst du 5 Schritte Danach ist das Ziel erreicht, sobald alle zusagen. | juste | juste |
| Eine Person fehlt hier, nur das Auto fehlt dort | 2 (900 min), 2 (900 min) | Nein. 2 Schichten sind noch nicht gesichert. | 2 Schritte, dann sind 2 Schichten mehr gesichert. | Dafür brauchst du 2 Schritte Danach ist das Ziel erreicht, sobald alle zusagen. | juste | juste |
| TÜV läuft am Mittwoch ab, Schicht am Donnerstag | 1 (450 min), 0 (0 min) | Nein. 1 Schicht ist noch nicht gesichert. | Mit eigenen Mitteln geht es nicht. Es fehlt ein Fahrzeug. | Hier fehlt etwas Mit eigenen Leuten geht es nicht: Ein weiteres freies Fahrzeug (Baustelle ID, am Donnerstag). | juste | juste |
| Auto zu klein für das Team | 1 (1350 min), 1 (1350 min) | Nein. 1 Schicht ist noch nicht gesichert. | 1 Schritt, dann ist 1 Schicht mehr gesichert. | Dafür brauchst du 1 Schritt Danach ist das Ziel erreicht, sobald alle zusagen. | juste | juste |
| Auto zu klein, kein größeres | 1 (1350 min), 0 (0 min) | Nein. 1 Schicht ist noch nicht gesichert. | Mit eigenen Mitteln geht es nicht. Es fehlt ein Fahrzeug. | Hier fehlt etwas Mit eigenen Leuten geht es nicht: Ein weiteres freies Fahrzeug (Baustelle ID, morgen). | juste | juste |
| Das freie Auto gehört jemandem, der woanders ist | 1 (450 min), 0 (0 min) | Nein. 1 Schicht ist noch nicht gesichert. | Mit eigenen Mitteln geht es nicht. Es fehlt ein Fahrzeug. | Hier fehlt etwas Mit eigenen Leuten geht es nicht: Ein weiteres freies Fahrzeug (Baustelle ID, morgen). | juste | juste |
| Dieselbe Person zweimal am Tag, vier Stunden Pause | 1 (240 min), 0 (0 min) | Nein. 1 Schicht ist noch nicht gesichert. | Mit eigenen Mitteln geht es nicht. Es fehlt eine Person. | Hier fehlt etwas Mit eigenen Leuten geht es nicht: Eine weitere Person für Sicherungsposten, frei und ausgeruht (Baustelle IB, morgen). | juste | juste |
| 24 Stunden: ein Tag in drei Schichten, zwei Personen | 3 (1350 min), 2 (900 min) | Nein. 3 Schichten sind noch nicht gesichert. | 2 Schritte, dann sind 2 Schichten mehr gesichert. | Dafür brauchst du 2 Schritte Danach fehlt noch 1 Person morgen. | juste | juste |
| Sonntagnacht in den Montag der nächsten Woche | 1 (450 min), 1 (450 min) | Nein. 1 Schicht ist noch nicht gesichert. | 1 Schritt, dann ist 1 Schicht mehr gesichert. | Dafür brauchst du 1 Schritt Danach ist das Ziel erreicht, sobald alle zusagen. | juste | juste |
| Schicht genau 6 Std., 9 Std. und 10 Std.: die Pause | 3 (1410 min), 3 (1410 min) | Nein. 3 Schichten sind noch nicht gesichert. | 3 Schritte, dann sind 3 Schichten mehr gesichert. | Dafür brauchst du 3 Schritte Danach ist das Ziel erreicht, sobald alle zusagen. | juste | juste |
| Schicht 6 Std. 1 Min. und 9 Std. 1 Min.: die Pause springt | 2 (827 min), 2 (827 min) | Nein. 2 Schichten sind noch nicht gesichert. | 2 Schritte, dann sind 2 Schichten mehr gesichert. | Dafür brauchst du 2 Schritte Danach ist das Ziel erreicht, sobald alle zusagen. | juste | juste |

### Les fautes trouvées, toutes réparées

| Faute | Moteur | Avant | Après | Réparé dans |
|---|---|---|---|---|
| Il ne manque que la voiture | Empfehlung | « rien à proposer », alors que Ziel avait les deux pas | les deux pas | `rechner.js` |
| Il manque une voiture ou un permis | Empfehlung | « Es fehlt jemand von außen » | « Es fehlt ein Fahrzeug », « … jemand mit Führerschein » | `motoren-klar.js` |
| Une personne a sa voiture à l’atelier, une autre une voiture qui roule | Ziel | « Es fehlt ein Fahrzeug » | la personne à la bonne voiture | `optimum/kombination.js` |
| TÜV fini le jeudi | Empfehlung | la voiture était changée dès le lundi | seulement à partir du jeudi | `simkern/index.js` |
| Nuit avant le premier jour de congé | Empfehlung | la personne était remplacée | elle garde sa nuit (règle : le jour où la Schicht commence) | `optimum/zwillingModell.js` |
| Absent ce jour, libre la nuit d’avant | Empfehlung | jamais proposé | proposé | `simkern/ereignisse.js` |
| Absent mais encore inscrit | Ziel | sa voiture restait bloquée, son repos comptait | comme Empfehlung | `rechner.js` |

Règle de la maison à connaître : la page ne connaît pas de demi-journée d’absence. Une absence compte pour le jour entier.
