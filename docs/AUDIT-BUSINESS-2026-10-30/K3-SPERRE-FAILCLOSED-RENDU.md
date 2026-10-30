# K3 · SPERRE-FAILCLOSED und Bereich 16 mittel

30.10.2026, Leitstand-3 (Paket nach Inhaber-Regel #20 6523689966 und 6523734042). Zweig `fix/k3-sperre-failclosed`, Basis `ad11ace5f`.

## Gebaut

| Befund | Was | Wo |
|---|---|---|
| **17-M4 + 16-K5** | **Eine Regel** für alle Sperren: `sperrLesen(key, fb, { streng })` liefert `{ wert, sicher }`. „Sicher“ heißt: Die Lesung hat den Server erreicht. Offline gilt der letzte Stand, außer bei `streng`. **Ein unsicher gelesener Verschluss öffnet nicht.** | `src/lib/sperrLesung.js` |
| 17-M4 | `abschlussRepository.sperrStand(monat)` liefert `"zu"`, `"offen"` oder `"unbekannt"`. `istGeschlossen` liefert jetzt `sperrStand !== "offen"`. Damit sperren alle rund 50 Wächter der App bei „unbekannt“, auch die, die einen Fehler bisher als „offen“ gefangen haben. Bei „unbekannt“ gibt es eine Spur und das Ereignis `josan:sperre-unbekannt`. | `src/modules/abschluss/repository.js` (Ende) |
| 16-K5 | Büro: `wennOffen` liest `state:bueroabschluss` **streng**. Ist die Lesung unsicher, auch offline, wird die Buchung **abgelehnt** und nicht in die Warteschlange gestellt. Lohn-Freigabe: Ist `freigabeSperre` unlesbar, nennt sie einen Grund statt `null`. | `lohn/buero.js:174-176`, `lohn/repository.js:480-482` |
| 16-M1 | Ein Monat für alle Lohn-Reiter. `LohnBereich` hält `lohnMonat`. Die Reiter Monat, Nachweis, Büro und Klärung starten damit und melden ihre Wahl zurück. | `LohnBereich.jsx`, `BueroTab.jsx`, `NachweisTab.jsx`, `KlaerungTab.jsx` |
| 16-M2 | DATEV (Büro): Der Vermerk kommt aus dem **Büro**-Abschluss (`bAbschluss`), nicht mehr aus dem Baustellen-Abschluss. Ist der Büro-Monat offen, kommt vor der Datei eine Rückfrage. | `lohn/bueroExportVermerk.js`, `BueroTab.jsx:518-525` |
| 16-M6 | „Monat übernehmen“ läuft in einem Zug über **dieselbe Tür** `bueroRepository.eintragen({ sammel, akteur })`. Dabei gelten dieselben Wächter wie beim einzelnen Eintrag, einmal je Monat und MA: Sperre (fail-closed) und Freigabe. Jeder Tag wird geprüft wie bei `eintragen`; die Adresse ist der Sendeschlüssel, ohne Schlüssel der ganze Inhalt innerhalb einer Minute. Es gibt **eine** Schreibung und **eine** Verlauf-Zeile. **Keine neue Schreib-Tür:** Eine neue Tür im Bereich `buero` hätte den Rechte-Entzug der Domäne geändert. Lokal gemessen hätte das 13 Bank-Siegel tot gemacht und dazu FAKTEN in `kontrollen.mjs` und neue Register verlangt. | `lohn/buero.js:219-220`, Ende; `BueroKalender.jsx:246-254` |
| 16-K2 | Karte „Büro-Konditionen“: Im Modus Stundenlohn **zeigt** sie den Satz (`bueroStundenlohnAnzeige`, nur lesen) und verweist auf „Büro-Personal“. Gesetzt wird der Satz nur dort, mit Gültig-ab. Fixgehalt und Soll bleiben in der Karte (Proben des Drehbuchs). | `BueroTab.jsx:42`, `:574-576` |
| 16-K3 | Ventilation: `data-lbl` an „Baustelle (€)“ und „Büro (€)“, damit die Kartenansicht auf 390 px die Beträge beschriftet. | `BueroTab.jsx:1008`, `:1023` |
| 16-K4 | Das letzte Lohn-Segment wird je Gerät gemerkt (localStorage `v2:lohn_seg`, mit try/catch). Das Profil „Suivi“ bleibt auf Büro. | `lohn/lohnSegmentMerken.js`, `LohnBereich.jsx:134`, `:2611` |

Zeilen: App.jsx 22520, styles.js 21440 und roles.js 1901 sind unverändert. Die Dateien, die das Drehbuch zitiert, sind zeilenneutral; neuer Code steht am Ende. Keine Migration, kein Recht.

## Nicht gebaut: Fragen an den Inhaber

**16-K2 (Rest): Soll die Karte „Büro-Konditionen“ ganz zur Anzeige werden?** Fixgehalt und Soll ließen sich dann nur noch in „Büro-Personal“ setzen. **Empfehlung:** Ja, in einem zweiten Schritt, sobald die Drehbuch-Proben (`buero-kondition-*`) auf „Büro-Personal“ umgestellt sind.

**16-M3: Fixgehalt bei unbezahlter Abwesenheit, Krankheit über 6 Wochen**
- Heute wird das Fixgehalt nur bei Ein- oder Austritt anteilig gerechnet (`buero.js:948`, `:1237`).
- Unbezahlte Abwesenheit mindert es nie. Bei Stundenlohn gilt Krank immer als bezahlt; eine 6-Wochen-Grenze für die Entgeltfortzahlung gibt es nicht.
- **Frage:** Soll unbezahlter Urlaub beziehungsweise Krankheit ab der 7. Woche das Fixgehalt anteilig kürzen (Kalendertage oder Arbeitstage), und soll Krank im Stundenlohn nach 6 Wochen unbezahlt werden?
- **Empfehlung:** Zuerst ohne Rechenänderung einen **Hinweis in der Ventilation** zeigen, wenn im Fix-Monat ein unbezahlter Antrag liegt oder Krank über 42 Tage am Stück geht. Danach entscheidet der Inhaber über die Kürzung. Den Kürzungsweg (Arbeitstage nach Vertrag) baue ich hinter einen Schalter, sobald die Regel feststeht.

**16-M4: Vier-Augen-Prinzip beim Büro-Validieren**
- `pruefen` und `monatPruefen` (`buero.js:467-497`, `:523-538`) prüfen nicht, ob Erfasser und Validierender dieselbe Person sind.
- **Frage:** Soll Validieren durch den Erfasser selbst verboten werden (Vier-Augen-Prinzip), oder nur sichtbar sein?
- **Empfehlung:** Den Hinweis „selbst erfasst“ in der Spalte „Validiert“ **immer** zeigen, ohne Sperre. Das Vier-Augen-Prinzip käme als neues Recht in den `rechte_katalog` (zum Beispiel `buero.fremdpruefung`), standardmäßig aus, damit es mit einer einzigen Lohnkraft weiter geht.

## Abstimmung

- `fix/w1d-geld-buero` (K3-FIX-W1D-GELD-BUERO) ändert `buero.js:28`, `:237`, `:429` und `BueroTab.jsx:36`, `:441`, `:527`, `:802`. Dieser Zweig ändert nichts davon: Er lässt `BueroTab.jsx:527` unberührt und ändert nur 518-525.
- **Nach dem Merge** muss die Sammelbuchung (`eintragenVieleRoh`, Ende von `buero.js`) dieselbe Grenze `bueroStundenGrenze(net)` aufrufen wie `eintragen`. Das ist eine Zeile, Sache des Trains oder eines Deltas (Zusage von W1D, #36 6524452679).
