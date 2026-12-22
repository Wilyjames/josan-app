# V2 · Architektur des Übergangs (Konzept 16.1 – 16.4)

> Fenster C2-ARCHI (Konto 2, Los 11), 19.12.2026. Nur Lesen und Bänke: kein Motor geändert, keine Migration, kein Schalter.
> Jeder Verweis `pfad#name` unten wird von `src/modules/v2/architektur/__tests__/architektur-16-1-2.test.js` geprüft
> (Datei vorhanden, Name exportiert). Die Schichtregeln (Abschnitt 1b) prüft dieselbe Bank im Code.
> Die Verträge (Abschnitt 3) prüft `vertraege-16-3.test.js` an echten Ausgaben der Motoren.

## 1 · Konzept 16.1 — die Kette, Stufe für Stufe im Code

| Stufe (Konzept 16.1) | Wo im V2-Code | Was dort gilt |
|---|---|---|
| Fachmodule und erlaubte Ereignisse | `src/modules/v2/propagation/ereignisse.js#ereignisNormalisieren` | nur die Ereignisse der Liste `EREIGNISSE`; Gesundheit nur als „abwesend“ |
| Datiertes Lesen und Herkunft | `src/modules/v2/anschluss/quellenZeit.js#quellenZeit`, `src/modules/v2/l0/messung.js#quelle` | jede Quelle mit Lesestand; nicht Gelesenes heißt „nicht gelesen“ |
| Objekte und zeitliche Beziehungen ← gemeinsame Ablage und Verlauf | `src/modules/v2/dossier/beziehung.js#beziehung`, `src/modules/v2/dossier/graph.js#graphBauen`, `src/modules/v2/gedaechtnis/nachspielen.js#wocheZumZeitpunkt` | Beziehung mit Zeitraum; ältere Fassungen bleiben in `ersetzt` |
| Festgestellter Stand | `src/modules/v2/kern/verdikt.js#verdikt` | ein Verdikt je Engagement, `kopie: true` |
| Isolierte Varianten | `src/modules/v2/szenario/gesamt.js#variante`, `src/modules/v2/zeit/vertraege.js#ARBEITSSTAENDE` | eine Kopie schreibt nie |
| Dieselben Fachregeln | `src/modules/v2/l0/regeln.js#postenEinmal`, `src/modules/v2/ziel/loeser.js#durchsuchen` | ein Löser für Personal, Ziel und Ersatz |
| Machbarkeit und Vergleich | `src/modules/v2/personal/motor.js#personalPruefen`, `src/modules/v2/ressourcen/index.js#ressourcenPruefen`, `src/modules/v2/szenario/gesamt.js#gesamtPruefen`, `src/modules/v2/ziel/varianten.js#zielSuche` | Verdikte im gemeinsamen Format des Kerns |
| Dossier und Wahl unter Freigabe | `src/modules/v2/dossier/entscheidung.js#dossierOeffnen`, `src/modules/v2/ziel/mandat.js#mandatLesen` | Wahl nur durch einen Menschen mit Mandat |
| Bestehende Fachoperationen | `src/modules/v2/ausfuehrung/ausfuehren.js#ausfuehren`, `src/modules/v2/ausfuehrung/tore.js#V2_SCHALTER` | jede Geste durch die Tür des Moduls (eingereicht), keine eigene Schreibung |
| Nachlesen und Messen des Ergebnisses | `src/modules/v2/ausfuehrung/wirkung.js#aktionUndErgebnis`, `src/modules/v2/gedaechtnis/beweis.js#beweisLesen`, `src/modules/v2/l0/messung.js#messwert` | Aktion ≠ Ergebnis; fehlende Messung heißt „nicht gemessen“ |

### 1b · Schichtregeln (geprüft im Code, nicht nur beschrieben)

