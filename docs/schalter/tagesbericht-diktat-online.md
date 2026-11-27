# tagesbericht:diktat_online

**Schlüssel:** `app_config.read_from["tagesbericht:diktat_online"]` — nur der Wert `"an"` schaltet ein; fehlend, `"aus"` oder jeder andere Wert = **AUS** (Auslieferung: **AUS**). Wirkt nur zusammen mit `read_from["tagesbericht:modul"] = "an"` **und** `read_from["tagesbericht:diktat"] = "an"`.
**Art:** **Client-Schlüssel** (wie `tagesbericht:diktat`: nur diese Fiche, kein Eintrag in `ETAT-CIBLE.json`). Keine Migration, keine RPC, kein neues Recht, nichts auf dem Server gespeichert.
**Leser:** `src/modules/tagesbericht/schalter.js` → `tagesberichtDiktatOnlineAn()`; `components/DiktatKnopf.jsx` (`diktatOnlineSichtbar`, `DiktatFuer`, `DiktatOnlineZustimmungLeiste`), `diktatOnline.js`, `components/TagEditor.jsx`.

## Entscheid

**Entscheid der Geschäftsführung vom 27.11.2026**, in Kenntnis der Folgen: „ein Mikrofon überall sichtbar“, auch dort, wo der Browser keine Erkennung **auf dem Gerät** anbietet (Chrome und Edge am PC). Dann läuft die Erkennung **online beim Anbieter des Browsers**: das Audio wird von **Google (Chrome)** bzw. **Microsoft (Edge)** verarbeitet. **Josan speichert nichts**: keine Aufnahme, kein Ton, keine Transkription auf dem Server; Josan stellt **keine eigene Netzanfrage** für das Diktat. Nur der Text, den die Person übernimmt, wird wie eine Eingabe gespeichert.

## AUS

Alles wie mit `tagesbericht:diktat` allein (Fiche `tagesbericht-diktat.md`): Mikrofon nur bei Erkennung auf dem Gerät, **byte-gleich** (Bank `diktat-online.test.jsx` ③, `josan-diktat.test.jsx` ③, die `*-aus-empreintes`-Bänke).

## AN (drei Schlüssel `"an"`)

- **Mikrofon in jedem Schreibfeld des Moduls**, sobald der Browser `SpeechRecognition` oder `webkitSpeechRecognition` kennt (nur Lesen der Eigenschaft, **keine Sonde**, kein Objekt beim Laden). Ohne API (z. B. Firefox): kein Mikrofon, nichts bricht.
- **Beim Klick** (nie beim Laden): ist die Erkennung auf dem Gerät bereit (`available(...) === "available"`), wird **sie** benutzt (bevorzugt, mit der bisherigen Zustimmung `tagesbericht:diktat`). Sonst: Online-Erkennung des Browsers, **ohne** `processLocally`, `lang = "de-DE"`, `interimResults` für die Vorschau, `continuous = false` (Ende nach Stille oder Klick).
- **Eigene Zustimmung pro Person und Gerät**, Pflicht vor der ersten Online-Aufnahme: `localStorage["tagesbericht:diktat_online"] = "ja"`. Text: „Diktat über den Browser: Ihre Sprache wird zur Erkennung an den Anbieter Ihres Browsers (z. B. Google bei Chrome, Microsoft bei Edge) übertragen. Josan speichert keine Aufnahme — nur den Text, den Sie übernehmen. Sie können das jederzeit hier widerrufen.“ — „Einverstanden“ / „Abbrechen“. Ohne Zustimmung wird kein Erkennungsobjekt erzeugt, kein Ton gesendet. Die Zustimmung zum Diktat auf dem Gerät gilt **nicht** dafür.
- **Widerruf:** „Zustimmung zum Diktat über den Browser widerrufen“, einmal pro Bildschirm in „Mein Tagesbericht“ (neben „Zustimmung zurückziehen“); danach fragt jedes „Diktieren“ wieder.
- **Verhalten wie bisher:** der Text wird **an der Cursorposition** eingefügt (wie eine Eingabe), **kein automatisches Senden** des Berichts, Ende per Klick oder nach Stille. Während des Zuhörens ist das Mikrofon **rot und pulsiert** (`tb-diktat-knopf--hoert`; bei „Bewegung reduzieren“ ohne Pulsieren). Fehler (Mikrofon gesperrt, keine Verbindung, …) stehen in **einer klaren Zeile** (`data-art="fehler"`).
- **Telefon:** Chrome Android und iOS Safari (ab 14.5) haben `webkitSpeechRecognition`: Mikrofon als 44-px-Knopf **unter** dem Feld (im Fluss, überdeckt keinen Text, bleibt mit offener Tastatur erreichbar). Ohne API (Firefox mobil): kein Mikrofon — die Tastatur des Telefons hat ihre eigene Mikrofontaste.

## Felder mit Mikrofon (Schlüssel AN)

Erledigt / Geplant / Zielbezug jeder Aufgabe und das Tages-Geplant (Kompakt) — `TagEditor`/`ThemaKarte`; Dialog: „Korrigieren“, „Rückmeldung“ / „Deine Antwort“ (`DialogFaden`), „Worum geht's? (freiwillig)“ (Notiz an die GF) und „Notiz (freiwillig)“ der Weitergabe (`DialogGesten`); Übergabe-Notiz und Rückgabe-Notiz (`UebergabeNotiz`); „Meine Punkte“ und „Stellungnahme“ (`MeinZielgespraech`); Leitung: „Warum“, „Beschreibung“, „Meilensteine“ (`ZieleTeam`), „Beschreibung“, „Meilensteine“, „Vereinbarungen“ (`ZielgespraecheTeam`), „Beschreibung“ eines Auftrags (`AuftraegeLeitung`), „Grund“ einer Ablehnung (`LernVorschlaege`).

## Datenschutz — von der Geschäftsführung zu erledigen

- **Art. 13:** der Hinweis sollte das Online-Diktat und den Anbieter des Browsers nennen (neue Fassung = Serveränderung, nicht Teil dieses Lots).
- **Art. 28 / 44:** das Audio geht an den Anbieter des Browsers (Google, Microsoft), nicht an Josan; die Bewertung liegt bei der GF (Entscheid 27.11.2026).

## Beweise

`src/modules/tagesbericht/__tests__/diktat-online.test.jsx` — ① `textEinsetzen`, `diktatWeg` (lokal bevorzugt / online / null), `onlineDiktieren` (eigene Zustimmung, nie `processLocally`, de-DE, interimResults), Schlüssel nur mit drei „an“ · ② keine Aufnahme, keine Anfrage, einzige neue Schreibstelle die Zustimmung, keine Sonde in Effekten · ③ AUS byte-gleich, `DiktatFuer` stumm ohne Schlüssel oder API · ④ online ohne Zustimmung (Dialog, nichts startet), mit Zustimmung (Start ohne processLocally, rotes Mikrofon, Text im Feld, Widerruf), Fehlerzeile „Keine Internetverbindung“, Einfügen am Cursor im DOM-Feld, lokal bereit → lokaler Weg, keine API → kein Mikrofon, Schlüssel AUS → nichts.

## Einschalten

Nach Durchsicht und Sichtprüfung auf einem echten Gerät (Chrome PC, Edge PC, Chrome Android, iOS Safari):

```sql
update public.app_config set value = value || '{"tagesbericht:diktat_online":"an"}'::jsonb where key = 'read_from';
```

## Rückweg

Wert `"aus"`: zurück zum Diktat nur auf dem Gerät; die Zustimmungen bleiben nur auf den Geräten (wirkungslos); diktierte Texte sind Texte der Person und bleiben.
