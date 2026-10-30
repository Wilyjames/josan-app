# Cockpit-Test · Kapitel 23 — Geschäftsführung und Teamkoordination

Auftrag #20 6524717732 · Agent K3-COCKPIT-23 · Testzweig `test/cockpit-k3-k23` (Basis r363 `ad11ace5f`)
Quelle: `docs/COCKPIT-TEST/beschreibung.txt` @ `d199b2bca`, S. 23/32 (Zusammenhang: Kap. 03, 04, 05)
Bank: `src/modules/koordination/__tests__/cockpit-k23-gf-teamkoordination.test.jsx` (ein `describe` je Punkt)

Legende: GRÜN · ROT (Befund Datei:Zeile) · FRAGE (an den Koordinator) · offen. Ein ROT ist erst erledigt, wenn er nach dem Deploy auf Staging grün gespielt ist. Schirm = Staging, 390 px und 1280 px, Präfix „TEST-COCKPIT“.

| Punkt | Rolle | Bildschirm | Handlung | Erwartet | Ergebnis | Befund | Fix-Zweig | Lücke | Bank | Schirm |
|---|---|---|---|---|---|---|---|---|---|---|
| K23.1 | GF | Zahlen-Cockpit › Gesamtlage, Dashboards je Abteilung | öffnen | Erlöse, Kosten, Ergebnis und je Fachbereich eine Übersicht | GRÜN | Bank + Schirm 390/1280 · Bank: grün · Schirm: grün (390+1280) | — | — | GRÜN | GRÜN |
| K23.2 | GF | Zahlen-Cockpit › Kacheln | Metrik lesen | Zahl mit offenen Vorgängen verknüpft (`data-entscheidung`) | GRÜN | Bank + Schirm (4 Metriken zitieren Vorgänge) · Bank: grün · Schirm: grün (390+1280) | — | — | GRÜN | GRÜN |
| K23.3 | GF | Kachel / Morgen-Digest | Kachel bzw. „Öffnen“ tippen | von der Zusammenfassung zum Ursprung | GRÜN | Bank + Schirm (8 Kacheln klickbar) · Bank: grün · Schirm: grün (390+1280) | — | — | GRÜN | GRÜN |
| K23.4 | GF | Morgen-Digest › Vorgang | „Als Aufgabe“ | Auffälligkeit wird Aufgabe (Verantwortlicher, Bezug) | GRÜN | Bank (`uebernahmeAufgabe`) · Bank: grün · Schirm: grün (390+1280: „Übernehmen“ angeboten; nicht ausgelöst, weil der Titel aus dem Fakt käme und keinen TEST-COCKPIT-Präfix trüge) | — | — | GRÜN | GRÜN |
| K23.5 | GF | Morgen-Digest | lesen | bündelt Bestätigungen, Nachweise, Unterlagen, Aufträge, Rückgaben | GRÜN | Bank + Schirm · Bank: grün · Schirm: grün (390+1280) | — | — | GRÜN | GRÜN |
| K23.6 | GF | Morgen-Digest › Heute zuerst | lesen | Dringlichkeit statt Menge | GRÜN | Bank + Schirm · Bank: grün · Schirm: grün (390+1280) | — | — | GRÜN | GRÜN |
| K23.7 | GF/TL | Morgen-Digest / Radar | — | wiederkehrender Punkt wird als organisatorisches Problem erkennbar | FRAGE | #43 6525181600: Kriterium und Folge offen; heute keine Wiederholungserkennung · Bank: todo · Schirm: — | — | — | FRAGE | FRAGE |
| K23.8 | TL, GF | Aufgabe zuweisen | an Abteilung zuweisen | ohne Empfänger keine Aufgabe; mit Abteilung dort sichtbar | GRÜN | Bank + Schirm 1280 (TEST-COCKPIT-Aufgabe an Material) · Bank: grün · Schirm: grün (1280: Aufgabe an Material; Material sieht sie bei 390+1280) | — | — | GRÜN | GRÜN |
| K23.9 | TL, GF | Aufgabe zuweisen | ohne Termin zuweisen | „braucht … einen Termin“ | FRAGE | #43 6525181600: Termin heute optional (`koordination/logic.js:149`) · Bank: todo · Schirm: Aufgabe ohne Termin angenommen (1280) | — | — | FRAGE | FRAGE |
| K23.10 | Abteilung → TL | Aufgabe › Organisation / Nachricht | Frist vorschlagen, akzeptieren, antworten | Rückkopplung bleibt offen, akzeptierte Frist maßgeblich | GRÜN | Bank · Bank: grün · Schirm: grün (1280: Material schlägt 04.11. vor und antwortet, GF akzeptiert und liest die Antwort unter Alle Aufgaben › Kommentare) | — | — | GRÜN | GRÜN |
| K23.11 | TL | Koordination, Überwachung | lesen | Aufgaben und Entscheidungen verfolgt, überfällig nach maßgeblicher Frist | GRÜN | Bank + Schirm · Bank: grün · Schirm: grün (390+1280) | — | — | GRÜN | GRÜN |
| K23.12 | TL | Ziele | Rückmeldung, Prüfung | „gemeldet“ ist nicht „erreicht“ | GRÜN | Bank + Schirm · Bank: grün · Schirm: grün (390+1280) | — | — | GRÜN | GRÜN |
| K23.13 | Fachbereich → GF/TL | Bericht senden / Berichte | Bericht mit Kennzahlen | Fachbereich fasst zusammen, nur GF/Admin/TL lesen | GRÜN | Bank · Bank: grün · Schirm: grün (Material sendet „TEST-COCKPIT K23 Bericht“, GF liest bei 390+1280) | — | — | GRÜN | GRÜN |
| K23.13b | Fachbereich → GF/TL | Aufgaben › Bericht an die Leitung | Bericht mit Kennzahlen senden | „Informationen und Kennzahlen in Berichten zusammenfassen“ | FRAGE | Das Formular (`todo/components/TodoEcke.jsx`, Bericht) bietet nur Titel, Text, Baustelle, SID und Anhang. `kennzahlen` werden nur von den Demodaten gesetzt (`koordination/repository.js:2105`), obwohl Leser (`BerichtLeser.jsx:412`) und Ablage (`repository.js:1355`) sie kennen · Bank: grün (Ablage + Leser) · Schirm: kein Kennzahlen-Feld (1280) | — | — | FRAGE | FRAGE |
| K23.14 | TL | Einsatztabelle, Material, Fuhrpark | schreiben | Übersicht ≠ Schreibrecht; Plan: Admin, GF, Einsatzleitung | GRÜN | Bank + Schirm (Plan als nur lesen markiert) · Bank: grün · Schirm: grün (390+1280) | — | — | GRÜN | GRÜN |
| K23.15 | GF | Morgen-Digest, Gesamtlage | ohne Messung | Lücken werden genannt („nicht gelesen“, „nicht gemessen“) | GRÜN | Bank · Bank: grün · Schirm: grün (390+1280: „nicht gemessen“ genannt) | — | 23-3 (angrenzend, K4) | GRÜN | GRÜN |
| K23.16 | GF | Zahlen-Cockpit › Dashboards je Abteilung | ohne Messung | leerer Zähler ist keine Entwarnung, auch auf Kacheln | ROT | `GfCockpit.jsx:291`, `:645`; `koordination/logic.js:1693/1696`: grüne 0 bzw. 0,00 € statt „nicht gemessen“. Fix-Bank grün, Schirm nach Deploy offen · Bank: rot (ad11ace5f, 7b82368df) → grün (Fix) · Schirm: offen (nach Deploy; auf Staging heute alles gemessen) | `fix/cockpit-k23-kachel-luecke` @ `2892a16e9` (Basis `fix/luecken-statistik` @ `7b82368df`) | 23-3 (angrenzend, K4) | GRÜN | offen |
| K23.17 | GF | Zahlen-Cockpit › Kachel Einsatzleitung | lesen | Zahl trägt den Namen dessen, was sie zählt | ROT | Schirm 30.10: „0 Schichten · nicht bestätigt: 36“; `GfCockpit.jsx:291` zählt `wirk.zaehlt` (`woche.js:933`). Fix-Bank grün, Schirm nach Deploy offen · Bank: rot (ad11ace5f, 7b82368df) → grün (Fix) · Schirm: rot vor Fix (390+1280); Nachspiel nach Deploy | `fix/cockpit-k23-kachel-luecke` @ `2892a16e9` (Basis `fix/luecken-statistik` @ `7b82368df`) | — | GRÜN | offen |

