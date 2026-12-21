# Schalter `zwilling:was_waere_komplett_1204` — « Was wäre » komplett

04.12.2026, M10 (Los `m10/zw-was-waere-komplett-1204`, Lot T9, Basis `m3/train13-1204` @05c911c11). **Nur Client-Schlüssel**,
keine Migration, daher keine Zeile in `ETAT-CIBLE.json`. Standard AUS (Schlüssel fehlt). Wirkt nur zusammen mit
`zwilling:was_waere_1203` (die Karte selbst) und dem Recht der Leitung.

## Was AN zeigt
Dieselbe Karte « 🔮 Was wäre, wenn? » im Cockpit, mit vier Szenarien und einer Wahl der Dauer:

| Szenario | Neu unter AN |
|---|---|
| 🤒 Jemand fällt aus | auch die Schritte, die das Netz selbst verfolgt (`netz_zwilling_verlauf`, nur offene Schritte, nur Herkunft « motor »); blockierte Schritte |
| ⚡ Ein Ereignis passiert | die ganze Kaskade: Folge-Abläufe über `ende:` **und** Unter-Abläufe über `schritt:`; Ende; blockierte Schritte |
| 🧩 Ereignis und Ausfall | ein Ereignis, während eine Funktion fehlt: Ende mit und ohne Ausfall, blockierte und wartende Schritte |
| 📈 Mehr Arbeit | die ganze Kaskade jedes zusätzlichen Ablaufs, mit Ende und blockierten Schritten |

**Blockiert** heißt: die Funktion hat keine Hauptperson und keine Vertretung (gezählt, nie genannt), oder es gibt die Funktion
nicht; oder der Schritt wartet auf einen blockierten Schritt (« wartet auf … »). Ein Ausfall ohne Vertretung schiebt den Schritt
auf den ersten Werktag nach dem Ausfall (Feiertage RP). Statt « fertig am » steht dann « planbar bis ».

**Dauer**: Standard « jeder Schritt so lange wie seine Frist ». Wahl « wie gemessen (Median, ab 5 Fällen) »: die Mediane aus
`netz_messung` (`zwilling:messung_1203`); ein Schritt mit weniger als 5 Fällen behält seine Frist, und die Karte sagt, wie viele
Schritte gemessen und wie viele nach Frist gerechnet wurden. Messung nicht gelesen → « nicht gelesen », gerechnet nach Frist.

**Verdrahtung**: `drahtKatalog` (die QE-Verbindungen nur unter `netz:draht_qe_1202`) statt `DRAHT_VORSCHLAEGE`.

**Kapazität**: nur der optionale Parameter `kapazitaet` (Starts je Funktion und Werktag) der reinen Funktionen; keine erfundene
Kapazität, keine Oberfläche (wartet auf T7).

## Was es nie tut
- **Nichts wird geschrieben**: keine Datenbank, kein Server-Schreibaufruf. Berechnet wird beim Klick.
- Einzige Lesung: `netz_zwilling_verlauf(28)` (Leitung, bereits vorhanden, Lohnzeilen am Server ausgeschlossen), einmal je
  Karte beim ersten « Jemand fällt aus »; Fehler → « nicht gelesen », nie « in Ordnung » oder 0.
- Keine Personennamen, kein Lohn, Geld nie über Stufe 1.

## Tempo (Fixture 48 Abläufe, 227 Schritte, 38 Ereignisse; ms je Klick, Median / Max)
Ereignis 1,06 / 6,19 · Ereignis und Ausfall 1,41 / 5,16 · Mehr ×50 0,67 / 2,65 · Mehr ×50 mit Kapazität 13,47 / 45,37 ·
Ausfall (48 Dossiers + 48 Motor-Schritte) 11,11 / 24,03. Grenze 250 ms.

## Code
`src/lib/zwilling/ablaufNetz.js` (`simuliereSignal`: Optionen `dauer`, `verfuegbar`, `unter`, `folgeBlockiert`, `kapazitaet`;
ohne Optionen Byte für Byte wie gestern), `src/modules/tagesbericht/wasWaere.js` (`simNetz(…, { unter })`),
`src/modules/tagesbericht/wasWaereKomplett.js` (neu), `components/NetzCockpit.jsx` (`WasWaereKarte`).

## AUS
Die Karte von gestern, Byte für Byte (md5 auf der Basis 05c911c11: SSR, reine Ausgaben auf der Prod-Fixture, 19 Klick-Szenen).

## Bancs
- `src/modules/tagesbericht/__tests__/zwilling-was-waere-komplett-1204.test.jsx`
- `src/modules/tagesbericht/__tests__/zwilling-was-waere-komplett-1204-aus.test.jsx`, `…-aus-klick.test.jsx`
- `src/lib/zwilling/__tests__/zwilling-was-waere-komplett-1204-tempo.test.js`
- `src/modules/tagesbericht/__tests__/zwilling-was-waere-komplett-1204-browser.test.js` (Chromium 390 / 1280 × hell / dunkel ×
  vier Szenarien × zwei Dauern: kein Überlauf, Ziele ≥ 44 px, Kontrast AA, nur die eine Lesung)

**Profil** : Sichtbar für: Geschäftsführung und Administrator (Recht „sonder.vollzugriff“) — Ansicht „tagesberichte_team“; Mitarbeiter sehen nichts. Beleg: `src/legacy/App.jsx:6127` (`view==="tagesberichte_team"`), `src/legacy/App.jsx:4037` (`istLeitung:istAdmin`), `src/modules/tagesbericht/schalter.js:335`, `src/lib/roles.js:833`.
