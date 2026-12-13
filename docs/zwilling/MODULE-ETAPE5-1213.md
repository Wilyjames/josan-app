# Étape 5 — le Zwilling dans chaque module : la liste (module, fait, vérifié)

Engendrée depuis `src/modules/zwillingRegler/etape5/modulKarte.js` (clé `zwilling:modul_band_1213`).

« Fait » = ce que la bande montre AUJOURD'HUI sur cet écran : l'état et les faits de la file dont l'écran est celui-ci, « Warum? », le tri par effet, le fil (si Schicht/Baustelle), « Was wäre wenn? » (si simulateur). « Vérifié » = banc modul-band-1213 (logique, pour chaque vue) ; capture = rendu relu à 390/1440 px, clair/sombre.

| écran | domaine | module | ce que le Zwilling y fait (ch. 6) | fil | Was wäre wenn? | vérifié |
|---|---|---|---|---|---|---|
| plan | Planung | Einsatzsteuerung · Wochenplan | Wirkung jeder Änderung vor dem Speichern, Abdeckung der nächsten Wochen, Ersatz nach Wirkung gereiht. | schicht, baustelle | plan | banc + capture |
| unbest | Planung | Bestätigung | Bestätigungen mit Risiko zuerst; Schichten, die bis Montag nicht halten, werden vorher gemeldet. | schicht, baustelle | plan | banc |
| bestaetigungen | Planung | Bestätigung | Bestätigungen mit Risiko zuerst; Schichten, die bis Montag nicht halten, werden vorher gemeldet. | schicht, baustelle | plan | banc |
| durchfuehrung | Planung | Durchführung | Nur Widersprüche zwischen Plan und Ist; was übereinstimmt, wird gesammelt zur Feststellung vorgeschlagen. | schicht, baustelle | — | banc |
| abwesenheiten | Planung | Abwesenheit | Zu jedem Antrag: betroffene Schichten und Stunden, Abdeckung, Optionen. | schicht | plan | banc |
| urlaubverw | Planung | Abwesenheit | Zu jedem Antrag: betroffene Schichten und Stunden, Abdeckung, Optionen. | schicht | plan | banc |
| antr | Planung | Anträge | Tausch: Qualifikation, Einweisung und Wirkung vor der Entscheidung. Vorschuss: nur der Weg zum richtigen Profil, nie die Rechnung. | schicht | — | banc |
| wa | Planung | Zeitbefund | Plan, Check-in, LN und gemeldete Stunden abgeglichen; nur die Abweichungen erscheinen. | schicht, baustelle | — | banc |
| msgs | Planung | Dispoteam | Eine Nachricht wird eine Aufgabe an ihrem Objekt; offene Anfragen nach Wirkung gereiht. | schicht, baustelle | — | banc |
| koord | Abläufe & Koordination | Koordination | Aufgaben entstehen aus einer Abweichung und schließen sich zur Abnahme vor, wenn sie verschwunden ist. | schicht, baustelle | tagesberichte_team | banc |
| todos | Abläufe & Koordination | Aufgaben | Aufgaben entstehen aus einer Abweichung, hängen an ihrem Objekt und werden nach Wirkung gereiht. | schicht, baustelle | — | banc |
| todosall | Abläufe & Koordination | Aufgaben | Aufgaben entstehen aus einer Abweichung, hängen an ihrem Objekt und werden nach Wirkung gereiht. | schicht, baustelle | — | banc |
| berichte | Abläufe & Koordination | Berichte | Kritische Berichte mit ihrer Ursachenkette; der Tagesbericht ist mit dem vorbelegt, was wirklich getan wurde. | schicht, baustelle | — | banc |
| ln | LN & Projekte | Leistungsnachweise | LN aus Plan und Durchführung vorbereitet, vor dem Versand geprüft, Rücklauf vorhergesagt. | schicht, baustelle | — | banc |
| postfach | LN & Projekte | LN-Postfach | Erwartete LN, die noch nicht da sind, mit dem richtigen Zeitpunkt zum Nachfassen. | schicht, baustelle | — | banc |
| projekte | LN & Projekte | Projekte | LV-Hülle bis zum Ende der Baustelle vorhergesagt; Nachtrag rechtzeitig; Funktion außerhalb des LV schon beim Planen. | baustelle | — | banc |
| fuel | Geld | Kraftstoff | Tankbeleg mit der geplanten Fahrt und dem Fahrzeug abgeglichen; geprüfte Belege gesammelt zum Versand an Lexoffice. | baustelle | — | banc |
| lohn | Geld | Lohn | Nur der Fortschritt: was die Freigabe blockiert. Keine Rechnung, kein Lohnbetrag. **(avancement seul)** | — | — | banc |
| lohnauto | Geld | Lohn | Nur der Fortschritt: was die Freigabe blockiert. Keine Rechnung, kein Lohnbetrag. **(avancement seul)** | — | — | banc |
| lohnmonat | Geld | Lohn | Nur der Fortschritt: was den Monatsabschluss blockiert. Keine Rechnung, kein Lohnbetrag. **(avancement seul)** | — | — | banc + capture |
| loehne | Geld | Lohn | Nur der Fortschritt. Keine Rechnung, kein Lohnbetrag. **(avancement seul)** | — | — | banc |
| finanzen | Geld | Statistik | Wirtschaftlichkeit je Baustelle, gemessen und vorhergesagt. | baustelle | — | banc |
| rentab | Geld | Statistik | Wirtschaftlichkeit je Baustelle, gemessen und vorhergesagt. | baustelle | — | banc |
| statzuord | Geld | Statistik | Kosten-Zuordnung vorgeschlagen. | baustelle | — | banc |
| statkosten | Geld | Statistik | Kosten je Baustelle, gemessen und vorhergesagt. | baustelle | — | banc |
| kosten | Geld | Statistik | Kosten je Baustelle, gemessen und vorhergesagt. | baustelle | — | banc |
| defizit | Geld | Statistik | Defizite mit ihrer Ursache in der Kette. | baustelle | — | banc |
| quartal | Geld | Statistik | Das Quartal, gemessen und vorhergesagt. | — | — | banc |
| monat | Geld | Statistik | Der Monat, gemessen und vorhergesagt. | — | — | banc |
| bilanz | Geld | Bilanz | Was diese Woche verhindert wurde, in Stunden. | — | — | banc |
| fzliste | Ressourcen | Fuhrpark | Fahrzeug aus dem Plan vorgeschlagen; TÜV und Führerschein gegen künftige Schichten geprüft. | schicht, baustelle | — | banc |
| fzzuord | Ressourcen | Fuhrpark | Fahrzeug aus dem Plan vorgeschlagen; ein Schaden macht es unverfügbar und ordnet die Fahrten neu. | schicht, baustelle | — | banc |
| fzprotokoll | Ressourcen | Fuhrpark | Übergaben und Schäden mit ihrer Wirkung auf die Fahrten. | schicht, baustelle | — | banc |
| fzpostfach | Ressourcen | Fuhrpark | Eingänge des Fuhrparks an ihrem Fahrzeug. | schicht, baustelle | — | banc |
| fzfuehrerschein | Ressourcen | Fuhrpark | Führerscheine gegen die künftigen Schichten geprüft, bevor sie ablaufen. | schicht, baustelle | — | banc |
| fzadac | Ressourcen | Fuhrpark | Pannen mit ihrer Wirkung auf die Schichten. | schicht, baustelle | — | banc |
| fzwartung | Ressourcen | Fuhrpark | TÜV und Wartung gegen die künftigen Schichten geprüft. | schicht, baustelle | — | banc |
| fzereignis | Ressourcen | Fuhrpark | Ereignisse am Fahrzeug mit ihrer Wirkung auf die Fahrten. | schicht, baustelle | — | banc |
| fzfahrten | Ressourcen | Fuhrpark | Fahrten gegen den Plan abgeglichen. | schicht, baustelle | — | banc |
| fzversicherung | Ressourcen | Fuhrpark | Versicherungen vor ihrem Ablauf. | schicht, baustelle | — | banc |
| fzkosten | Ressourcen | Fuhrpark | Kosten je Fahrzeug, gemessen und vorhergesagt. | schicht, baustelle | — | banc |
| fahrgemeinschaft | Ressourcen | Fahrgemeinschaft | Gruppen bei jeder Planänderung neu gerechnet, bester Kompromiss der Kilometer. | schicht, baustelle | plan | banc |
| material | Ressourcen | Material | Bedarf aus Plan und Projektierung; Mindestbestand vorhergesagt; Rückgaben am Baustellenende. | baustelle | — | banc + capture |
| matverfolgung | Ressourcen | Material | Rückgaben am Baustellenende ausgelöst, überfällige Rückgaben zuerst. | baustelle | — | banc |
| unterkunft | Ressourcen | Unterkunft | Unterkunft oder Tankgeld verglichen; Buchungen folgen dem Plan; bezahltes leeres Bett gemeldet. | baustelle | plan | banc + capture |
| stamm | Verwaltung & Konformität | Stammdaten | Nachweise gegen den künftigen Plan; ein Eintritt startet die Aufnahme, ein Austritt listet die neu zu besetzenden Schichten. | — | — | banc |
| dokumente | Verwaltung & Konformität | Pflichten · Nachweise | Nachweise gegen den künftigen Plan geprüft, bevor sie ablaufen. | schicht | — | banc |
| schulungen | Verwaltung & Konformität | Schulungen | Fehlende Unterweisungen als rote Bedingung vor der Schicht. | schicht | — | banc |
| psakleidung | Verwaltung & Konformität | PSA | Fehlende Ausrüstung als Bedingung vor der Schicht. | — | — | banc |
| medizinisch | Verwaltung & Konformität | Vorsorge | Fällige Vorsorge vor der Schicht — ohne Gesundheitsangaben in der Bande. | — | — | banc |
| datencenter | Verwaltung & Konformität | Datencenter | Ein eingegangenes Dokument hängt sich an sein Objekt und schließt die passende Anfrage. | — | — | banc |
| auditmappe | Verwaltung & Konformität | Audit | Eine Nichtkonformität ist mit ihrer Ursache in der Kette verbunden. | baustelle | — | banc |
| abweichungen | Verwaltung & Konformität | Abweichungen | Die Wirksamkeit einer Maßnahme wird gemessen: ist die Abweichung wiedergekommen? | baustelle | — | banc |
| qmcockpit | Verwaltung & Konformität | QM | Kontrollen dorthin, wo das Risiko am höchsten ist. | baustelle | — | banc |
| ueberwachung | Verwaltung & Konformität | Überwachung | Kontrollen dorthin, wo das Risiko am höchsten ist. | baustelle | — | banc |
| dokumentation | Verwaltung & Konformität | Dokumentation | Nachweise und Leitfäden an ihrem Objekt. | — | — | banc |
| notation | Verwaltung & Konformität | Notation | Objektive Punkte aus den erfassten Fakten vorgeschlagen. | — | — | banc |
| verlauf | Verwaltung & Konformität | Verlauf | Das Gedächtnis des Zwillings: nachspielen, belegen, rückgängig machen. | — | — | banc |
| speicher | Verwaltung & Konformität | Papierkorb | Das Gedächtnis des Zwillings: nachspielen, belegen, rückgängig machen. | — | — | banc |
| diagnose | Kommunikation & Smart | Diagnose | Die Gesundheit des Zwillings: Frische der Messungen, Fehler, Vorhersage gegen Ist. | — | — | banc |
| cockpit | Leitung | Cockpit | Die Kette der Stunde und ihre Ausnahmen. | schicht, baustelle | tagesberichte_team | banc |
| gfcockpit | Leitung | Cockpit | Die Kette der Stunde und ihre Ausnahmen. | schicht, baustelle | tagesberichte_team | banc |
| ziele | Leitung | Ziele | Jedes Ziel mit seinem Ist, gemessen, nie erfasst. | — | — | banc |
| lage | Zwilling | Lage | vue du Zwilling elle-même — pas de seconde bande | — | — | banc |
| entscheidungen | Zwilling | Kompass | vue du Zwilling elle-même — pas de seconde bande | — | — | banc |
| assistent | Zwilling | Josan | vue du Zwilling elle-même — pas de seconde bande | — | — | banc |
| konto | Zwilling | Mein Konto | vue du Zwilling elle-même — pas de seconde bande | — | — | banc |
| showroom | Zwilling | Showroom | vue du Zwilling elle-même — pas de seconde bande | — | — | banc |
| mein_zwilling | Zwilling | Mein Zwilling | vue du Zwilling elle-même — pas de seconde bande | — | — | banc |
| tagesbericht | Zwilling | Mein Tagesbericht | vue du Zwilling elle-même — pas de seconde bande | — | — | banc |
| tagesberichte_team | Zwilling | Digitaler Zwilling | vue du Zwilling elle-même — pas de seconde bande | — | — | banc |
| tagesbericht_stand | Zwilling | Tagesbericht · Stand | vue du Zwilling elle-même — pas de seconde bande | — | — | banc |

## Ce que la bande ne fait pas encore (reste de l'étape 5)

- Aperçu d'impact AVANT d'enregistrer : fait pour trois formulaires (étape 5b, voir `IMPAKT-ETAPE5B-1213.md`) ; les autres sont listés là.
- Heures en jeu : la file ne porte pas encore `stunden` sur ses faits (étape 3, boucle Soll/Ist) ; la bande les additionne dès qu'elles existent, et ne les estime jamais. L'aperçu d'impact lit les heures du PLAN (Uhrzeit de la Schicht).
- Raccordements 3, 6 et 7 : branchés en 5b sur l'aperçu et le tiroir du Josan-Knopf (voir `IMPAKT-ETAPE5B-1213.md`) ; leurs restes y sont listés.
- Le terrain (Mitarbeiter-App) n'a pas de bande : elle est montée dans la coque de la Dispo seulement.
