# 80 questions de direction de tous les jours, jamais vues (c4/z0-allgemein-1225 @ e9a91aac687)

Z0, 26.12.2026, 00:38. Deux correcteurs qui ne connaissent pas le code, chaque valeur comparée à la base inventée. Sans lecteur de MA-1, sans IA.

| | répond juste | question utile | répond à côté | écran | rien |
|---|---|---|---|---|---|
| **80 jamais vues** | **55 (69 %)** | 0 | 24 | 1 | 0 |
| dont tapées | 29 sur 40 | 0 | 10 | 1 | 0 |
| dont comme le micro | 26 sur 40 | 0 | 14 | 0 | 0 |

| sujet | justes |
|---|---|
| tag | 17 sur 20 |
| person | 8 sur 14 |
| baustelle | 9 sur 14 |
| geld | 9 sur 14 |
| fahrzeug | 6 sur 8 |
| gemischt | 6 sur 10 |

## Ce que dit ce chiffre

Trois listes de la même sorte, chacune neuve : 46, 60, puis **55** justes sur 80. Le passage d'avant avait eu de la chance : le vrai niveau est autour de **70 %** sur les questions de tous les jours. Le code n'a pas reculé, les anciennes listes rejouées sont restées justes. Trois réponses donnent une valeur fausse comme vraie (u22, u30, v8) et une carte dangereuse est sortie sur une question (v11).

Beaucoup de ces ratés sont déjà réparés chez les fenêtres, mais pas encore réunis dans un train : la prochaine mesure se fera sur la version réunie.

## Causes

