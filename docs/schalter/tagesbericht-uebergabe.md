# tagesbericht:uebergabe

**Schlüssel:** `app_config.read_from["tagesbericht:uebergabe"]` — nur der Wert `"an"` schaltet ein; fehlend, `"aus"` oder jeder andere Wert = **AUS**. Wirkt nur zusammen mit `read_from["tagesbericht:modul"] = "an"` (`docs/schalter/tagesbericht-modul.md`) **und** `read_from["tagesbericht:vertretung"] = "an"` (`docs/schalter/tagesbericht-vertretung.md`, Stufe D1): fehlt einer der drei, ist alles AUS.
**Leser:**
- Server, D4: `public.tagesbericht_uebergabe_an()` (Migration `supabase/migrations/20261125320000_tagesbericht_uebergabe.sql`), über `public.tagesbericht_uebergabe_konto()` (nach `tagesbericht_vertretung_konto()` von D1) gelesen von `tagesbericht_uebergabe_lesen` und `tagesbericht_uebergabe_schreiben`; dazu der **echte** Lauf des Jobs `tagesbericht_uebergabe_glocken(true)` (der Probelauf braucht keinen Schlüssel).
- Client: `src/modules/tagesbericht/schalter.js` (`tagesberichtUebergabeAn()` = Modul **und** `tagesbericht:vertretung` **und** `tagesbericht:uebergabe`) → `components/UebergabeNotiz.jsx`, eingehängt von `components/MeinTagesbericht.jsx` (nur für sich selbst, nie beim Lesen eines anderen Berichts). D3 („Meine Vertretung“, Block „Funktion zu vertreten“) hängt die Komponente bei der Integration an ihrer Stelle ein.
**Eintrag:** `docs/schalter/ETAT-CIBLE.json`.
**Rückweg komplett (nie von selbst gespielt):** `supabase/rollback/20261125320000_tagesbericht_uebergabe_inverse.sql`.
**Vertrag für den Client:** `docs/tagesbericht/VERTRAG-STUFE-A.md` §2 quinquies (und §D von D1).

## Stand bei der Lieferung

- Im Repository: der Schlüssel steht in KEINER Migration und in keinem Seed → jede frische Datenbank ist **AUS**.
- **Die Migration verlangt D1** (`20261125200000_tagesbericht_vertretung`) **und A+3** (`20261125310000_tagesbericht_dsgvo_etapes`, TB.2): ohne `tagesbericht_traeger_am(text, date)` / `tagesbericht_fenster` bzw. ohne `tagesbericht_stufen_schwaerzen` bricht sie am Anfang ab (nichts wird gesetzt). Reihenfolge der Setzung: D1 → B (220000) → E (240000) → A+3 (310000) → D4 (320000). D4 baut Auskunft und Aufbewahrung auf den Körpern von A+3 auf (nichts von A+3 geht verloren); der Rückweg stellt die Körper von A+3 Byte für Byte wieder her.
- **Bei der Setzung bleibt er AUS.** `ETAT-CIBLE.json` steht auf `null`; setzt M8 ausdrücklich `"aus"`, wird die Zeile im selben Zug auf `"aus"` gestellt.
- **Einschaltwert `"an"`** — erst wenn `tagesbericht:vertretung` an ist, nach der Durchsicht k97p (M8.ersatz-m3) und der Bildprobe TB.2 (360 / 390 px, hell und dunkel).

## Warum

Konzept TB.2 v7 §4 D („Übergabe … liée à une fenêtre“), Achse T3 §2.3, Auftrag M8.ctrl (Bus fzy6): wer abwesend ist, hinterlässt der Vertretung eine kurze Notiz je Funktion; die Vertretung wird am Morgen erinnert, die Leitung erfährt, welche Funktion in den nächsten Werktagen niemand trägt. Ein eigener Schalter, unabhängig von D1.

## AUS (Schlüssel fehlt, `"aus"` oder ein anderer Wert)

- `tagesbericht_uebergabe_lesen` und `tagesbericht_uebergabe_schreiben` lehnen ab (`42501` „Übergabe-Funktionen sind ausgeschaltet“, oder vorher die Absage von D1 / des Moduls); nichts wird gelesen oder geschrieben.
- Der Job `tagesbericht_uebergabe_glocken(true)` lehnt ab (`42501`), keine Glocke wird geschrieben oder zurückgezogen; der Probelauf (Standard) gibt nur Zahlen.
- `tagesbericht_auskunft`: für eine Person ohne Notiz das JSON von A+3, Byte für Byte.
- Client: „Mein Tagesbericht“ wie gestern — dieselben Bytes (Bank `uebergabe-notiz.test.jsx` ①), keine Anfrage an den Server.

