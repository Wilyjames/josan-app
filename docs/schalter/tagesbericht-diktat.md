# tagesbericht:diktat

**Schlüssel:** `app_config.read_from["tagesbericht:diktat"]` — nur der Wert `"an"` schaltet ein; fehlend, `"aus"` oder jeder andere Wert = **AUS**. Wirkt nur zusammen mit `read_from["tagesbericht:modul"] = "an"`.
**Art:** **Client-Schlüssel** (Entscheid M4 vom 14.11: nur diese Fiche, **kein** Eintrag in `ETAT-CIBLE.json`, das nur von Migrationen gelesene Schlüssel führt). Keine Migration, keine RPC, kein neues Recht.
**Leser:** `src/modules/tagesbericht/schalter.js` → `tagesberichtDiktatAn()`; `components/TagEditor.jsx`, `components/DiktatKnopf.jsx`, `diktat.js`.
**Konzept:** `TAGESBERICHT-CONCEPT-v7.md` §4 „F2+“ (Diktat: Mikrofon nur bei Erkennung **auf dem Gerät**, eigene Zustimmung, kein Ton gesendet oder gespeichert), Lot F4; Achse T5 §2.4; Entscheid TB.2 „Diktat nur auf dem Gerät“.

## AUS

„Mein Tagesbericht“ wie gestern, **byte-gleich** (Bank `josan-diktat.test.jsx` ③). Kein Mikrofon.

## AN (`"an"`, und `tagesbericht:modul` = `"an"`)

- Ein Knopf **„Diktieren“** unter jedem Feld der eigenen Eingabe — **nur** wenn der Browser die Spracherkennung **auf dem Gerät** anbietet: `SpeechRecognition.available({ langs: ["de-DE"], processLocally: true })` antwortet `"available"` **und** die Instanz nimmt `processLocally = true` an. Sonst (keine API, `"downloadable"`, `"downloading"`, `"unavailable"`, Fehler): **kein Knopf**, keine Erklärung, kein Ausweichen auf den Online-Dienst des Browsers. Nie in der Leseansicht der GF.
- `processLocally = true` wird **vor** `start()` gesetzt und geprüft; eine Instanz, die es nicht behält, startet nie.
- **Eigene Zustimmung** pro Gerät, widerrufbar: `localStorage["tagesbericht:diktat"] = "ja"` (nicht die Zustimmung der Josan-Stimme `josan:assistent:stimme`: anderer Zweck, anderer Inhalt). Text: „Die Spracherkennung läuft nur auf diesem Gerät. Es wird kein Ton gespeichert oder gesendet.“ — „Zustimmen und diktieren“ / „Abbrechen“; danach „Zustimmung zurückziehen“.
- Der vorläufige Text erscheint grau unter dem Feld; der endgültige wird ans Feld **angehängt** — es ist der Text der Person (kein „Vorschlag“), gespeichert wie eine Eingabe.
- **Kein Ton gesendet oder gespeichert**: die App öffnet das Mikrofon nie selbst (kein `getUserMedia`), nimmt nichts auf (kein `MediaRecorder`, kein `Blob`, kein `AudioContext`), schreibt keine Transkription in einen Speicher; einzige Speicherung: die Zustimmung.
- Grenze, nicht von der App prüfbar: ein Browser, der über `processLocally` falsche Angaben macht, liegt außerhalb der Reichweite der App.

## Datenschutz — von der Geschäftsführung zu erledigen

- **Art. 13:** Die Diktierfunktion verarbeitet Sprache nur auf dem Gerät; der Hinweis kann das in einer späteren Fassung erwähnen (eine neue Fassung ist eine Serveränderung, `tagesbericht_hinweis_fassung()`, nicht Teil von F4). Das **verwendete Sprachmodell des Hauses** (für Josan) ist im Absatz „KI“ von der GF **in der App** einzutragen.
- **Art. 28:** Für die Diktierfunktion fließen keine Daten an einen Dienstleister; den Vertrag mit dem Anbieter des Modells (Josan) prüft die GF.

## Beweise

`src/modules/tagesbericht/__tests__/josan-diktat.test.jsx` — ② „aucun son conservé“ (Quellen: kein Mikrofon, keine Aufnahme, nur die Zustimmung geschrieben; `processLocally` vor `start`) · ③ AUS byte-gleich, erstes Rendering ohne Mikrofon · ④ „Diktat fehlt ohne lokale Erkennung“ (7 Fälle + Gegenprobe 6 Mikrofone), „kein Mikrofon ohne Zustimmung“, „kein Ton gespeichert“ (kein `getUserMedia`, kein `MediaRecorder`, kein `fetch`; im Speicher nur Zustimmung und der bisherige Text-Entwurf), Instanz ohne `processLocally` startet nie. Styles: `styles.test.js` ⑨.

## Vor dem Einschalten

1. Durchsicht M8.ersatz-m3; Sichtprüfung auf einem echten Gerät (Chrome mit installiertem Sprachpaket de-DE; ohne Paket: kein Knopf).
2. Code in Produktion; dann:

```sql
update public.app_config set value = value || '{"tagesbericht:diktat":"an"}'::jsonb where key = 'read_from';
```

## Rückweg

Wert `"aus"`: kein Mikrofon mehr; die Zustimmung bleibt nur auf den Geräten (wirkungslos), diktierte Texte sind Texte der Person und bleiben.
