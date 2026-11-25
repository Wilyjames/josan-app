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
- **Eine Zustimmung für den ganzen Bildschirm:** alle Mikrofone hören auf dieselbe Zustimmung (gemeinsames Abonnement in `diktat.js`, dazu das `storage`-Ereignis anderer Tabs). Unter einem Feld zurückgezogen, ist sie überall zurückgezogen; „Diktieren“ fragt dann wieder. Antwortet der Motor „nicht_erlaubt“, kommt der Zustimmungsdialog zurück, mit dem Grund „Die Zustimmung zum Diktat auf diesem Gerät fehlt — bitte zuerst zustimmen.“
- **Fokus:** jeder Zustandswechsel aus einem Tippen gibt den Fokus an den nächsten Knopf („Zustimmen und diktieren“ → „Diktat beenden: {Feld}“ → „Diktieren: {Feld}“), nie an die Seite. Eine einzige, immer vorhandene Statusregion (`role="status"`) sagt Zustand und Grund an; der vorläufige Text wird gezeigt, nicht Wort für Wort angesagt.
- **Verlassen des Bildschirms:** die Diktat-Instanz wird mit `abort()` verworfen (nicht `stop()`), die Handler sofort freigegeben; danach kommt kein Text mehr an.
- Der vorläufige Text erscheint grau unter dem Feld; der endgültige wird ans Feld **angehängt** — es ist der Text der Person (kein „Vorschlag“), gespeichert wie eine Eingabe.
- **Kein Ton gesendet oder gespeichert**: die App öffnet das Mikrofon nie selbst (kein `getUserMedia`), nimmt nichts auf (kein `MediaRecorder`, kein `Blob`, kein `AudioContext`), schreibt keine Transkription in einen Speicher; einzige Speicherung: die Zustimmung.
- Grenze, nicht von der App prüfbar: ein Browser, der über `processLocally` falsche Angaben macht, liegt außerhalb der Reichweite der App.

## Datenschutz — von der Geschäftsführung zu erledigen

- **Art. 13:** Die Diktierfunktion verarbeitet Sprache nur auf dem Gerät; der Hinweis kann das in einer späteren Fassung erwähnen (eine neue Fassung ist eine Serveränderung, `tagesbericht_hinweis_fassung()`, nicht Teil von F4). F4 verwendet kein Sprachmodell.
- **Art. 28:** Für die Diktierfunktion fließen keine Daten an einen Dienstleister.

## Offen (Entscheid, nicht Code)

- Name des Zustimmungsschlüssels im `localStorage`: `tagesbericht:diktat` ist gleich dem Namen des `read_from`-Schlüssels (keine technische Kollision, aber verwechselbar). Ein eigener Name (`tagesbericht:diktat:zustimmung`) verlangt einen **zusätzlichen** Eintrag in `src/modules/diagnose/sammler.js` — vor dem Einschalten zu entscheiden.
- Sprache des Motors: sie folgt der Sprache des Bildschirms (`diktatSprache`), der Bericht ist standardmäßig deutsch — im Konzept zu bestätigen.
- „Zustimmung zurückziehen“ steht unter jedem Mikrofon; ein einziger Ort im Editor wäre ruhiger (Gestaltung, nicht Datenschutz).

## Beweise

`src/modules/tagesbericht/__tests__/josan-diktat.test.jsx` — ② „aucun son conservé“ (Quellen: kein Mikrofon, keine Aufnahme, nur die Zustimmung geschrieben; `processLocally` vor `start`) · ③ AUS byte-gleich, erstes Rendering ohne Mikrofon · ④ „Diktat fehlt ohne lokale Erkennung“ (7 Fälle + Gegenprobe 6 Mikrofone), „kein Mikrofon ohne Zustimmung“, „kein Ton gespeichert“ (kein `getUserMedia`, kein `MediaRecorder`, kein `fetch`; im Speicher nur Zustimmung und der bisherige Text-Entwurf), Instanz ohne `processLocally` startet nie; „R1“ eine Zustimmung für alle Mikrofone, „R2“ Fokus, „R3“ `abort()` beim Verwerfen. Styles: `styles.test.js` ⑪.

## Vor dem Einschalten

1. Durchsicht durch eine zweite Instanz, nicht den Autor (Verdict M8.ctrl k97p; R1–R3 in r2 behoben); Sichtprüfung auf einem echten Gerät (Chrome mit installiertem Sprachpaket de-DE; ohne Paket: kein Knopf).
2. Code in Produktion; dann:

```sql
update public.app_config set value = value || '{"tagesbericht:diktat":"an"}'::jsonb where key = 'read_from';
```

## Rückweg

Wert `"aus"`: kein Mikrofon mehr; die Zustimmung bleibt nur auf den Geräten (wirkungslos), diktierte Texte sind Texte der Person und bleiben.
