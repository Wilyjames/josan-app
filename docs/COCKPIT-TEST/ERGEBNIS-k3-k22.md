# ERGEBNIS K3-COCKPIT-22 · Kapitel 22 „Qualitätsmanagement und Sicherheit“

Auftrag #20 6524717732 (Schirm-Test nach der Josan-Cockpit-Beschreibung). Quelle:
`docs/COCKPIT-TEST/beschreibung.txt` @ `d199b2bca`, Seite 22/32. Basis `ad11ace5f` (r363);
r363.1b war beim Test nicht als live gemeldet.

- **Bank:** `src/lib/audit/__tests__/k22-cockpit-qm-und-sicherheit.test.js`, ein `it` je Punkt.
- **Schirm:** Staging `josan-app-staging…workers.dev`, Playwright (Chromium), 390 px und 1440 px,
  Testkonten `p-rolle-qm`, `p-rolle-teamleiter`, `p-rolle-mitarbeiter`. Testeinträge tragen
  „TEST-COCKPIT“. Auf Staging wurde nichts gelöscht oder überschrieben. Die Fotos liegen nicht im
  Repo (generierte Artefakte) und zeigen nur Testdaten.

## Katalog

| Punkt | Rolle | Bildschirm | Handlung | Erwartet | Bank | Schirm | Ergebnis |
|---|---|---|---|---|---|---|---|
| K22.01 | QM | QM-Übersicht `/qmcockpit` | öffnen | drei Phasen: Vor / Auf / Nach der Baustelle | grün | 3 Phasen-Karten mit Zahl und Satz (390/1440) | **GRÜN** |
| K22.02 | QM | QM-Übersicht | öffnen | sechs Arbeitsbereiche mit den Namen der Beschreibung | grün | die sechs Bereiche, darunter „Datenqualität“ mit „nicht gemessen“ | **GRÜN** |
| K22.03 | QM | Abweichungen `/abweichungen` | „Abweichung erfassen“ | Herkunft aus einer geschlossenen Liste betrieblicher Quellen | grün | Herkunftsliste (Baustellenkontrolle, Ereignis, Reklamation, Arbeitszeit, Notation, Audit, MA-Meldung) | **GRÜN** |
| K22.04 | QM | Abweichungen | erfassen, bewerten | Ort, Titel, Beschreibung, Ursprung, Bewertung auf der Karte | grün | Karte zeigt Bezug, Titel, Beschreibung, Herkunft, Schwere, Wesentlich | **GRÜN** |
| K22.05 | QM | Abweichungen | Sofortmaßnahme; Maßnahme ohne Verantwortlich | Sofortmaßnahme steht; ohne Person/Frist kein Senden | grün | „Festhalten“ gesperrt mit „Maßnahme, Verantwortlicher oder Frist fehlt.“ | **GRÜN** |
| K22.06 | QM | Abweichungen | Ursachen: 4, dann 5 „Warum“ | 4 → „Ursachenanalyse unvollständig“, 5 → vollständig | grün | genau so | **GRÜN** |
| K22.07 | QM, Teamleitung | Abweichungen | Melden → Bewerten → Maßnahme → Korrektur → Wirksamkeit → Abschluss | sechs Stände | grün | `TEST-COCKPIT K22 Warnweste fehlte 1421`: Erfasst → Bewertet → Maßnahmen festgelegt → Korrektur gemeldet → Wirksamkeit bestätigt → Geschlossen | **GRÜN** |
| K22.08 | QM | Abweichungen | nach „Erledigt melden“ schließen | kein Abschluss ohne Wirksamkeit | grün | Schließen erst mit bestätigter Wirksamkeit (Titel des Knopfs) | **GRÜN** |
| K22.09 | QM | Abweichungen | Wirksamkeit vor der Korrektur | Wirksamkeitsprüfung erst nach der Rückmeldung; NEIN hält offen | grün | „Wirksamkeit prüfen“ erscheint erst nach „Erledigt melden“ | **GRÜN** |
| K22.10 | Einsatzleitung | Abweichungen | erfassen, Sofortmaßnahme, Maßnahme, „Erledigt melden“; dann Bewerten/Ursachen/Wirksamkeit/Schließen | operativ ja, Bewertung/Prüfung/Abschluss nein | grün | `TEST-COCKPIT K22 EL-Ablauf 1437` bis „Korrektur gemeldet“; Bewerten, Ursachen, Wirksamkeit gesperrt („… Nichtkonformitäten bewerten & Maßnahmen (QM-Register)“), Schließen gesperrt („… Nichtkonformität abschließen“) | **GRÜN** |
| K22.11 | QM, Teamleitung | Abweichungen | „Dossier schließen“ | Abschluss nach Rollenmatrix | grün | QM: gesperrt „Dein Profil darf in diesem Bereich nicht schreiben: Nichtkonformität abschließen“; Teamleitung: schließt | **GRÜN** |
| K22.12 | QM | Akte KW44/0 → „Kontrolle vorbereiten“ | Vorlagenstand ansehen | Freigabe gilt Vorlage + Version | grün | „Intern gültig 2.0 · QM-Freigabe offen“, Geste „✓ Vorlage freigeben · Version 2.0“ (nicht geklickt: würde den Staging-Stand für alle ändern) | **GRÜN** |
| K22.13 | QM | Kontrolle vorbereiten | — | keine pauschale Freigabe je Baustelle | grün | die Freigabe steht im Block „Vorlagenstand“ der Vorlage, nicht an der Baustelle; der Entwurf geht ohne sie nicht offiziell hinaus | **GRÜN** |
| K22.14 | QM | Akte KW44/0, Abschnitt Audit-Probe | „Audit-Probe“; „Nachweis-Paket vorbereiten“ ansehen | Probe mit Quellen, Paket vorbereitbar | grün | vor dem Klick „Noch nicht geprüft — die Audit-Probe liest nichts von selbst“; danach sechs Prüfpunkte mit Quelle; Paket-Knopf frei (nicht ausgelöst) | **GRÜN** |
| K22.15 | QM | Akte, Audit-Probe | Audit-Probe | Deckung und Lücken sichtbar | grün | „Gedeckt: 0 · offen: 4 · nicht bewertet: 2“, Mängelliste mit 6 Einträgen | **GRÜN** |
| K22.16 | QM | Akte, Audit-Probe | Audit-Probe | nur der untersuchte Ausschnitt (Ziel, Zeitraum) | grün | Zeilen nennen „für diesen Zeitraum“; „Keine Baustellenkontrolle in diesem Zeitraum: kein Mangel bedeutet hier nicht, dass keiner besteht.“ | **GRÜN** |
| K22.17 | Mitarbeiter (VT2609-Testkonto) | MA-Plan, Woche mit Schicht | „🦺 PSA & Kleidung“, „🛡 Sicherheit“ aufklappen | PSA- und Sicherheitshinweise je Funktion | grün | 100 SI: 8 PSA-Punkte (u. a. Schutzhelm, Funkgerät) mit „PSA vollständig — hiermit bestätigt“; Sicherheitsliste der Funktion | **GRÜN** |
| K22.18 | alle | Abweichungen / MA „Abweichung melden“ | melden | jedes Profil meldet, Herkunft „Meldung“ | grün | Register zeigt MA-Meldungen mit Herkunft „Meldung einer Mitarbeiterin oder eines Mitarbeiters“ | **GRÜN** |
| K22.19 | QM | Akte KW44/0 | „Checkliste öffnen“ | schichtbezogene Checkliste erreichbar | grün | „Baustellen-Checkliste“ der Baustelle mit A-Nummer, Vorlage und Zeitraum der gearbeiteten Tage | **GRÜN** |
| K22.20 | Mitarbeiter | MA-Plan, Notfall | — | Kontaktaktionen | grün | „🚨 Notfall · 112 · 📍 Meinen Standort senden“; „Geschäftsführung anrufen“ fehlt auf Staging, weil dort keine GF-Nummer in den Stammdaten steht (Daten, kein Code) | **GRÜN** |
| K22.21 | Mitarbeiter | MA-Plan, Notfall | Seite laden, dann Knopf | Standort nur auf Klick | grün | ohne Klick keine Sendung; Klick löst genau eine Sendung aus | **GRÜN** |
| K22.22 | Mitarbeiter | MA-Plan, Notfall | „Meinen Standort senden“ | ein einmaliger Link an die Einsatzleitung | grün | Toast „Standort an die Einsatzleitung gesendet“, Nachricht „NOTFALL-STANDORT von <MA>: https://maps.google.com/?q=…“ (Schreibweg im Test gesperrt, auf Staging nichts angelegt) | **GRÜN** |
| K22.23 | alle | ganze App | — | kein Versprechen von Totmann-/Alleinarbeiterschutz oder Rettungskette | grün | keine solche Zusage in der Oberfläche | **GRÜN** |

## Stand

**30.10.2026, 15:20Z — 23 Punkte: GRÜN 23, ROT 0, FRAGE 0. Keine Fix-Zweige.** Bank 23/23 (EXIT 0), alle Punkte am Schirm auf Staging gespielt (390 px und 1440 px).

Hinweis ohne Befund: Der MA-Plan und die Akte brauchten auf Staging teils über 60 s bis zum ersten Bild (Testkonten `p-vt2609-m01`/`m02`); das ist das Lade-Thema aus #43 (`fix/ma-app-spinner`, K29.29) und nicht Kapitel 22.