## AN (alle drei Schlüssel `"an"`)

- **Notiz:** die Inhaberin / der Inhaber schreibt zu einem **eigenen** Abwesenheitsfenster (D1) je Funktion, die sie/er in diesem Fenster hält (haupt), **eine** Notiz: höchstens **500 Zeichen**, reiner Text (kein HTML, keine Steuerzeichen außer Zeilenumbruch und Tab). Bildschirm mit festem Hinweis: „Bitte keinen Grund der Abwesenheit angeben.“ Kein Feld für einen Grund — es gibt keine Spalte dafür.
- **Ändern:** Version + 1, Spur `{ art:"text_geaendert", am, durch:"selbst" }` — nie der alte Text. Veraltete Version: `PT409` („Ein anderes Gerät war schneller — bitte neu laden“; nie `40001`).
- **Archivieren / Schwärzen:** die Inhaberin / der Inhaber, oder die Leitung (`sonder.vollzugriff`: Geschäftsführung und Administrator). Schwärzen (Art. 17) = Text auf null **und** archiviert, Spur `durch:"leitung"` bzw. `"selbst"`. **Nie gelöscht** (außer Aufbewahrung, s. u.). Die Leitung schreibt keinen Text.
- **Wer liest:** die Inhaberin / der Inhaber; die **Vertretung, die die Funktion an diesem Tag trägt** (`tagesbericht_traeger_am` von D1, Tag für Tag, im Fenster ∩ [heute − 7 ; heute + 55] — 62 Tage, die Lesegrenze von D1), mit genau diesen Tagen; die Leitung alle aktiven Notizen. **Nie der Teamleiter** (ein Büro-Konto liest nur, was es selbst trägt). Ein Fenster „bis auf Weiteres“ hat kein Rückkehr-Ereignis: die Notiz bleibt lesbar, solange das Fenster offen ist, aber nur für die Tage in der Grenze, die eine Vertretung trägt.
- **Nicht-Weitergabe:** die Vertretung bekommt Funktion, Text und ihre Tage — nie das Fenster (von/bis), die Kennung oder den Namen der Inhaberin / des Inhabers, einen Status, die `quelle` oder das Datum der Eintragung.
- **Glocken** (Job `tagesbericht_uebergabe_glocken(p_ausfuehren)`, nur `service_role`; Probelauf ist Standard):
  - die Vertretung, die die Funktion **heute** (Werktag RP) trägt: „Funktion X heute zu vertreten“ (`typ` `tagesbericht_vertretung`, Ziel „Mein Tagesbericht“);
  - jedes aktive Konto der Leitung: je Funktion und Werktag `ungedeckt` (in Kraft, Werktag, auch Konflikt) in den **3 Werktagen ab heute**: „Funktion X am TT.MM. ungedeckt“ (`typ` `tagesbericht_ungedeckt`, Ziel „Tagesberichte · Team“);
  - `quelle_id` fest je (Funktion, Tag): `tagesbericht:vertretung:<funktion>:<tag>`, `tagesbericht:ungedeckt:<funktion>:<tag>`; über die bestehende `notification_upsert` (nur wenn vorhanden);
  - wird ein Tag (heute oder später) wieder gedeckt oder wechselt die Vertretung, wird die Glocke **zurückgezogen** (`zurueckgezogen_am`, wie `glocke_zurueckziehen`), nie gelöscht; wird er wieder ungedeckt, lebt sie mit „erneut gemeldet …“ wieder auf (die Sperre gegen Wiederauferstehung, `glocke:keine_auferstehung_1064`, lässt nur einen geänderten Inhalt durch);
  - **kein Personenname** in Titel oder Text, nur der Name der Funktion.
