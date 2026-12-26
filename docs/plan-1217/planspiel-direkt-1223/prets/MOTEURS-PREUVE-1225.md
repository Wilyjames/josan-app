# Preuve des moteurs, 25.12.2026

Chaque semaine est inventée. Le résultat attendu vient d’un calcul écrit à part, qui ne prend rien du moteur (`seite/abnahme/beweis-orakel.mjs`). Le résultat montré est lu sur l’écran de la page bâtie, au bureau (1440) et au téléphone (390).

Refaire : `PS_NUR=1440 PS_DIREKT=… PS_APP_DATEN=… node abnahme/beweis-motoren.mjs` (écran), `beweis-zufall.mjs 40000` (moteur seul), `beweis-tempo.mjs 3` (temps).

Absicherung, Mehrkosten, Autopilot et Erfahrung : SMART-3, dans `docs/plan-1217/compte4/reprise-1224/MOTEURS-PREUVE-1225.md`.

## Machbarkeit, Ziel, Empfehlung (JUMEAU-3)

41 sur 41 justes au bureau, 41 sur 41 au téléphone. Sans écran : 59 996 semaines au hasard sur 60 000 pareilles. Les quatre autres portent une donnée qui se contredit : une personne a dit « non » pour hier, elle y était pourtant inscrite.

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
| Leere Woche | 0 (0 min), 0 (0 min) | Diese Woche steht keine Schicht im Plan. | Es gibt nichts zu planen. Diese Woche steht keine Schicht im Plan. | Schon erreicht  | juste | juste |
| Alles besetzt | 0 (0 min), 0 (0 min) | Ja. Alle 2 Schichten sind gesichert. | Der von heute. Jede Schicht ist besetzt. | Schon erreicht  | juste | juste |
| 60 Std. je Woche: Die siebte Schicht geht nicht | 1 (450 min), 0 (0 min) | Nein. 1 Schicht ist noch nicht gesichert. | Mit eigenen Mitteln geht es nicht. Es fehlt eine Person. | Hier fehlt etwas Mit eigenen Leuten geht es nicht: Eine weitere Person für Sicherungsposten, frei und ausgeruht (Baustelle ID, am Sonntag). | juste | juste |
| Schicht läuft schon, Ersatz rettet den Rest | 1 (450 min), 1 (240 min) | Nein. 1 Schicht ist noch nicht gesichert. | 1 Schritt, dann ist 1 Schicht mehr gesichert. | Dafür brauchst du 1 Schritt Danach ist das Ziel erreicht, sobald alle zusagen. | juste | juste |
| Schicht ist vorbei | 1 (450 min), 1 (450 min) | Nein. 1 Schicht ist noch nicht gesichert. | 1 Schritt, dann ist 1 Schicht mehr gesichert. | Dafür brauchst du 1 Schritt Danach ist das Ziel erreicht, sobald alle zusagen. | juste | juste |
| Offen war nur, was schon vorbei ist | 0 (0 min), 0 (0 min) | Ja. Alle 2 Schichten sind gesichert. | Der von heute. Jede Schicht ist besetzt. | Schon erreicht  | juste | juste |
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
| Dieselbe Person zweimal am Tag, vier Stunden Pause | 1 (240 min), 1 (240 min) | Nein. 1 Schicht ist noch nicht gesichert. | 1 Schritt, dann ist 1 Schicht mehr gesichert. | Dafür brauchst du 1 Schritt Danach ist das Ziel erreicht, sobald alle zusagen. | juste | juste |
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

| Seules des heures déjà passées étaient ouvertes | Empfehlung, Mehrkosten | « Mit eigenen Mitteln geht es nicht » | « Der von heute. Jede Schicht ist besetzt. » (vu par SMART-3) | `motoren-klar.js`, `motoren-vorn.js`, `motoren-wissen.js` |
| Trois petits services le même jour | Ziel, Empfehlung | la personne dépassait 10 Std. sur la journée | jamais plus de 10 Std. par jour | `optimum/kombination.js` |

Règle de la maison à connaître : la page ne connaît pas de demi-journée d’absence. Une absence compte pour le jour entier.

## Fristen (JUMEAU-3)