1. **Kern ohne Abhängigkeit**: `kern/` importiert nichts außerhalb von `kern/`.
2. **Motoren rein, auch über ihre Importe hinweg**: kein supabase, kein Netz, kein Speicher, kein Paket (Hilfe `kern/__tests__/reinheit.js`). Gilt für kern, zeit, l0, dossier, personal, propagation, resilienz, ressourcen, ausfuehrung, szenario, ziel, modell, gedaechtnis, autonomie.
3. **Motoren kennen keine Bildschirme**: kein Motor importiert `ansicht/`. Aus `anschluss/` ist nur `anschluss/fingerabdruck.js` (rein) erlaubt.
4. **Rechnen führt nicht aus**: kein Motor außer `ausfuehrung/` selbst importiert `ausfuehrung/`. Machbarkeit, Vergleich und Suche können also keine Geste auslösen (16.4: „Die endgültige Prüfung … gehört dem maßgeblichen Fachweg“).
5. **Abhängigkeitsrichtung** (Stand 19.12.2026, gemessen): l0, propagation → kern · dossier → kern, autonomie, zeit (Voreinstellung: `dossier/voreinstellung.js` liest EINSPRUCH_STUNDEN und HORIZONTE) · ressourcen → kern, personal (`ressourcen/rueckkehr.js` nutzt `personal/lesen/planLesen.js` personSchluessel) · zeit → kern, l0 · personal ↔ ziel (gemeinsamer Löser `ziel/loeser.js`; `ziel/rbPruefer.js` nutzt `personal/motor.js`) · ziel → modell (c2-solveur `ziel/praeferenzRang.js` liest `modell/ressourcen.js#praeferenzen`) · resilienz → kern, personal (`resilienz/ersatzEcht.js`, 22.12.: echte Personen urteilt der Motor Personal), ressourcen, ziel · szenario → kern, modell, personal, resilienz, ressourcen, ziel (c2-faisable, `szenario/anfrage.js`) · ausfuehrung → dossier, autonomie (`ausfuehrung/voreinstellung.js`: STANDARD_STUFE) · modell → kern, dossier, l0, zeit, gedaechtnis, anschluss/fingerabdruck (c2-chiffres `modell/tafel64.js`, c2-modell `modell/fuenfGruende.js`) · gedaechtnis → kern, l0, zeit, dossier, autonomie, anschluss/fingerabdruck. (Die Kante gedaechtnis → propagation ist wieder weg: COMPTE2 I161e hat `rechnungenEcht.js` nach `ansicht/rechnungen/` verschoben.) Nachgeführt 21.12.2026 (C2-ROUGES-SUITE, gemessen): dossier → modell (`dossier/beziehungWortTor.js` liest die Tabelle aus `modell/audit54.js`, 881bb3174ab) · dossier, gedaechtnis → ziel (`ziel/geldText.js`, einziger Baustein „Betrag + €“ der V2, b397da8470b: `dossier/entscheidung.js`, `gedaechtnis/profil.js`, `gedaechtnis/baustelleAbschluss.js`) · gedaechtnis → propagation wieder da (`gedaechtnis/lernenEcran1219.js`, 4972f1e03c5) · personal → modell (`personal/equipe.js`, 7cf19d1966c) · propagation → ziel (`propagation/unterkunftStorno1220.js` setzt Beträge über `ziel/geldText.js`, Regel n°91). Eine neue Kante lässt die Bank rot werden, bis diese Zeile nachgeführt ist.

## 2 · Konzept 16.2 — wo jede Verantwortung gebaut ist

| Bedarf | Bestehender Baustein (nur gelesen) | V2-Erweiterung |
|---|---|---|
| Herkunft, Versionen, Fakten, Aktualisierung | `src/modules/zwillingZustand/assistenten.js` | `src/modules/v2/anschluss/quellenZeit.js#quellenZeit`, `src/modules/v2/anschluss/fingerabdruck.js#fingerabdruck` |
| Auftrag und Bedarf | `src/modules/projektierung/ablage.js` | `src/modules/v2/modell/auftrag.js#auftragLesen`, `src/modules/v2/modell/auftrag.js#volumenGetrennt`, `src/modules/v2/modell/auftrag.js#bedarfVersion` |
| Zulässige Kandidaten | `src/modules/projektierung/besetzungVorschlag.js`, `src/lib/zwilling/machbarkeit.js`, `src/lib/ketten/planErsatz.js` | `src/modules/v2/personal/motor.js#personalPruefen`, `src/modules/v2/ziel/loeser.js#durchsuchen` |
| Bedingungen vor Ort | `src/modules/unterkunft/logic.js` | `src/modules/v2/ressourcen/index.js#ressourcenPruefen`, `src/modules/v2/ressourcen/zuteilung.js#zuteilen`, `src/modules/v2/resilienz/mobilitaet.js#mitfahrerBetroffen` |
| Szenarien | `src/modules/zwillingRegler/leitstand/simulator.js`, `src/modules/zwillingRegler/reglerPremium/VergleichPremium.jsx`, `src/lib/impakt.js` | `src/modules/v2/szenario/gesamt.js#variante`, `src/modules/v2/ziel/varianten.js#zielSuche` |
| Kette und Vorhersage | `src/modules/zwillingRegler/stundenKette.js`, `src/modules/zwillingRegler/kettePremium/wahrheit.js` | `src/modules/v2/zeit/lesen/ketteWoche.js#reihenAusKetteWoche`, `src/modules/v2/gedaechtnis/kette.js#gedaechtnisDossier` |
| Zuständigkeit und Handlungen | `src/modules/autopilotRessourcen/planer.js`, `src/lib/autopilot/autopilot.js` | `src/modules/v2/dossier/entscheidung.js#operationPlanen`, `src/modules/v2/ausfuehrung/ausfuehren.js#ausfuehren`, `src/modules/v2/autonomie/katalog.js#katalogStand` |
| Betriebliches und wirtschaftliches Ergebnis | `src/lib/verlauf.js`, `src/modules/statistik/entscheidungen.js` | `src/modules/v2/ausfuehrung/wirkung.js#aktionUndErgebnis`, `src/modules/v2/gedaechtnis/beweis.js#beweisLesen`, `src/modules/v2/gedaechtnis/wirtschaft.js#rechnungenAbgleichen` |

