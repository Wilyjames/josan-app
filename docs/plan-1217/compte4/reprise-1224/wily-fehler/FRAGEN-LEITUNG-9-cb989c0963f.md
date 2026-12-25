# 80 questions de direction de tous les jours, jamais vues (c4/z0-allgemein-1225 @ cb989c0963f)

Z0, 25.12.2026, 23:29. Deux correcteurs qui ne connaissent pas le code, chaque valeur comparée à la base inventée. Sans lecteur de MA-1, sans IA.

| | répond juste | question utile | répond à côté | écran | rien |
|---|---|---|---|---|---|
| **80 jamais vues** | **46 (58 %)** | 0 | 30 | 0 | 4 |
| dont tapées | 25 sur 40 | 0 | 13 | 0 | 2 |
| dont comme le micro | 21 sur 40 | 0 | 17 | 0 | 2 |

| sujet | justes |
|---|---|
| tag | 11 sur 20 |
| person | 9 sur 14 |
| baustelle | 8 sur 14 |
| geld | 8 sur 14 |
| fahrzeug | 6 sur 8 |
| gemischt | 4 sur 10 |

## Ce que dit ce chiffre

Cette liste ne demande que des choses courantes : qui travaille, qui manque, qui est libre, ce qui est ouvert, ce qui n'est pas payé. Elle ne se compare pas aux quatre passages d'avant, qui demandaient des choses de plus en plus rares. **C'est la mesure à suivre** ; le but reste 95 sur 100.

## Causes

- **Plan (moi), réparé dans 8de1c29f8ce, à remesurer sur une liste neuve** : q2 et q4 (un absent compté comme présent ou libre), q9, r1, r6, r8, r10, r40.
- **Valeur fausse dite comme vraie, à réparer d'abord** : r29 (les factures des clients données comme nos dettes) et q31 (trois factures d'autres clients données pour InfraGo).
- **Argent (S2, Z2)** : q26, r27, r28, r29, r30, q31. « Qui n'a pas payé », « avons-nous écrit à », « le salaire est-il versé ».
- **Absences (A1, S2)** : q6 redemande le jour malgré « nächste Woche » ; r7 et r11 appellent « Urlaub » un arrêt maladie ; q16, q36.
- **Logement (A4, S2)** : q13. **Baustellen (A4)** : r21 lesquelles finissent bientôt, q21 fin prévue du chantier au lieu de la dernière équipe, r19 responsable, r20 Vorkommnisse.
- **Véhicules (Z1)** : q34 répond pour aujourd'hui au lieu de lundi ; r33 une question ouvre une carte d'ordre.
- **QM (K7)** : q24 montre le défaut d'un autre chantier.
- **Heures** : q15 s'arrête hier alors que l'équipe du jour est finie ; q37 et r37, r39, q40 : saisies, nouvelles du jour, Aushang, tâches.

## Droits à trancher

- r16 : la Geschäftsführung se voit refuser « combien de jours de maladie ».
- r24 : la Einsatzleitung se voit refuser les documents de son propre chantier.

## Les ratés (maintenant vus)