31 sur 31 justes au bureau, 31 sur 31 au téléphone. Les nombres disent combien de choses tombent dans l’heure, aujourd’hui, en 7, 30 et 90 jours.

| Cas | Attendu : en premier, nombres | Fristen montre, nombres | 1440 | 390 |
|---|---|---|---|---|
| Nichts offen | Nichts, 0/0/0/0/0, déjà passées 0 | Nichts. In den nächsten 90 Tagen endet keine Frist.  0/0/0/0/0 | juste | juste |
| Schein endet heute | Heute: Prüfungsschein Sicherungsposten läuft ab, 0/1/0/0/0, déjà passées 0 | Heute: Prüfungsschein Sicherungsposten läuft ab.  0/1/0/0/0 | juste | juste |
| Schein endet morgen | Morgen: Prüfungsschein Sicherungsposten läuft ab, 0/0/1/0/0, déjà passées 0 | Morgen: Prüfungsschein Sicherungsposten läuft ab.  0/0/1/0/0 | juste | juste |
| Schein endet am 7. Tag | Di 29.12.: Prüfungsschein Sicherungsposten läuft ab, 0/0/1/0/0, déjà passées 0 | Di 29.12.: Prüfungsschein Sicherungsposten läuft ab.  0/0/1/0/0 | juste | juste |
| Schein endet am 8. Tag | Mi 30.12.: Prüfungsschein Sicherungsposten läuft ab, 0/0/0/1/0, déjà passées 0 | Mi 30.12.: Prüfungsschein Sicherungsposten läuft ab.  0/0/0/1/0 | juste | juste |
| Schein endet am 30. Tag | Do 21.01.: Prüfungsschein Sicherungsposten läuft ab, 0/0/0/1/0, déjà passées 0 | Do 21.01.: Prüfungsschein Sicherungsposten läuft ab.  0/0/0/1/0 | juste | juste |
| Schein endet am 31. Tag | Fr 22.01.: Prüfungsschein Sicherungsposten läuft ab, 0/0/0/0/1, déjà passées 0 | Fr 22.01.: Prüfungsschein Sicherungsposten läuft ab.  0/0/0/0/1 | juste | juste |
| Schein endet am 90. Tag | Mo 22.03.: Prüfungsschein Sicherungsposten läuft ab, 0/0/0/0/1, déjà passées 0 | Mo 22.03.: Prüfungsschein Sicherungsposten läuft ab.  0/0/0/0/1 | juste | juste |
| Schein endet am 91. Tag: noch nicht zeigen | Nichts, 0/0/0/0/0, déjà passées 0 | Nichts. In den nächsten 90 Tagen endet keine Frist.  0/0/0/0/0 | juste | juste |
| Schein war gestern zu Ende: vorbei | Nichts, 0/0/0/0/0, déjà passées 1 | Nichts. In den nächsten 90 Tagen endet keine Frist. Dazu ist 1 Frist schon vorbei. 0/0/0/0/0 | juste | juste |
| Schein lange abgelaufen, Schicht heute | Prüfungsschein Sicherungsposten ist abgelaufen, gebraucht heute, 0/1/0/0/0, déjà passées 0 | Prüfungsschein Sicherungsposten ist abgelaufen, gebraucht heute.  0/1/0/0/0 | juste | juste |
| Schein lange abgelaufen, Schicht in 3 Tagen | Prüfungsschein Sicherungsposten ist abgelaufen, gebraucht am Fr 25.12., 0/0/1/0/0, déjà passées 0 | Prüfungsschein Sicherungsposten ist abgelaufen, gebraucht am Fr 25.12..  0/0/1/0/0 | juste | juste |
| Abgelaufen und heute ablaufend: zwei Sachen | Prüfungsschein Sicherungsposten ist abgelaufen, gebraucht heute, 0/2/0/0/0, déjà passées 0 | Prüfungsschein Sicherungsposten ist abgelaufen, gebraucht heute. Bis heute Abend sind es 2 Sachen. 0/2/0/0/0 | juste | juste |
| Drei Scheine am 6. Tag, einer morgen: morgen zuerst | Morgen: Prüfungsschein Sicherungsposten läuft ab, 0/0/2/0/0, déjà passées 0 | Morgen: Prüfungsschein Sicherungsposten läuft ab.  0/0/2/0/0 | juste | juste |
| Zwei Scheine einer Person am selben Tag | Do 24.12.: 2 Prüfungsscheine laufen ab, 0/0/1/0/0, déjà passées 0 | Do 24.12.: 2 Prüfungsscheine laufen ab.  0/0/1/0/0 | juste | juste |
| TÜV am 5. Tag | So 27.12.: TÜV läuft ab, QQ-V1, 0/0/1/0/0, déjà passées 0 | So 27.12.: TÜV läuft ab, QQ-V1.  0/0/1/0/0 | juste | juste |
| TÜV über den Jahreswechsel | Sa 02.01.: Prüfungsschein Sicherungsposten läuft ab, 0/0/2/0/0, déjà passées 0 | Sa 02.01.: Prüfungsschein Sicherungsposten läuft ab.  0/0/2/0/0 | juste | juste |
| Der 29. Februar gibt es 2027 nicht | Mo 01.03.: Prüfungsschein Sicherungsposten läuft ab, 0/0/1/1/0, déjà passées 0 | Mo 01.03.: Prüfungsschein Sicherungsposten läuft ab.  0/0/1/1/0 | juste | juste |
| Zeitumstellung: 30 Tage bleiben 30 Tage | Fr 09.04.: Prüfungsschein Sicherungsposten läuft ab, 0/0/0/1/1, déjà passées 0 | Fr 09.04.: Prüfungsschein Sicherungsposten läuft ab.  0/0/0/1/1 | juste | juste |
| Kurz vor Mitternacht zählt noch der alte Tag | Heute: Prüfungsschein Sicherungsposten läuft ab, 0/1/1/0/0, déjà passées 0 | Heute: Prüfungsschein Sicherungsposten läuft ab.  0/1/1/0/0 | juste | juste |
| Kurz nach Mitternacht zählt der neue Tag | Heute: Prüfungsschein Sicherungsposten läuft ab, 0/1/0/0/0, déjà passées 1 | Heute: Prüfungsschein Sicherungsposten läuft ab. Dazu ist 1 Frist schon vorbei. 0/1/0/0/0 | juste | juste |
| Lücke läuft schon: Nur der Rest zählt | Baustelle ID jetzt: niemand eingeteilt, 1/0/0/0/0, déjà passées 0 | Baustelle ID: Sicherungsposten fehlt.  1/0/0/0/0 | juste | juste |
| Zwei laufen schon: die mit mehr Stunden zuerst | Baustelle IB jetzt: niemand eingeteilt, 2/0/0/0/0, déjà passées 0 | Baustelle IB: Sicherungsposten fehlt. Bis heute Abend sind es 2 Sachen. 2/0/0/0/0 | juste | juste |
| Lücke in 50 Minuten | Baustelle ID um 08:50: niemand eingeteilt, 1/0/0/0/0, déjà passées 0 | Baustelle ID um 08:50: Sicherungsposten fehlt.  1/0/0/0/0 | juste | juste |
| Lücke in genau 60 Minuten | Baustelle ID um 09:00: niemand eingeteilt, 1/0/0/0/0, déjà passées 0 | Baustelle ID um 09:00: Sicherungsposten fehlt.  1/0/0/0/0 | juste | juste |
| Lücke in 61 Minuten: heute | Baustelle ID heute 09:01: niemand eingeteilt, 0/1/0/0/0, déjà passées 0 | Baustelle ID heute 09:01: Sicherungsposten fehlt.  0/1/0/0/0 | juste | juste |
| Nachtlücke heute 22 Uhr | Baustelle ID heute 22:00: niemand eingeteilt, 0/1/0/0/0, déjà passées 0 | Baustelle ID heute 22:00: Sicherungsposten fehlt.  0/1/0/0/0 | juste | juste |
| Lücke morgen vor Schein heute | Heute: Prüfungsschein Sicherungsposten läuft ab, 0/1/1/0/0, déjà passées 0 | Heute: Prüfungsschein Sicherungsposten läuft ab.  0/1/1/0/0 | juste | juste |
| Zwei Lücken, die frühere zuerst, nicht die größere | Baustelle ID morgen 06:00: niemand eingeteilt, 0/0/2/0/0, déjà passées 0 | Baustelle ID morgen 06:00: Sicherungsposten fehlt.  0/0/2/0/0 | juste | juste |
| Lücke und Schein am selben Tag: die Schicht zuerst | Baustelle ID Do 24.12. 10:00: niemand eingeteilt, 0/0/2/0/0, déjà passées 0 | Baustelle ID Do 24.12. 10:00: Sicherungsposten fehlt.  0/0/2/0/0 | juste | juste |
| Alles auf einmal | Heute: Prüfungsschein Sicherungsposten läuft ab, 0/1/1/1/1, déjà passées 1 | Heute: Prüfungsschein Sicherungsposten läuft ab. Dazu ist 1 Frist schon vorbei. 0/1/1/1/1 | juste | juste |

