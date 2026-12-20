# Schalter `zwilling:was_waere_1203` — « Was wäre, wenn? » im Cockpit

03.12.2026, M9 (Los `m9/zwilling-was-waere-1203`, Lot W). Auftrag der Eigentümerin über M3: « Exécute et mets l'écran »
(Konzept digitaler Zwilling, `docs/KONZEPT-JOSAN-NETZ-2026-11-28.md` §10). **Nur Client-Schlüssel**, keine Migration,
daher keine Zeile in `ETAT-CIBLE.json`. Standard AUS (Schlüssel fehlt).

## Was AN zeigt
Im Cockpit (Tab « Abläufe », Tagesberichte · Team), **unter** « So entscheidet das Netz », eine Karte « 🔮 Was wäre, wenn? »
— nur mit dem Recht der Steuerung (`an.steuerung`, Leitung / GF) und `tagesbericht:netz`. Drei Szenarien:

| Szenario | Eingabe | Ergebnis |
|---|---|---|
| 🤒 Jemand fällt aus | Funktion, ab in … Tagen, wie viele Tage | Schritte der **laufenden** Abläufe in diesem Zeitraum, verschobenes Ende (Werktage, Feiertage RP); Vertretung ja (gezählt) / keine / nicht gelesen; wie viele Abläufe einen Schritt bei dieser Funktion haben |
| ⚡ Ein Ereignis passiert | ein Ereignis aus der Verdrahtung (`DRAHT_VORSCHLAEGE`, Wirkung « startet », echte Fakten), in … Tagen | die datierte Kaskade (`simuliereSignal`), Folge-Abläufe über `ende:`, Last je Funktion, Ende |
| 📈 Mehr Arbeit | ein Ablauf, wie viele mehr (1–50) | zusätzliche Schritte je Funktion, heute offene Schritte, Engpass |

Oben ein Satz in einfacher Sprache (z. B. « Wenn Verwaltung vom 03.12. bis 12.12. fehlt, bleibt 1 Schritt in 1 Ablauf
liegen; spätestes Ende: 16.12. »), darunter höchstens 12 Zeilen (« und weitere (n) »), was nicht gelesen werden konnte
(« nicht gelesen: … »), und die Annahme.

## Was es nie tut
- **Nichts wird geschrieben**: keine Datenbank, kein State, kein Server-Aufruf. Berechnet wird **beim Klick**, nie beim
  Rendern; beim Laden des Cockpits nichts Neues.
- Gelesen wird nur, was das Tab schon hat: Modelle, Funktionen, laufende Abläufe, die Zuordnungen aus dem Stamm (für die
  Vertretung wird **gezählt**, nie genannt).
- Keine Personennamen: es wird in Funktionen gesprochen. Kein Lohn: ein Fakt mit Schutz « paie » wird nicht angeboten;
  kein Lohncode.
- Obergrenzen: 60 Tage, 500 Schritte gelesen (genau 500, auch mitten in einem Ablauf), 50 Abläufe mehr; die Kaskade von
  Szenario ② hält bei 500 Schritten an, Last und Ende werden auf diesen 500 gerechnet; eine Frist zählt höchstens 365 Werktage.
- **Rolle** (W-2 R1): die Karte erscheint nur für die Leitung (`wasWaereDarf`: `sonder.vollzugriff` — GF und Administration,
  derselbe Richter wie die Team-Ansicht und `tagesbericht_ablauf_konto() = 'leitung'` am Server); ein Schlüssel allein genügt nicht.
- « Ab in … Tagen » leer = heute (0), im Feld als « heute » angezeigt.

## W-2 (Review M3, 03.12)
B1: eine einzige `meldet`-Kante je `ende:X` (vorher eine je Draht: die Folgen von `nichtkonformitaet` zählten dreifach);
Bank auf der ECHTEN Verdrahtung. R2: erledigte / stornierte Schritte nach dem ersten offenen kosten keinen Tag. R3: Schnitt bei
genau 500. R4: Obergrenze in der Kaskade (`simuliereSignal`, Option `maxZeilen`, Standard ohne Grenze). R5: Frist 0..365.
R6: die Ereignisliste wird nur beim Öffnen von ② gerechnet und beim Klick wiederverwendet.

## Code
`src/modules/tagesbericht/wasWaere.js` (rein), `NetzCockpit.jsx` (`WasWaereKarte`), `AblaufVerwaltung.jsx` (gibt die
Zuordnungen nur unter AN weiter), `schalter.js` (`WAS_WAERE_SCHALTER`, `wasWaereAn`, `wasWaereDarf`), `lib/zwilling/ablaufNetz.js` (`maxZeilen`).

## AUS
Keine Karte, kein Prop, das Cockpit von gestern Byte für Byte.

## Bancs
- `src/modules/tagesbericht/__tests__/zwilling-was-waere-1203.test.jsx` (drei Szenarien auf festem Modell, nicht gelesen,
  Obergrenzen, AUS gleich, Recht, Berechnung erst beim Klick, 0 Aufrufe, 0 Schreibvorgänge).
- `src/modules/tagesbericht/__tests__/zwilling-was-waere-1203-browser.test.js` (Chromium 390 / 1280 × hell / dunkel × drei
  Szenarien: kein Überlauf, Ziele ≥ 44 px, Kontrast AA, kein Netzaufruf beim Klick).