## Befunde

**K23.16 ROT — die Abteilungs-Kacheln machen aus „nicht gemessen“ eine grüne Null.**
- `src/modules/koordination/components/GfCockpit.jsx:291` übergibt `unbestaetigt: ub.badge || 0`, auch wenn die Woche fehlt oder noch lädt. Die Warteschlange im selben Calc (Z. 321) bekommt dafür richtig `undefined` und sagt „nicht gemessen“. Die Kachel zeigt dagegen „nicht bestätigt: 0“ in Grün.
- `src/modules/koordination/logic.js:1685–1696` (`abteilungsKacheln`, `num = +x || 0`) macht jede fehlende Zahl zu 0 und färbt sie `gruen`.
- `GfCockpit.jsx:644` (`c.haupt`) zeigt die Euro-Beträge der Kacheln (Kraftstoff, Fuhrpark, Verwaltung, Lohn, Statistiker) als „0,00 €“, obwohl `geldFehler` gesetzt ist. Die Gesamtlage darüber sagt für denselben Fall richtig „nicht gemessen“ (Z. 448).
- Bank: K23.16 (2 Fälle), heute rot.

**K23.17 ROT (Schirm, 30.10.) — „0 Schichten“ neben „nicht bestätigt: 36“ in derselben Woche.**
- `GfCockpit.jsx:291`: `schichten: computeWeek(week).schichten`. Dort zählen nur Einsätze mit `wirk.zaehlt`, nicht die geplanten (`src/lib/woche.js:917`, `opts.basis` nicht gesetzt).
- „nicht bestätigt“ zählt dagegen die geplanten Zeilen derselben Woche (`bestaetigung/hooks.js:150`).
- Die GF liest deshalb eine Woche ohne Schichten, die zugleich 36 unbestätigte Schichten hat. Bank K23.17 rot (geplante, unbestätigte Schichten → Kachel 0).