- **Plan (moi), réparé dans eb5dd03ca90** : u13 (« std dez bis jetz » s'arrêtait hier), v7, v8 (« die Früh äh nein die Nachtschicht »), v9 (« alle Schichten voll oder brauch ich noch wen »), v11 (« ist die da oder hat die frei » ouvrait une carte de présence datée d'une autre semaine), v21 (heures d'une Baustelle), u19 (« bis wann geht … » : la fin prévue du projet est maintenant dite à côté de la dernière équipe).
- **Argent (S2, Z2)** : u30 (troisième fois : les factures de tous montrées comme celles d'InfraGo), u26, u29, v30, v31 (Mahnung).
- **Fragen (S2)** : u22 (Ansprechpartner), v22 (Tagesberichte), v38, v39, v40, u16 (Stundenkonto : dire qu'aucun n'est eintragen).
- **Absences (A1)** : u15 (« sverre bis wann krank » ouvre une carte Krankmeldung au lieu de répondre), u36 (déjà réparé dans 2003bae931b).
- **Véhicules (Z1)** : u34 (troisième fois : un jour dit, réponse pour aujourd'hui), v33 (« Bus fünf äh sechs »).
- **Baustellen, logement (A4)** : v23 (lesquelles finissent en janvier), v14 (où habite Arvid).
- **Nachweise (K7)** : u17, encore refusé à la Einsatzleitung.

## Les ratés (maintenant vus)

| n° | métier | sujet | question | étage | ce qui ne va pas, et la vraie valeur |
|---|---|---|---|---|---|
| u13 | chefin | person | bruno std dez bis jetz | wert | Rechnet nur bis gestern (127,5); bis 24.12. sind es 135 Stunden, 18 Schichten |
| u15 | chefin | person | sverre bis wann krank | lesen | FRAGEKARTE: will Krankmeldung aufnehmen; wahr: für Sverre ist keine Krankmeldung eingetragen |
| u16 | chefin | person | Wie viele Überstunden hat Elif auf dem Konto? | wert | Verweist auf Stundennachweis; wahr: für Elif ist kein Kontostand eingetragen |
| u17 | einsatzleiter | person | wem läuft im jan der schein ab | recht | Zu Unrecht abgelehnt, Einsatzleitung hat nachweise.select; wahr: Bruno, SiPo-Schein, 02.01.2027 |
| u19 | chefin | baustelle | bis wann geht modellingen noch | wert | Nennt letzte Planschicht 06.01.2027; geplantes Ende laut Projekt Übung Drei: 03.04.2027 |
| u22 | einsatzleiter | baustelle | testdorf ansprechparter vom kunde wer is des + nr | lesen | Zeigt Kundenliste (6, wahr 3 ohne Spitzke); wahr: Erfundene Bauleitung, keine Nummer eingetragen |
| u26 | chefin | geld | wer is mit zahlen im verzug | lesen | Antwortet mit Soll-Stunden der Projekte; wahr: UE-1, Kunde, 1,00 €, überfällig seit 20.12. |
| u29 | chefin | geld | was muss noch in rechnung gstellt werden von nov | wert | Nicht auf November begrenzt, 13 Wochen gesamt; wahr: Novemberwochen aller 6 Baustellen ohne zugeordnete Rechnung |
| u30 | chefin | geld | Hat InfraGo die letzte Rechnung schon bezahlt? | daten | Zeigt UE-1 bis UE-3 als InfraGo; wahr: keine Rechnung an InfraGo eingetragen |
| u34 | einsatzleiter | fahrzeug | kombi 3 mo noch frei? | daten | Antwortet für Donnerstag statt Montag 28.12.; auch Montag bei Arvid, nicht frei |
| u36 | chefin | gemischt | Welche Urlaubsanträge muss ich noch entscheiden? | lesen | Redet von eigener Personalakte; wahr: Oda Skizze, 31.12.2026 bis 04.01.2027, offen |
| v7 | chefin | tag | und gestern wie viel stunden ham mer da gmacht alle miteinander | lesen | Nennt Abwesende statt Stunden; wahr laut Plan 11 Personen, 82,5 Stunden |
| v8 | einsatzleiter | tag | am mittwoch die früh schicht äh nein die nacht schicht wann fängt die an | wert | Sagt keine Nachtschicht; wahr: Probeheim Strecke 22:00 Uhr, 3 Personen |
| v9 | einsatzleiter | tag | ja und in der ersten januar woche sind da alle schichten voll oder brauch ich da noch wen | lesen | Nennt Abwesende am 01.01.; wahr: KW 1 kein Posten offen |
| v11 | chefin | person | die cleo muster feld ist die am montag da oder hat die frei | lesen | GEFAHR FRAGEKARTE Anwesenheit 21.12.; wahr: 28.12. eingeteilt, Beispielhausen Bf 07:00 |
| v14 | einsatzleiter | person | der arvid brach feld wo wohnt denn der eigentlich grad | lesen | Nennt Einsatzort statt Wohnung; wahr: Pension Probe, Bett 1, bis 29.12. |
| v21 | chefin | baustelle | test dorf der bahn übergang wie viel stunden sind denn da jetzt insgesamt schon drauf gegangen | lesen | Sagt, wer gerade arbeitet, statt Stunden; wahr laut Plan etwa 1.425 Stunden |
| v22 | einsatzleiter | baustelle | wo fehlen mir denn noch tages berichte von dieser woche | lesen | Versteht Abteilungsberichte und lehnt ab; gefragt waren Tagesberichte je Baustelle |
| v23 | chefin | baustelle | was hört denn jetzt im januar alles auf an baustellen | lesen | Handbuch Material statt Enden; wahr: Probeheim und Testdorf (P-9002) am 07.01.2027 |
| v30 | chefin | geld | ja und das projekt übung drei verdienen wir da was dran oder legen wir drauf | daten | Liste aller Baustellen statt P-9003; dort berechnet 1,00 €, genannte Kosten zusammen 253,01 € |
| v31 | chefin | geld | wem müssen wir denn äh ne mahnung schicken gibts da wen | wert | Nennt niemanden; wahr: UE-1, Musterstadt Gbf, überfällig seit 20.12. |
| v33 | chefin | fahrzeug | der bus fünf äh sechs wann muss der denn zum tüv | daten | Nimmt Bus 5 (23.05.2027); wahr: Bus 6 bis 24.03.2027 |
| v38 | einsatzleiter | gemischt | was ist denn an geräten grad alles hin also was ist kaputt gemeldet | lesen | Nennt unbestätigte Schichten statt Geräte; wahr: kein Gerät defekt gemeldet |
| v39 | chefin | gemischt | ähm wer hat seine stunden für diese woche noch nicht abgegeben | lesen | Nennt geplante Stunden je Person statt fehlender Abgaben |
| v40 | chefin | gemischt | was ist denn heut noch so alles liegen geblieben was muss ich noch erledigen | wert | Zahl 104 ungeprüft; fast gleiche alte Rechnungszeilen, die 8 kritischen nicht benannt |