Die bestehenden Bausteine werden **nicht** von V2 importiert, wenn sie supabase oder die Lohnabrechnung erreichen (Regel 1b.2); V2 bildet ihre Regel rein nach und eine Bank prüft die Gleichheit (z. B. `ressourcen/zuteilung.js` ↔ `lib/zwilling/paar1215.js`).

## 3 · Konzept 16.3 — die acht Datenverträge an echten Ausgaben

Die Formen stehen in `src/modules/v2/zeit/vertraege.js` (Prüfer, Bank `zeit/__tests__/zeit.test.js §16.3`). Neu (Los 11): jede Integritätsregel wird an der **Ausgabe des Motors** geprüft, der den Satz erzeugt — mit den nativen Feldnamen des Motors (Konzept: „vorhandene Attribute wiederverwenden“).

| Satz | Erzeugender Motor | Integritätsregel, geprüft an echter Ausgabe |
|---|---|---|
| Fakt | `src/modules/v2/gedaechtnis/nachspielen.js#zeileAlsFakten` | eine Korrektur zeigt auf den ersetzten Wert; der alte Wert bleibt zum alten Zeitpunkt lesbar |
| Beziehung | `src/modules/v2/dossier/beziehung.js#beziehung`, `src/modules/v2/dossier/beziehung.js#neuesteJeId` | abgelaufene Beziehung gilt nicht mehr; neue Fassung ersetzt, ohne zu löschen |
| Engagement | `src/modules/v2/modell/auftrag.js#volumenGetrennt` | feste und erkundende Volumen getrennt |
| Ressourcenfenster | `src/modules/v2/ressourcen/zuteilung.js#zuteilen` | eine Ressource je Platz und Zeitpunkt (Kapazität nicht überschritten) |
| Szenario | `src/modules/v2/szenario/gesamt.js#variante` | Variante auf Kopie, Ausgangsstand unverändert |
| Ergebnis | `src/modules/v2/anschluss/rechnen.js#rechnenSchrittweise` | Rechen-ID der Basis und Rechendauer in ms vorhanden; Summe = Einzelheiten |
| Entscheidung und Operation | `src/modules/v2/dossier/entscheidung.js#operationPlanen`, `src/modules/v2/gedaechtnis/beweis.js#einmalJeSchluessel` | zweimal empfangen = eine Wirkung |
| Messung und Lektion | `src/modules/v2/l0/messung.js#messwert`, `src/modules/v2/zeit/vertraege.js#messungErgaenzen` | fehlender Wert = „nicht gemessen“, nie 0; neue Beobachtung überschreibt die Vorhersage nicht |

## 4 · Konzept 16.4 — Rechnen und Leistung (bereits vorhanden, nicht neu gemessen)

| Forderung 16.4 | Wo erfüllt | Bank |
|---|---|---|
| nur Geändertes neu rechnen, Stabiles wiederverwenden | `src/modules/v2/anschluss/neuberechnen.js#neuRechnenNoetig` | `anschluss/__tests__/anschluss-neuberechnen-1217.test.js` |
| Bildschirmfilter verdeckt keinen Konflikt | `src/modules/v2/anschluss/lage.js` | `anschluss/__tests__/lot6-konvergenz-1218.test.js` |
| verspätetes Ergebnis einer älteren Anfrage ignorieren; Rechen-ID und Basisversion | `src/modules/v2/anschluss/neuberechnen.js#ergebnisGilt`, `src/modules/v2/anschluss/rechnen.js#neueAnfrage` | `anschluss/__tests__/lot7-rechnen-1218.test.js` |
| Abbruch, Fortschritt, gekennzeichnetes Teilergebnis | `src/modules/v2/anschluss/rechnen.js#rechnenSchrittweise`, `src/modules/v2/anschluss/Fortschritt.jsx` | `anschluss/__tests__/lot7-rechnen-1218.test.js` |
| Median und 95. Perzentil in ms | `docs/v2-1217/perf/MESSUNG-16-4.md` (erzeugt von `scripts/v2-mess/messen.mjs`) | `anschluss/__tests__/lot7-rechnen-1218.test.js` ③ |

Gemessener Stand (Datei oben, 18.12.2026, Node im Container): erstes Ergebnis p95 klein 115 ms, realistisch 1133 ms, groß 2900 ms (Ziel < 5 s: erreicht); längster Block realistisch 1133 ms (Ziel < 300 ms: **nicht erreicht**). Nächster Hebel laut Messung: Schritt „Plan prüfen“ in einen Worker oder nur Geändertes neu rechnen.
