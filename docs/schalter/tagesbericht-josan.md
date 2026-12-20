# tagesbericht:josan

**Schlüssel:** `app_config.read_from["tagesbericht:josan"]` — nur der Wert `"an"` schaltet ein; fehlend, `"aus"` oder jeder andere Wert = **AUS**. Wirkt nur zusammen mit `read_from["tagesbericht:modul"] = "an"` (`docs/schalter/tagesbericht-modul.md`): fehlt einer der beiden, ist alles AUS.
**Art:** **Client-Schlüssel** (Entscheid M4 vom 14.11: nur diese Fiche, **kein** Eintrag in `ETAT-CIBLE.json`, das ausschließlich von Migrationen gelesene Schlüssel führt — der Bank `src/__tests__/m2-t12/t12-etat-cible-pglite.test.js` verlangt genau das). Keine Migration, keine RPC, kein neues Recht.
**Leser:** `src/modules/tagesbericht/schalter.js` → `tagesberichtJosanAn()` (= `tagesberichtAn()` und `schalterAn("tagesbericht:josan")`), gelesen von `components/TagEditor.jsx`.
**Konzept:** `TAGESBERICHT-CONCEPT-v7.md` §0 Q7 („Die KI stört nicht“ — mit ihren Grenzen), §4 „F2+ · Brouillon et Josan“, Lot F3; Achse T5 §2.5.

## AUS (Schlüssel fehlt, `"aus"` oder anderer Wert, oder Modul AUS)

„Mein Tagesbericht“ wie gestern, **byte-gleich** (Bank `josan-diktat.test.jsx` ③: SHA-256 des Renderings von `af8d3264e4`). Keine Karte, kein Lesen des Auftragsbuchs.

## AN (`"an"`, und `tagesbericht:modul` = `"an"`)

- **Abendkarte „Josan · Dein Tag“** im eigenen Tag von **heute**, ab **16 Uhr** (Berlin), nur in der Eingabe (nie in der Leseansicht der GF), nie an Urlaub/Krank/Frei, nie an einem anderen Tag. Eingeklappt: es wird **nichts gelesen**, bis die Person „Vorschlag ansehen“ tippt. Keine Glocke, kein Push, nichts an die GF.
- Geöffnet liest sie Josans **Auftragsbuch** (das Josan schon führt, `lib/assistent/auftraege.js`, über `smart/speicher.js`, nur lesend) und zeigt im Zustand „Vorschlag – nicht gespeichert“:
  - „Heute erledigt“ — heute erledigte Aufträge (Titel), für **Erledigt**;
  - „Noch offen“ — offene Aufträge (Titel), für **Geplant**.