| n° | métier | sujet | question | étage | ce qui ne va pas, et la vraie valeur |
|---|---|---|---|---|---|
| q2 | einsatzleiter | tag | wer is am mo noch frei | wert | Nico Versuch als frei genannt, hat aber Urlaub bis 28.12.; wirklich frei sind 12 |
| q4 | chefin | tag | wieviel leute ham wir heut draussen ghabt | wert | Sagt 11 Personen; Dario Beispiel ist krank (genehmigt), also höchstens 10, ohne Alba 9 |
| q6 | chefin | tag | wer hat nächste wo urlaub | daten | Fragt nach dem Tag trotz « nächste Woche »; wahr: Nico Versuch, Montag 28.12. |
| q9 | einsatzleiter | tag | di wieviel mann brauch ich insgesammt | lesen | Nicht verstanden; wahr: Dienstag 29.12. sind 13 Leute eingeplant |
| q13 | chefin | person | wo wohnt sverre grad | lesen | Antwortet mit Schichtstand; wahr: Sverre hat keine Unterkunft, Anschrift Beispielweg 7, Rodgau |
| q15 | chefin | person | linus stunden dez bis jetz | wert | 127,5 Std. nur bis gestern; mit beendeter Schicht vom 24.12. sind es 135 |
| q16 | chefin | person | Bis wann ist Alba noch krankgeschrieben? | wert | Sagt nicht abwesend gemeldet; wahr: Krankmeldung 24.12. bis 26.12.2026, noch nicht entschieden |
| q21 | chefin | baustelle | Bis wann geht die Baustelle in Musterstadt noch? | wert | Nennt nur letzte Schicht im Plan 08.01.2027; geplantes Projektende ist 22.02.2027 |
| q24 | einsatzleiter | baustelle | offne mängel tunnel | daten | Zeigt Mangel von Probeheim Strecke; wahr: Übungstal Tunnel hat keinen offenen Mangel |
| q26 | chefin | geld | wer is mit zahlen im rückstand | lesen | Antwortet mit Soll-Stunden; wahr: UE-1, 1,00 €, überfällig seit 20.12.2026 |
| q31 | chefin | geld | Hat InfraGo die letzte Rechnung schon bezahlt? | wert | Zeigt 3 Rechnungen als InfraGo; wahr: für InfraGo gibt es keine Rechnung |
| q34 | einsatzleiter | fahrzeug | welches auto is mo no frei | daten | Antwortet für Donnerstag 24.12. statt Montag 28.12.; frei ist dort Kleinwagen 8 |
| q36 | chefin | gemischt | welche urlaubsanträge muss ich no genehmigen | wert | Nennt 3 gemischte Anträge; einziger offener Urlaubsantrag: Oda Skizze, 31.12. bis 04.01.2027 |
| q37 | einsatzleiter | gemischt | Haben alle ihre Stunden von gestern eingetragen? | lesen | Listet Planschichten; wahr: offen bei Alba, Cleo, Elif, kein Eintrag bei Dario und Gesa |
| q40 | chefin | gemischt | Was muss ich morgen als Erstes erledigen? | wert | Lange Liste Betriebsfälle ohne Personennamen; wahr: für die Geschäftsführung ist keine Aufgabe eingetragen |
| r1 | einsatzleiter | tag | sag mal wer steht denn morgen früh alles auf der liste und äh wo müssen die hin | lesen | Sagt nur, ob alles bereit ist; wahr: 8 Eingeteilte, Musterstadt 3, Beispielhausen 3, Testdorf 2 |
| r6 | einsatzleiter | tag | ich bräucht am mittwoch noch zwei leute äh wer hätt denn da zeit | lesen | Nennt die 13 Eingeteilten statt der 11 Freien (Kira Vorlage, Lasse Attrappe, Quinn Schablone …) |
| r7 | chefin | tag | wer hat denn zwischen den jahren alles frei genommen also bis neujahr mein ich | wert | Dario Beispiel ist krank, nicht Urlaub; wahr: Nico bis 28.12., Oda ab 31.12. beantragt |
| r8 | einsatzleiter | tag | am samstag nacht nee am sonntag nacht hab ich da genug leut oder fehlt noch wer | lesen | „Ja, 20 frei“ zählt Freie; wahr: Sonntag ist keine Nachtschicht geplant |
| r10 | chefin | tag | wie viele stunden haben wir denn die woche alle zusammen gmacht bis heut | daten | Nur Donnerstag 82,5; Woche bis heute laut Plan 48 Schichten, 360 Stunden |
| r11 | chefin | person | äh die alba test mann wann hat denn die das nächste mal urlaub | wert | 24. bis 26.12. ist eine Krankmeldung; wahr: kein Urlaub eingetragen |
| r16 | chefin | person | wie oft war denn der sverre morgen tal dieses jahr krank wie viel tag sind das zusammen | recht | Geschäftsführung zu Unrecht abgelehnt; wahr: keine Krankmeldung von Sverre eingetragen |
| r19 | chefin | baustelle | wer ist denn in test dorf am bahnübergang der verantwortliche von uns | wert | Nennt Ansprechpartner „Erfundene Bauleitung“; von uns verantwortlich im Plan: Joris Fernbach |
| r20 | einsatzleiter | baustelle | äh was war denn heut in beispiel hausen los gabs da was besonderes | lesen | Stand statt Vorkommnisse; Dario Beispiel arbeitet nicht, ist krank; kein Vorkommnis dort eingetragen |
| r21 | chefin | baustelle | welche baustellen sind denn jetz bald fertig ich sag mal bis ende januar | lesen | Nennt Leistungsnachweise; wahr: Probeheim Strecke und Testdorf BÜ enden 07.01.2027 |
| r24 | einsatzleiter | baustelle | in modell ingen welche papiere fehlen mir denn da noch für die baustelle | recht | Zu Unrecht abgelehnt; Unterlagen der eigenen Baustelle gehören zur Einsatzleitung |
| r27 | chefin | geld | die f s g nein die infra go was haben wir der im november berechnet | lesen | Nicht verstanden, Vorschläge treffen nicht; wahr: keine Rechnung an InfraGo im November |
| r28 | chefin | geld | wem müssen wir denn mal a mahnung schicken weil der einfach ned zahlt | lesen | Nicht verstanden; wahr: UE-1, 1,00 €, überfällig seit 20.12.2026 |
| r29 | chefin | geld | was müssen wir denn selber noch zahlen ich mein die rechnungen die bei uns liegen | lesen | Nennt Ausgangsrechnungen der Kunden als eigene Schulden; Eingangsrechnungen sind nicht eingetragen |
| r30 | chefin | geld | ähm sind die löhne für november eigentlich alle raus oder hängt da noch einer | lesen | Nennt nur die Lohnsumme, nicht ob ausgezahlt; keine Auszahlung oder Freigabe eingetragen |
| r33 | chefin | fahrzeug | der kombi drei ist der jetz wieder ganz oder steht der immer noch in der werkstatt | karte | FRAGEKARTE: Auftragskarte statt Antwort; Wert darin stimmt, Kombi 3 ist verfügbar |
| r37 | chefin | gemischt | gibts was neues was ich wissen muss also heut krankmeldungen oder anfragen oder sowas | wert | Krankmeldung Alba stimmt; verschweigt 2 Kraftstoffanfragen und 3 ungelesene Nachrichten von heute |
| r39 | chefin | gemischt | wer hat denn meine letzte nachricht äh die an alle wer hat die noch ned gelesen | wert | Nennt ungelesene Nachrichten ans Büro; wahr: Aushang an alle nur von Enno Sandmark gelesen |
| r40 | chefin | gemischt | wie viele leute haben wir denn eigentlich grad angestellt so alles in allem | lesen | Antwortet mit Wetter; wahr: 24 Mitarbeiter |