| Faute trouvée, réparée | Avant | Après | Réparé dans |
|---|---|---|---|
| Un Schein échu depuis des années, dont une Schicht a besoin aujourd’hui | « heute: Prüfungsschein läuft ab », « darf ab morgen nicht mehr » | « ist abgelaufen, gebraucht heute », « schon jetzt nicht mehr » | `b10-voraus.js` |
| Assurance finie ou permis manquant | affiché seulement au jour du TÜV, parfois un an plus tard | affiché aujourd’hui | `domaenen/fuhrpark.js` |
| Trois Scheine le 6e jour, un demain | les trois étaient annoncés en premier | demain vient en premier | `motoren-klar.js` |
| Schicht déjà en cours sans équipe complète | toutes ses heures comptaient perdues | seulement le reste | `b10-voraus.js` |
| Fristen déjà passées | rien n’en disait le nombre dans la réponse | « Dazu sind 70 Fristen schon vorbei. » | `motoren-klar.js` |

## Wirkung (JUMEAU-3)

24 sur 24 justes au bureau, 24 sur 24 au téléphone. Sans écran : 30 000 événements au hasard sur 30 000 pareils (absence, TÜV, panne).

| Cas | Attendu : Schichten perdues, minutes, gare où la chaîne casse | Minutes montrées par gare | 1440 | 390 |
|---|---|---|---|---|
| Eine Person fällt einen Tag aus | 1, 450 min, 3 | 0/0/450/0/0/0/0 | juste | juste |
| Eine Person fällt bis Sonntag aus | 3, 1350 min, 3 | 0/0/1350/0/0/0/0 | juste | juste |
| Nacht über Mitternacht gehört zum Tag, an dem sie beginnt | 1, 450 min, 3 | 0/0/450/0/0/0/0 | juste | juste |
| Krank nur am Freitag: Die Nacht davor läuft | 0, 0 min, aucune | 0/0/0/0/0/0/0 | juste | juste |
| Team aus zwei: Einer fehlt, beide Plätze verloren | 1, 900 min, 3 | 0/0/900/0/0/0/0 | juste | juste |
| Die Schicht läuft schon: Sie wird fertig | 1, 450 min, 3 | 0/0/450/0/0/0/0 | juste | juste |
| Die Schicht ist vorbei | 1, 450 min, 3 | 0/0/450/0/0/0/0 | juste | juste |
| Feiertag und Wochenende zählen wie jeder Tag | 3, 1650 min, 3 | 0/0/1650/0/0/0/0 | juste | juste |
| Zwei Baustellen am selben Tag | 2, 480 min, 3 | 0/0/480/0/0/0/0 | juste | juste |
| Wer schon abwesend war, kostet nichts Neues | 1, 450 min, 3 | 0/0/450/0/0/0/0 | juste | juste |
| Vertrag endet mittwochs, krank bis Freitag | 1, 360 min, 3 | 0/0/360/0/0/0/0 | juste | juste |
| Der Fahrer fällt aus | 1, 900 min, 3 | 0/0/900/0/0/0/0 | juste | juste |
| TÜV endet, das Team hat nur dieses Auto | 1, 450 min, 4 | 0/0/0/450/0/0/0 | juste | juste |
| TÜV endet um Mitternacht, mitten in der Nachtschicht | 1, 450 min, 4 | 0/0/0/450/0/0/0 | juste | juste |
| TÜV endet heute, die Schicht rollt schon | 1, 450 min, 4 | 0/0/0/450/0/0/0 | juste | juste |
| Panne nur am Mittwoch | 1, 450 min, 4 | 0/0/0/450/0/0/0 | juste | juste |
| Panne am letzten freien Auto | 1, 450 min, 4 | 0/0/0/450/0/0/0 | juste | juste |
| Panne, aber ein zweites Auto ist frei | 0, 0 min, aucune | 0/0/0/0/0/0/0 | juste | juste |
| Das zweite Auto steht schon in der Werkstatt | 1, 450 min, 4 | 0/0/0/450/0/0/0 | juste | juste |
| Zwei Schichten zur selben Zeit, ein Auto bleibt | 1, 360 min, 4 | 0/0/0/360/0/0/0 | juste | juste |
| Eine Schicht ohne Auto stört die Panne nicht | 0, 0 min, aucune | 0/0/0/0/0/0/0 | juste | juste |
| Die Person ist gar nicht eingeteilt | 0, 0 min, aucune | 0/0/0/0/0/0/0 | juste | juste |
| Jahreswechsel: krank von Silvester bis Neujahr | 1, 450 min, 3 | 0/0/450/0/0/0/0 | juste | juste |
| Zeitumstellung: Die Nacht hat eine Stunde weniger | 1, 390 min, 3 | 0/0/390/0/0/0/0 | juste | juste |