- **Josan schlägt vor, die Person entscheidet.** Pro Zeile wählt die Person die Aufgabe (JosanWahl) und tippt **„In den Tagesbericht“**: die Zeile wird an das Feld **angehängt** (nie überschrieben; schon vorhanden → nichts), und der Bildschirm der Person speichert sie auf dem üblichen Weg (Pause, dann die bestehende RPC `tagesbericht_tag_schreiben`). **Josan hat keine Schreibtür** zum Tagesbericht (Bank: Importprüfung von `josan.js` und `JosanAbendKarte.jsx`).
- **Status und Uhrzeiten setzt die KI nie**: ein Vorschlag besteht nur aus `{ feld: "erledigt" | "geplant", text }`.
- **Kein Text des Berichts geht an ein Sprachmodell.** F3 ruft das Modell des Hauses **gar nicht** auf: der Vorschlag entsteht Regel für Regel aus dem Auftragsbuch, ohne Modell (Entscheid: von Q7 erlaubt, aber nicht nötig — die engste Lösung). Keine Datei des Moduls importiert den KI-Pfad (Bank).
- **Keine Lohndaten**: ein Auftrag, dessen Titel Lohn/Gehalt/Entgelt/Vorschuss/Abrechnung/Urlaub/Abwesenheit/Krank/Zeitbefund/Stundenzettel/Überstunden … nennt (geschlossene Liste `PAIE_WOERTER` in `josan.js`), wird nie vorgeschlagen. Lohn- und Abwesenheits**wurzeln** (`PAIE_WURZELN`: urlaub, krank, krankheit, krankenstand, krankenschein, fehlzeit, arbeitsunfähig, lohn, gehalt, abrechnung, vorschuss, zeitbefund, stundenzettel, entgelt, abwesenheit, überstunden …) werden **überall im Wort** gesucht, Komposita eingeschlossen („Resturlaub“, „Sonderurlaub“, „Krankheitstage“, „Nettolohn“, „Tourabrechnung“); „netto“/„brutto“ nur als ganzes Wort („Nettogewicht“ bleibt vorschlagbar); „AU“ in Großbuchstaben als Wort („AU-Bescheinigung“). **Benannte Ausnahme** `PAIE_AUSNAHMEN`: „Krankenhaus“ („Krankenhausfahrt“ bleibt vorschlagbar) — der übrige Titel wird trotzdem geprüft (Gegenprüfung gmc8). Keine Tabelle oder Funktion von Lohn, Urlaub, Abwesenheit, Zeitbefund, Stundenzettel wird gelesen.
- Eine reine Abfrage (Auftrag `stufe: "zeigen"`, „zeig den Wochenplan“ — entsteht schon erledigt) ist keine Arbeit und wird **nie** als „Heute erledigt“ vorgeschlagen.
- Grenze: ein Auftragstitel kann eine Kollegin oder einen Kollegen nennen (Daten Dritter); gefiltert werden nur Lohnwörter — die Person sieht die Zeile und entscheidet allein.
- „In den Tagesbericht“ ist gesperrt, solange keine Aufgabe gewählt ist, und sagt warum (`title` „Zuerst die Aufgabe wählen“, Regel S38). Nach dem Tippen erhält „Übernommen …“ den Fokus.
- Ist der Bildschirm vor 16 Uhr offen, erscheint die Karte um 16 Uhr von selbst (ein Zeitgeber), ohne Tippen.
- Nicht gelesenes Auftragsbuch → „Josans Auftragsbuch wurde nicht gelesen.“ (nie „nichts erledigt“).

## Datenschutz — von der Geschäftsführung zu erledigen

- **Art. 13:** Der Datenschutzhinweis (`tagesbericht:datenschutz`, Absatz „KI“) muss das **verwendete Modell und seinen Anbieter nennen** — von der GF **in der App** einzutragen (nie im Repository). F3 selbst übermittelt nichts an ein Modell; der Hinweis bleibt dennoch vollständig, weil Josan im übrigen Haus das Modell des Hauses nutzen kann.
- **Art. 28:** Vertrag zur Auftragsverarbeitung mit dem Anbieter des Modells — **von der GF zu prüfen**.
- VVT (Art. 30): Eintrag „Tagesbericht · Vorschläge von Josan“ (Quelle: eigenes Auftragsbuch, nur auf Abruf, nichts gespeichert außer dem, was die Person übernimmt).

## Beweise

`src/modules/tagesbericht/__tests__/josan-diktat.test.jsx` — ① josan.js (heute/gestern/verworfen, Lohn nie, nur `{id, feld, text}`, drei Zustände, nie überschreiben, ab 16 Uhr, Schlüssel nur mit Modul) · ② Quellen (keine Schreibtür, kein KI-Import im Modul, keine Lohn-Importe) · ③ Rendering (AUS byte-gleich; Karte nur heute ab 16 Uhr, nie GF, nie Urlaub/Krank/Frei) · ④ Verhalten („Josan schreibt nie allein“, „In den Tagesbericht“ hängt an, Status/Von/Bis unverändert, kein Berichtstext an das Modell — `fetch` und KI-Pfad bleiben stumm; „R2“ Fokus) · ① „zeigen“, „Krankenhaus“ (benannte Ausnahme), „paie/absence“ (Wurzeln überall im Wort, Fälle gmc8). Styles: `styles.test.js` ⑪.

## Vor dem Einschalten

1. Durchsicht durch eine zweite Instanz, nicht den Autor (Verdict M8.ctrl k97p; B1, R1–R3 und die Nits in r2 behoben) — kein Lohnbezug: `josan.js` `PAIE_WOERTER`/`PAIE_STAEMME`.
2. GF: Modell/Anbieter im Hinweis (Art. 13) eingetragen; Art.-28-Vertrag geprüft.
3. Code in Produktion; dann:

```sql
update public.app_config set value = value || '{"tagesbericht:josan":"an"}'::jsonb where key = 'read_from';
```

## Rückweg

Wert `"aus"` (oder Schlüssel entfernen): die Karte verschwindet beim nächsten Lesen der Karte; was die Person übernommen hat, ist ihr Text und bleibt.