- **Auskunft (Art. 15 / 20):** `tagesbericht_auskunft()` (Übersicht) = die Auskunft von A+3 (Abschnitte dialog, ziele, vertretung mit Fenstern und „Kann nicht“, je unter ihrem Schlüssel) und zusätzlich `uebergaben` (mit `korrekturen`, ohne alte Texte) — nur wenn es eine Notiz gibt.
- **Aufbewahrung (Q5):** `tagesbericht_aufbewahrung_purgen` (Körper von A+3, 12 Tabellen) führt `tagesbericht_uebergaben` als 13. Tabelle der geschlossenen Liste, gelöscht VOR `tagesbericht_fenster` (Fremdschlüssel ohne ON DELETE): eine Notiz ist fällig, wenn der letzte Tag ihres Fensters (`bis`, sonst der Tag der Archivierung des Fensters) vor der Grenze liegt; ein offenes, lebendes Fenster behält seine Notizen. Gleiche Regeln (Probelauf, Schlüssel `tagesbericht:aufbewahrung_loeschen`, Zählung vorher / nachher, `P0001`).
- **Lohn: kein Bezug** (P2, P6 = NEIN). Keine Tabelle, keine Funktion von Lohn, Urlaub, Abwesenheit (HR-Modul), Zeitbefund oder Stundenzettel. Die Fenster sind die des Tagesberichts (D1). **Kein neues Recht**, keine Zeile in `event_log` oder `app_state`.

## Beweise

- `src/modules/tagesbericht/__tests__/uebergabe-pglite.test.js` — ⓪ ohne D1, ohne A+3 (Garden), echte Kette als Fixtures (D1 `9cb200f70358`, B `13c71ade897f`, E `30f836685707`, A+3 `b9758599b121`), ① AUS / 42501, ② anon / Mitarbeiter / inaktiv, ③ Schreiben, Wiederholung, Version, `PT409`, ④ Absagen, ⑤ wer liest (Tag für Tag, „Kann nicht“, Leitung, nie Teamleiter, offenes Fenster), ⑥ Nicht-Weitergabe, ⑦ Archivieren / Schwärzen, kein DELETE, ⑧ Glocken, ⑨ Auskunft = A+3 + uebergaben, ⑩ Aufbewahrung (A+3 + Notizen, Notizen vor Fenstern), ⑪ kein `40001` (Wortlaut 532 ⑪), Rechte, kein `event_log` / `app_state`, keine Lohn-Tabelle, ⑫ Hin / Rück (Byte für Byte) / Wieder-hin.
- `src/modules/tagesbericht/__tests__/uebergabe-notiz.test.jsx` — AUS = Bytes von gestern, Bildschirm, Verhalten, Tür, Regeln.
- `src/modules/tagesbericht/__tests__/styles.test.js` ⑪ — §28: Klassen, Kontrast hell / dunkel, 44 px, 360 px.

## Vor dem Einschalten

1. D1, B, E und A+3 gesetzt (`20261125200000`, `220000`, `240000`, `310000`), dann `20261125320000` auf Staging, dann Produktion (M8 allein). Durchsicht k97p M8.ersatz-m3 (Migration und Inverse; Nicht-Weitergabe; Glocken; Auskunft und Aufbewahrung Byte für Byte).
2. Code in Produktion (Client D4; D3 hängt `UebergabeNotiz` ein).
3. Schalter EIN (nach `tagesbericht:vertretung`):

```sql
update public.app_config set value = value || '{"tagesbericht:uebergabe":"an"}'::jsonb where key = 'read_from';
```

4. Sonde (`docs/schalter/sonde-etat-cible.sql`) und `ETAT-CIBLE.json` im selben Zug auf `"an"`.
5. **Glocken-Job (eigener Akt von M8, nicht in der Migration):** zuerst Probelauf lesen (`select public.tagesbericht_uebergabe_glocken();`), dann planen — Vorschlag: werktags morgens 06:37 Europe/Berlin, außerhalb der vollen Stunde, danach stündlich bis 17 Uhr, damit ein Wechsel („Kann nicht“, neues Fenster) die Glocken nachzieht:

```sql
select cron.schedule('tagesbericht-uebergabe-glocken', '37 5-16 * * 1-5', $$select public.tagesbericht_uebergabe_glocken(true)$$);
```

   (UTC; im Sommer eine Stunde früher prüfen.) Beobachtung: PostgREST `tagesbericht_uebergabe_lesen`, `tagesbericht_uebergabe_schreiben`: 200 gut; 42501 Recht / AUS; 22023 Eingabe; PT409 neu laden.

## Zurück

```sql
update public.app_config set value = value || '{"tagesbericht:uebergabe":"aus"}'::jsonb where key = 'read_from';
select cron.unschedule('tagesbericht-uebergabe-glocken');   -- falls geplant
```

Notizen bleiben (archiviert, nie gelöscht außer Aufbewahrung); bereits gesendete Glocken bleiben in der Glocke. Beim Wiedereinschalten gilt alles wieder.