| Faute trouvée, réparée | Avant | Après | Réparé dans |
|---|---|---|---|
| TÜV fini ou panne pendant que la Schicht roule | la Schicht en cours perdait ses heures | elle finit, comme pour une personne malade | `simkern/index.js` |
| Une autre personne tombe malade pendant qu’une Schicht roule | la Schicht en cours « regagnait » des heures | elle reste comme elle est | `simkern/index.js` |
| Deux Schichten à la même heure, une seule voiture libre | la voiture allait parfois à la Schicht sans équipe, les deux comptaient perdues | elle va à celle qui peut partir | `simkern/lage.js` |
| Panne d’une voiture trop petite pour l’équipe | la Schicht comptait perdue, alors qu’une grande voiture la portait | rien n’est perdu | `simkern/lage.js` |
| Absent du lundi au vendredi | sa voiture n’était libre qu’après sa dernière Schicht | libre dès le premier jour | `simkern/ereignisse.js` |

## Temps, du clic à la première réponse (ms)

Grande semaine d’exemple : 133 Schichten, 106 personnes. Téléphone : processeur freiné quatre fois. Le calcul long tourne hors du fil de l’écran ; là, le frein ne vaut pas.

| Moteur | Bureau avant | Bureau après | déjà ouvert | Téléphone avant | Téléphone après | déjà ouvert |
|---|---|---|---|---|---|---|
| Ziel | 84 | 66 | 65 | 154 | 322 | 155 |
| Machbarkeit | 656 | 195 | 55 | 472 | 226 | 150 |
| Wirkung | 223 | 129 | 83 | 297 | 301 | 208 |
| Empfehlung | 276 | 143 | 57 | 251 | 338 | 190 |
| Absicherung | 2262 | 480 | 86 | 2046 | 677 | 140 |
| Fristen | 104 | 95 | 44 | 179 | 201 | 120 |
| Mehrkosten | 288 | 88 | 38 | 269 | 370 | 164 |
| Erfahrung | 101 | 122 | 43 | 287 | 294 | 193 |
| Autopilot | 143 | 114 | 73 | 274 | 344 | 187 |

