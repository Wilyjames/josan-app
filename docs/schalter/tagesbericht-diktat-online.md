# tagesbericht:diktat_online

**Schlüssel:** `app_config.read_from["tagesbericht:diktat_online"]` — nur der Wert `"an"` schaltet ein; fehlend, `"aus"` oder jeder andere Wert = **AUS** (Auslieferung: **AUS**). Wirkt nur zusammen mit `read_from["tagesbericht:modul"] = "an"` **und** `read_from["tagesbericht:diktat"] = "an"`.
**Art:** **Client-Schlüssel** (wie `tagesbericht:diktat`: nur diese Fiche, kein Eintrag in `ETAT-CIBLE.json`). Keine Migration, keine RPC, kein neues Recht, nichts auf dem Server gespeichert.
**Leser:** `src/modules/tagesbericht/schalter.js` → `tagesberichtDiktatOnlineAn()`; `diktatOnline.js` → `teamZustimmung()`; `components/DiktatKnopf.jsx` (`diktatOnlineSichtbar`, `DiktatFuer`, `DiktatOnlineZustimmungLeiste`), `diktatOnline.js`, `components/TagEditor.jsx`.

## Entscheid

**Entscheid der Geschäftsführung vom 27.11.2026**, in Kenntnis der Folgen: „ein Mikrofon überall sichtbar“, auch dort, wo der Browser keine Erkennung **auf dem Gerät** anbietet (Chrome und Edge am PC). Dann läuft die Erkennung **online beim Anbieter des Browsers**: das Audio wird von **Google (Chrome)** bzw. **Microsoft (Edge)** verarbeitet. **Josan speichert nichts**: keine Aufnahme, kein Ton, keine Transkription auf dem Server; Josan stellt **keine eigene Netzanfrage** für das Diktat. Nur der Text, den die Person übernimmt, wird wie eine Eingabe gespeichert.

**Zustimmung im Team erteilt (Entscheidung der Geschäftsleitung, 27.11.2026) — kein Dialog pro Person.** Die Zustimmung wurde für das ganze Team auf Unternehmensebene gegeben. Unter diesem Schlüssel gilt sie daher als erteilt (`teamZustimmung()`): kein Zustimmungsdialog vor dem ersten Diktat (weder online noch auf dem Gerät), keine Widerrufs-Leiste.

## AUS

Alles wie mit `tagesbericht:diktat` allein (Fiche `tagesbericht-diktat.md`): Mikrofon nur bei Erkennung auf dem Gerät, **byte-gleich** (Bank `diktat-online.test.jsx` ③, `josan-diktat.test.jsx` ③ und ④ „Zustimmung im Team“, die `*-aus-empreintes`-Bänke).

## AN (drei Schlüssel `"an"`)

- **Mikrofon in jedem Schreibfeld des Moduls**, sobald der Browser `SpeechRecognition` oder `webkitSpeechRecognition` kennt (nur Lesen der Eigenschaft, **keine Sonde**, kein Objekt beim Laden). Ohne API (z. B. Firefox): kein Mikrofon, nichts bricht.
- **Beim Klick** (nie beim Laden): ist die Erkennung auf dem Gerät bereit (`available(...) === "available"`), wird **sie** benutzt (bevorzugt). Sonst: Online-Erkennung des Browsers, **ohne** `processLocally`, `lang = "de-DE"`, `interimResults` für die Vorschau, `continuous = false` (Ende nach Stille oder Klick).
- **Zustimmung im Team, kein Dialog pro Person** (Entscheidung der Geschäftsleitung, 27.11.2026): der erste Klick auf das Mikrofon startet das Diktat direkt — kein „Einverstanden“ / „Abbrechen“, auch kein „Zustimmen und diktieren“ für die Erkennung auf dem Gerät. Es wird nichts im `localStorage` geschrieben.
- **Keine Widerrufs-Leiste:** weder „Zustimmung zurückziehen“ noch „Zustimmung zum Diktat über den Browser widerrufen“ in „Mein Tagesbericht“. Rückweg: Schlüssel auf `"aus"` (siehe unten).
- Nur bei **AUS** (Diktat nur auf dem Gerät, `tagesbericht:diktat` allein) gilt weiter die Zustimmung pro Gerät (`localStorage["tagesbericht:diktat"] = "ja"`, Fiche `tagesbericht-diktat.md`), unverändert.
- **Verhalten wie bisher:** der Text wird **an der Cursorposition** eingefügt (wie eine Eingabe), **kein automatisches Senden** des Berichts, Ende per Klick oder nach Stille. Während des Zuhörens ist das Mikrofon **rot und pulsiert** (`tb-diktat-knopf--hoert`; bei „Bewegung reduzieren“ ohne Pulsieren). Fehler (Mikrofon gesperrt, keine Verbindung, …) stehen in **einer klaren Zeile** (`data-art="fehler"`).
- **Telefon:** Chrome Android und iOS Safari (ab 14.5) haben `webkitSpeechRecognition`: Mikrofon als 44-px-Knopf **unter** dem Feld (im Fluss, überdeckt keinen Text, bleibt mit offener Tastatur erreichbar). Ohne API (Firefox mobil): kein Mikrofon — die Tastatur des Telefons hat ihre eigene Mikrofontaste.

