# Schalter `zwilling:lernen_1203` — Das Netz lernt (Los L)

03.12.2026, M10 (Fenster 1, Branche `m10/zw-lernen-1203`, Basis fc3f77f57a = Prod). Spezifikation
`travail/M3/JUMEAU-SUITE-1203.md`, Fenster 1 (Plan von M3 bestätigt). **Nur Client**, keine Migration, kein neues RPC,
keine Zeile in `ETAT-CIBLE.json`. Standard AUS (Schlüssel fehlt).

## Was AN liefert — nur Vorschläge, nichts wird geschrieben
`lernenAn()` (« an », zusätzlich zu `tagesbericht:netz`) **und** Rolle Leitung (`lernenDarf` = derselbe Richter wie « Was
wäre, wenn? »: `istAdmin`) **und** die Messung (`zwilling:messung_1203` AN, `netz_messung(30)` gelesen). Dann zeigt das
Cockpit unter « 📏 So läuft es » die Karte « 🎓 Das Netz lernt »:

| Liste | Regel | Entwurf (an Los R) |
|---|---|---|
| (a) Fristen aus der Messung | Schritt mit **≥ 5** erledigten Fällen (`schritte[].n`), Median bekannt; vorgeschlagene Frist = Median, begrenzt auf 0–30 Werktage (Grenzen des Servers, Review M3 R4); nur wenn ≠ heutige Frist (Frist 0 und Median 0: nichts). Lohn-/Geld-Schritte: vorgeschlagen, markiert « 🔒 Lohn/Geld – nur Vorschlag, Leitung entscheidet » (Antwort M3 Nr. 3). Angezeigt: alte → neue Frist, Median, n, Zeitraum (Quelle: Messung). | `frist`, `beleg {median_wt, n, tage}`, `alt` |
| (b) Erinnern, wenn es oft zu spät wird | ≥ 5 Fälle mit Frist, < 80 % in der Frist → Erinnerung → Vertretung → Leitung. **Lohn/Geld: nur Erinnerung** (nie über den 1. Palier). | `eskalation` |
| (c) Könnte wandern (Hinweis) | `verschiebbareSchritte` (unten), ≥ 5 Fälle. | `traeger` (`alt` = einsatzleitung) |

Jeder Knopf ruft `entwurfOeffnen(entwurf)` (`zwillingEntwurf.js`): hört Los R zu (`zwilling:rejeu_reglage_1203`), öffnet es den
Entwurf zum Simulieren / Übernehmen / Verwerfen. Hört niemand zu: « Simulieren ist nicht verfügbar … Nichts wurde geändert. »
Kein Aufruf, kein Speicher, keine Schreibung. Messung nicht lesbar: « Die Messung konnte nicht gelesen werden — keine
Vorschläge. » (nie « alles in Ordnung »). Zu wenig gemessen: gesagt.

## Schutz (Lohn / Geld)
`schrittSchutz` vereinigt: die Schutzarten des Katalogs (`src/lib/zwilling/katalog.js`: paie, geld, person, signatur, kunde,
unumkehrbar), die Lohn-Funktion (id enthält « lohn »), Wörter (vorsichtig, im Zweifel geschützt) für Lohn, Geld und den
Wochenplan (« plan »). Gelesen werden nur Ablauf-/Schrittnamen und Funktions-ids — **keine Lohndaten**.

## `verschiebbareSchritte` (geteilt mit dem Entlastungs-Bildschirm, Los QV-2)
`verschiebbareSchritte({ modelle, funktionen, messung = null, von = "einsatzleitung", nach = ["sicherung", "fuhrpark_uebergabe"],
minFaelle = 5, max = 5 })` → `{ gelesen, liste, weitere }`. Ein Schritt ist Kandidat genau dann, wenn
1. sein Ablauf aktiv ist und der Schritt von `von` getragen wird;
2. `schrittSchutz` leer ist (kein Lohn, Geld, Wochenplan, Person, Unterschrift, Kunde, nicht umkehrbar);
3. eine aktive Zielfunktion aus `nach` passt: zuerst ein **Wort** im Schritttitel (`grund: "wort"`), sonst die Zielfunktion,
   die schon einen **anderen Schritt** desselben Ablaufs trägt, die nächste nach Nummer (`grund: "nachbar"`);
4. bei `minFaelle > 0`: Messung lesbar und ≥ `minFaelle` Fälle; bei `minFaelle = 0`: alle, Beleg wenn vorhanden.
Eintrag: `{ ablaufId, nr, ablaufName, titel, von, nach, nachName, grund, beleg: { n, median_wt, mit_frist, im_soll, tage,
von_offen, von_ueberfaellig, von_median_wt, nach_offen, nach_ueberfaellig, nach_median_wt }, entwurf }`.

## Leistung
Rein, begrenzt (höchstens 50 gemessene Schritte, 5 Zeilen je Liste + « und n weitere »), `useMemo` auf Messung, Modelle,
Funktionen; kein Lesen beim Rendern außer dem Schlüssel. Kein neuer Chunk (katalog.js und reglerSimulation.js sind schon
im Cockpit-Bündel).

## AUS
Keine Karte, kein Aufruf: das Cockpit von gestern Byte für Byte (md5-Paare gegen die Basis fc3f77f57a).

## Zurück
Schlüssel AUS (sofort). Nichts zu entfernen (keine Migration, keine Daten).

## Bänke
- `src/modules/tagesbericht/__tests__/zwilling-lernen-1203-aus.test.jsx` — md5-Paare (fixtures/zwilling-lernen-1203-aus.json,
  auf fc3f77f57a erzeugt mit `_lernen-aus-szenen.js`): Schlüssel fehlt / « aus » / « AN » / außerhalb der Leitung / ohne
  `tagesbericht:netz` / ohne Messung; Gegenprobe AN.
- `src/modules/tagesbericht/__tests__/zwilling-lernen-1203.test.jsx` — Regeln (a)(b)(c), Schwelle 5 genau, Schutz, Rendering,
  Klick mit / ohne Zuhörer, 0 Aufruf, « nicht gelesen », Schalter.
- `src/modules/tagesbericht/__tests__/zwilling-lernen-1203-browser.test.js` — Chromium 390 / 1280 × hell / dunkel × mit / ohne
  Los R: kein Überlauf, Ziele ≥ 44 px, Kontrast AA, kein Netzaufruf beim Klick.

## Review M3 (04.12)
- Basis 35e5c3b641 gemergt (merge, kein rebase); der SSR-Abdruck des Cockpits ist auf 35e5c3b641 **unverändert** (auf einem
  temporären Worktree bei 35e5c3b641 neu gerendert: 4 md5 + Längen identisch; Vermerk `auch_gleich_auf` in der Fixture).
- Nr. 1: Fristvorschläge für Lohn/Geld bleiben, mit Etikett; nie Eskalation > 1 Palier, nie Verschieben (unverändert).
- R4: untere Grenze 0 wie der Server.
- Nr. 3: Duzen überall geprüft (keine Sie-Form in Karte und Texten).