But : 200 ms au bureau, 500 ms au téléphone. Seule Absicherung dépasse encore, si on clique juste après l’ouverture. Elle est à SMART-3. Machbarkeit est juste au but : de 170 à 235 ms selon la mesure.

**Absicherung, 26.12. (SMART-3), pas en ligne : page 6593fd79071, app e3ad14890d8.** Clic juste après l’ouverture, jusqu’au résultat complet, en ms :

| Mesure | Bureau avant | Bureau après | Téléphone avant | Téléphone après |
|---|---|---|---|---|
| Grande semaine d’exemple, 3 tours (médianes) | 418 / 377 / 453 | 86 / 80 / 82 | 569 / 713 / 483 | 344 / 252 / 323 |
| App montée, monde du banc, 3 ouvertures | 1 559 / 1 287 / 1 120 | 78 / 84 / 125 | 437 / 289 / 461 | 202 / 376 / 265 |
| App montée, semaine cinq fois plus grande, lundi 6 h | 26 260 / 30 100 / 30 225 | 1 789 / 2 162 / 1 861 | environ 28 000 | voir dessous |

Comment : un deuxième calculateur pour les pannes, la semaine envoyée aux calculateurs dès son arrivée, les lits et trajets lus une seule fois. Pendant le calcul, la page montre ce qui est déjà trouvé, nommé « Zwischenstand ». Même résultat qu’avant : 51 semaines au hasard, 0 écart. Les autres moteurs restent dans la dispersion des mesures ; « Wirkung » a dépassé 500 ms une fois au téléphone (645), avant le dernier réglage.

