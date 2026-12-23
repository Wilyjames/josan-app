# Ce que chaque profil doit voir d'abord (C2-PROFILE13, 23.12.2026)

Pour C2-UEBERBLICK. C'est ma proposition : tirée des maisons, des pièces et des sortes de Fall de la page, pas d'un entretien avec les personnes. Source : `Fall:x` = sorte de Fall (`RE.f[].id` commence par x) ; `Maison › Pièce` = objets rouges et jaunes de cette pièce (`HAUS[…].r`). L'ordre dans une ligne est l'ordre d'affichage. Chaque point montre un nombre, la première ligne la plus urgente et le geste.

| Profil | Sa question | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|---|
| Einsatzleitung (el) | Steht die Woche? | Schichten in Gefahr : Fall:niemand, posten, abwesend, abgesagt, fahrzeug | Zusagen fehlen : Fall:zusage ; wochenplan › Bestätigung | Abwesenheit ohne Antwort : Fall:antrag | Ohne Feierabend : Fall:feierabend | Änderungen am Plan : Fall:planaenderung |
| Teamleiter (tl) | Läuft im Team alles weiter? | Überfällige Aufgaben : Fall:aufgabe | Abwesenheit ohne Antwort : Fall:antrag ; antraege › Annahme | Wer heute fehlt : mitarbeiter › Abwesend | Jetzt zu tun : teamleiter › Jetzt zu tun | Schichten in Gefahr, en renvoi : dran Einsatzleitung |
| Verwaltung (vw) | Sind alle Papiere gültig? | Nachweis fehlt vor dem Einsatz : Fall:pflicht | Nachweis abgelaufen : Fall:nachweis ; verwaltung › Klärung | Auffällige Dokumente : Fall:dokument ; verwaltung › Prüfbüro | Läuft bald ab : verwaltung › Fristenraum | Abwesenheit ohne Antwort : Fall:antrag |
| Projektmanager (pm) | Bleibt jedes Projekt im Vertrag? | Stunden ohne Auftrag : Fall:stunden | Nachtrag vorbereiten oder abrechnen : projekte › Nachtrag … | Rechnung fehlt : Fall:rechnung (dran : LN-Management) | Baustellen diese Woche in Gefahr : baustelle | Projekt aufsetzen : projekte › Projekt aufsetzen |
| LN-Management (ln) | Ist jede gearbeitete Stunde belegt? | Leistungsnachweise prüfen : Fall:ln-pruefen | Leistungsnachweis fehlt : Fall:ln-fehlt | Rückstand : berichte › Rückstand | Korrektur : berichte › Korrektur | Rechnung schreiben : Fall:rechnung |
| Unterkunft (uk) | Hat jeder ein Bett, und ist keines leer bezahlt? | Bett fehlt : Fall:unterkunft ; unterkunft › Bett zuweisen | Bedarf unklar, Adresse fehlt : unterkunft › Bedarf klären | Wohnt noch jemand da? : unterkunft › Aufenthalt bestätigen | Problem im Haus : unterkunft › Problem klären | Auszug : unterkunft › Auszug |
| Fahrgemeinschaft (fg) | Hat jeder eine Fahrt? | Ohne Fahrt morgen : fahrgemeinschaft › Ohne Fahrt | Auto fällt aus : Fall:fahrzeug, tuev | Vorschlag entscheiden : fahrgemeinschaft › Vorschlag entscheiden | Zusagen der Mitfahrer : fahrgemeinschaft › Zusagen holen | |
| Fuhrpark (fp) | Kann jedes Fahrzeug heute fahren? | Darf nicht fahren, wird aber gebraucht : Fall:tuev, fahrzeug | Schaden und Werkstatt : Fall:schaden ; fuhrpark › Panne und Werkstatt | Anfrage beantworten : fuhrpark › Anfrage beantworten | Fristen der nächsten 30 Tage : fuhrpark › Prüfen und verlängern | Übergabe heute : fuhrpark › Bereit zur Übergabe |
| Kraftstoff (kr) | Passt jeder Tankbeleg zur Fahrt? | Tankanfrage wartet : Fall:tankanfrage | Tankbeleg fehlt : Fall:tankbeleg | Tankbeleg prüfen : kraftstoff › Tankbeleg prüfen | Rückzahlung offen : kraftstoff › Rückzahlung offen | |
| Materialwirtschaft (ma) | Liegt alles am richtigen Ort? | Fehlt für eine Schicht, die bald beginnt : Fall:material | Übergabe offen : material › Übergabe offen | Nachbestellen : material › Nachbestellen | Rückgabe prüfen : material › Rückgabe prüfen | Defekt oder verloren : material › Defekt oder verloren |
| QM (qm) | Wird sicher und richtig gearbeitet? | Einweisung fehlt vor dem Einsatz : qm › Einweisungsraum | Nachweis fehlt vor dem Einsatz : Fall:pflicht (dran : Verwaltung) | Neue Meldung : qm › Annahme | Maßnahme überfällig : qm › Werkraum | Wirkung prüfen : qm › Prüfraum |
| Statistiker (st) | Stimmen die Zahlen, und was sagen sie? | Rechnung fehlt : Fall:rechnung | Kosten ohne Baustelle : statistiker › Sortierraum | Geplant gegen gearbeitet : `D2.kz.planIst` | Zahlen, die nicht zusammenpassen : statistiker › Klärung | |
| Lohnbuchhaltung (lo) | Welche Stunden kommen an? | Freigegeben, bis jetzt (seulement visible) | Noch offen | Was davor fehlt : Fall:feierabend, ln-fehlt, ln-pruefen | | |

## Deux règles
- Un cas où un autre est dran se montre en renvoi (« dran: Fuhrpark »), après les siens, jamais comme première alarme.
- Une lecture que le profil n'a pas se dit (« mindestens », ou « nicht gelesen »). Aujourd'hui `D2.kz` donne 45 Std. offen à cinq profils au lieu de 202,5 : voir `prets/C2-PROFILE13.md`.

## Ce que j'ai vu au banc à l'arrivée (données inventées, avant l'Überblick)
| Profil | Premier cas à l'écran | C'est à lui ? | Aide-t-il à travailler ? |
|---|---|---|---|
| material | Fahrzeug fehlt am 28.12. | oui | à revoir : un véhicule n'est pas du matériel |
| verwaltung | Abwesenheit: Antwort fehlt | geste « entscheiden » offert | oui |
| lnb | 5 Leistungsnachweise warten auf Prüfung | oui | oui |
| teamleiter | 2 Aufgaben sind überfällig | oui | oui |
| fahrgemeinschaft, fuhrpark | TÜV abgelaufen | page : dran Fuhrpark, puis Materialwirtschaft | en partie : le « dran » change d'une ouverture à l'autre, à vérifier |
| statistiker | 6 Rechnungen fehlen | non, dran LN-Management | en partie : renvoi, pas de travail à lui |
| qm | Handlampe ist nicht bereit | non, dran Materialwirtschaft | non : rien de QM en premier |
| unterkunft | 7 Sachen warten im Haus | oui | oui, depuis 5025afe9e17 |
| einsatzleiter, projektmanager, kraftstoff, lohn | pas relu un par un | | pas jugé |