## Fragen an den Inhaber (FR, für STAND.md)

- K23.7 : À partir de combien de répétitions et sur quelle période un point devient-il « récurrent », et que doit-il en sortir au lieu d'un rappel de plus ? (recommandation : le même fait 3 fois en 4 semaines → une tâche au Teamleiter « problème d'organisation à régler »)
- K23.9 : Une tâche assignée doit-elle obligatoirement avoir une échéance, ou suffit-il d'afficher « ohne Termin » ? (recommandation : échéance obligatoire pour une tâche assignée à un autre service, facultative pour ses propres tâches)
- K23.13b : Les services doivent-ils pouvoir joindre des chiffres clés à leur rapport, et sous quelle forme ? (recommandation : les chiffres de la tuile du service joints automatiquement au rapport, sans saisie)

## Fragen an den Koordinator

- **K23.7:** Ab wann gilt ein Punkt als „wiederkehrend“ (wie oft, in welchem Zeitraum)? Und was soll dann statt einer weiteren Erinnerung entstehen, z. B. eine Aufgabe an den Teamleiter „organisatorisch klären“? Heute kennt der Digest keine Wiederholung.
- **K23.9:** „Ein Auftrag zur Bearbeitung braucht einen Verantwortlichen und einen Termin.“ Heute ist der Termin beim Zuweisen optional (`logic.js:149`). Die Aufgabe zeigt dann „ohne Termin“ (`todo/components/AufgabePanel.jsx:70`), und das Tutorial nennt es einen Fehler (`lib/tutorial/kapitel/chefin.js:70`). Soll der Termin beim Zuweisen Pflicht werden?

## Stand
- Bank: 21 grün, 3 rot (K23.16 ×2, K23.17), 2 todo (FRAGE). Fix-Zweig: 24 grün. Urteile: GRÜN K3-PRÜFER-B (#36 6525799063) und GRÜN K3-PRÜFER-J (Ausnahme 2×K3, #36 6526916522). Nächster Schritt: Train, Staging, Nachspiel am Schirm.
- Schirm (Staging, Konten p-rolle-chefin/-teamleiter, 390 px + 1280 px): 26 grün, 0 rot. Dazu kommt Beobachtung K23.17 (rot).
  Eine Testaufgabe „TEST-COCKPIT K23 Aufgabe …“ an die Materialwirtschaft wurde angelegt; nichts wurde gelöscht oder überschrieben.
  Skript: `scripts/cockpit-test/k23-schirm.mjs`. Die Fotos liegen außerhalb des Repos, Personennamen sind maskiert.
- Fix `fix/cockpit-k23-kachel-luecke` @ `2892a16e9`: Bank 24 grün. Nachbar-Lauf (koordination, statistik, n190, Szenarien 10/27b, n309): 1899 grün. eslint, `kontrollen --pruefen` und `db-manifest vergleich` ergeben Exit 0.
  - `leser-anker-poser` ⑬ ist **auf der Basis `7b82368df` schon rot** (data-anker 2 479 statt 2 481). Auf `ad11ace5f` ist er grün; mein Fix ändert das nicht. Gemeldet an K4-L-STATISTIK.
- Schirm Teil 2 (`scripts/cockpit-test/k23-schirm-rueckkopplung.mjs`, Konten p-rolle-material und p-rolle-chefin): 15 grün, 0 rot.
  - Geschrieben wurden nur eigene TEST-COCKPIT-Einträge: Fristvorschlag und Antwort an „TEST-COCKPIT K23 Aufgabe …“ sowie ein Bericht „TEST-COCKPIT K23 Bericht …“.
  - Dabei kam K23.13b als neue FRAGE hinzu.