## Felder mit Mikrofon (Schlüssel AN)

Erledigt / Geplant / Zielbezug jeder Aufgabe und das Tages-Geplant (Kompakt) — `TagEditor`/`ThemaKarte`; Dialog: „Korrigieren“, „Rückmeldung“ / „Deine Antwort“ (`DialogFaden`), „Worum geht's? (freiwillig)“ (Notiz an die GF) und „Notiz (freiwillig)“ der Weitergabe (`DialogGesten`); Übergabe-Notiz und Rückgabe-Notiz (`UebergabeNotiz`); „Meine Punkte“ und „Stellungnahme“ (`MeinZielgespraech`); Leitung: „Warum“, „Beschreibung“, „Meilensteine“ (`ZieleTeam`), „Beschreibung“, „Meilensteine“, „Vereinbarungen“ (`ZielgespraecheTeam`), „Beschreibung“ eines Auftrags (`AuftraegeLeitung`), „Grund“ einer Ablehnung (`LernVorschlaege`).

## Datenschutz — von der Geschäftsführung zu erledigen

- **Art. 13:** der Hinweis sollte das Online-Diktat und den Anbieter des Browsers nennen (neue Fassung = Serveränderung, nicht Teil dieses Lots).
- **Art. 28 / 44:** das Audio geht an den Anbieter des Browsers (Google, Microsoft), nicht an Josan; die Bewertung liegt bei der GF (Entscheid 27.11.2026).

## Beweise

`src/modules/tagesbericht/__tests__/diktat-online.test.jsx` — ① `textEinsetzen`, `diktatWeg` (lokal bevorzugt / online / null), `onlineDiktieren` (eigene Zustimmung, nie `processLocally`, de-DE, interimResults), Schlüssel nur mit drei „an“ · ② keine Aufnahme, keine Anfrage, einzige neue Schreibstelle die Zustimmung, keine Sonde in Effekten · ③ AUS byte-gleich, `DiktatFuer` stumm ohne Schlüssel oder API · ① `teamZustimmung()` nur mit drei „an“, Option `team` öffnet beide Erkenner ohne gespeicherte Zustimmung · ④ Zustimmung im Team: erster Klick startet direkt (kein Dialog, keine Leiste, nichts gespeichert, Start ohne processLocally, rotes Mikrofon, Text im Feld), Schlüssel AUS: Komponente mit dem Dialog von gestern, Fehlerzeile „Keine Internetverbindung“, Einfügen am Cursor im DOM-Feld, lokal bereit → lokaler Weg direkt ohne Dialog, keine API → kein Mikrofon, Schlüssel AUS → nichts.

## Einschalten

Nach Durchsicht und Sichtprüfung auf einem echten Gerät (Chrome PC, Edge PC, Chrome Android, iOS Safari):

```sql
update public.app_config set value = value || '{"tagesbericht:diktat_online":"an"}'::jsonb where key = 'read_from';
```

## Rückweg

Wert `"aus"`: zurück zum Diktat nur auf dem Gerät, mit der Zustimmung pro Gerät von gestern (Dialog und „Zustimmung zurückziehen“ wieder da); früher gespeicherte Zustimmungen bleiben nur auf den Geräten; diktierte Texte sind Texte der Person und bleiben.