**Ouvert :** au téléphone freiné, avec la semaine cinq fois plus grande, l’app livre parfois la deuxième partie des données 25 à 40 s après l’ouverture. Jusque-là la page dit « Wird gelesen », même si le calcul est prêt. Pareil sans mes changements. Pas vu avec un monde de taille normale. Pas essayé sur un vrai téléphone.

**Correction du 26.12.** Sur la page réunie, Machbarkeit met de 349 à 452 ms à 1440 selon la mesure, pas 200. La page de LOTS-VILLE sans mes changements met autant (346 à 427). Autres mesures du 26.12. au bureau : Empfehlung 398, Mehrkosten 345, Absicherung 623. Au téléphone, seule Absicherung (783) dépasse 500. Cause de l'écart pas trouvée : **ouvert**.

Ce qui a changé : le moteur calcule quatre fois plus vite, réponse pareille à l’octet près sur toutes les questions de la grande semaine (avant les réparations de calcul ci-dessus). La réponse qu’attend la vue ouverte est calculée avant les autres. Une vue qui attend sa première réponse la montre tout de suite ; avant, elle pouvait attendre 0,4 seconde de plus.

**Machbarkeit, réparé le 26.12.** Le temps partait dans le démarrage du calculateur, qui attendait les données. Il démarre maintenant avant. À 1440, trois mesures : avant 366, 404, 379 ms ; après 172, 181, 192 ms. À 390, pas de gain mesuré : 316 à 404 avant, 318 à 419 après. Page ea07e6600ea, pas encore posée.

**Machbarkeit au téléphone, réparé le 26.12.** Au banc, le processeur de la page est freiné quatre fois, pas celui du calculateur : la réponse était déjà là et tout le temps partait dans le dessin. Un vrai téléphone freine aussi le calculateur ; cela reste à mesurer sur un appareil. Une règle CSS écrite dans 95dcb308db4 faisait refaire le style de toute la page à chaque changement. Trois mesures par moteur à 390, même machine, avant puis après, page 6b4dc30c27b, pas encore posée :

| Moteur | Premier appui, ms | Encore une fois, ms |
|---|---|---|
| Ziel | 363 → 294 | 260 → 208 |
| Machbarkeit | 337 → 276 | 245 → 144 |
| Wirkung | 412 → 332 | 393 → 198 |
| Empfehlung | 386 → 314 | 324 → 186 |
| Absicherung | 733 → 545 | 198 → 155 |
| Fristen | 231 → 178 | 174 → 150 |
| Mehrkosten | 357 → 274 | 317 → 216 |
| Erfahrung | 326 → 273 | 269 → 179 |
| Autopilot | 317 → 261 | 327 → 216 |

Absicherung est réglée par SMART-3 : avec sa page 6593fd79071 réunie à la mienne (bd63ac8395e), elle met 208 à 241 ms à 390 et 129 à 180 à 1440 au premier appui. Au téléphone, les neuf moteurs sont alors sous 500 ms.
