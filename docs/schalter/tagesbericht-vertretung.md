# tagesbericht:vertretung

**Schlüssel:** `app_config.read_from["tagesbericht:vertretung"]` — nur der Wert `"an"` schaltet ein; fehlend, `"aus"` oder jeder andere Wert = **AUS**. Wirkt nur zusammen mit `read_from["tagesbericht:modul"] = "an"` (`docs/schalter/tagesbericht-modul.md`): fehlt einer der beiden, ist alles AUS.
**Leser:**
- Server, D0 + D1: `public.tagesbericht_vertretung_an()` (Migration `supabase/migrations/20261125200000_tagesbericht_vertretung.sql`), über `public.tagesbericht_vertretung_konto()` von jeder neuen RPC gelesen: `tagesbericht_vertretung_lesen`, `tagesbericht_fenster_schreiben`, `tagesbericht_kann_nicht`, `tagesbericht_vertretungsplan`; direkt von `tagesbericht_lesen`, `tagesbericht_stamm_lesen`, `tagesbericht_stamm_schreiben`.
- Client (D2): `src/modules/tagesbericht/schalter.js` (`tagesberichtVertretungAn`, `tagesberichtSchalterStand`) und `repository.js` (`vertretungRepository`, der einzige Adapter); Bildschirme D3: `components/MeineVertretung.jsx`, `components/Vertretungsplan.jsx`.
**Eintrag:** `docs/schalter/ETAT-CIBLE.json`.
**Rückweg komplett (nie von selbst gespielt):** `supabase/rollback/20261125200000_tagesbericht_vertretung_inverse.sql`.
**Vertrag für den Client:** `docs/tagesbericht/VERTRAG-STUFE-A.md` §D.

## Stand bei der Lieferung

- Im Repository: der Schlüssel steht in KEINER Migration und in keinem Seed → jede frische Datenbank ist **AUS**.
- **Bei der Setzung bleibt er AUS.** `ETAT-CIBLE.json` steht auf `null`.
- **Einschaltwert `"an"`** — erst wenn die Bildschirme D3 („Meine Vertretung“, Block „Funktion zu vertreten“, Vertretungsplan) in Produktion sind und M8.ersatz-m3 die Migration durchgesehen hat.

## Warum

Konzept TB.2 v7 §4 D (Entscheid des Inhabers Q6: geteilte Funktion möglich; P6 = NEIN: kein Bezug zum Modul Abwesenheit). Eine Funktion hat an jedem Tag genau einen Träger oder ist „ungedeckt“; der Träger wird berechnet, nie Tag für Tag eingetragen. Die Vertretung sieht die Funktion an dem Tag, an dem sie sie trägt — auch wenn die Abwesenheit vorher angekündigt wurde (Abwesenheitsfenster, Zukunft erlaubt).

## AUS (Schlüssel fehlt, `"aus"` oder ein anderer Wert)

- `tagesbericht_vertretung_lesen`, `tagesbericht_fenster_schreiben`, `tagesbericht_kann_nicht`, `tagesbericht_vertretungsplan` lehnen ab (`42501` „Vertretungs-Funktionen sind ausgeschaltet“); nichts wird gelesen oder geschrieben.
- `tagesbericht_lesen` und `tagesbericht_stamm_lesen`: der Körper von gestern, Wort für Wort (`vertretung_aktiv` wie in der Stufe A: nur der Tagesstatus urlaub/krank/frei des Titulars).
- `tagesbericht_stamm_schreiben`: wie gestern; `rang` und `geteilt` einer Änderung werden übergangen, keine neue Regel.
- Einzige Spur ohne Schlüssel (D0, passiv): ändert die Leitung eine bestehende Zuordnung, bleibt der frühere Wert in `tagesbericht_zuordnungen.korrekturen` (`{ feld, vorher, am }`) — unsichtbar, keine RPC gibt ihn ohne Schlüssel heraus.

## AN (`"an"`, und `tagesbericht:modul` = `"an"`)

- **Abwesenheitsfenster** (`tagesbericht_fenster`): von–bis (bis leer = bis auf Weiteres), **ohne Grund**, auch in der Zukunft; die Person selbst oder die Leitung (`sonder.vollzugriff`, bestehendes Recht) für jedes Büro-Konto. Höchstens 400 Tage, keine Überschneidung, nie gelöscht (archiviert). Rückwirkend (mehr als 7 Tage) erlaubt und als `rueckwirkend` vermerkt. Kein Urlaubsantrag.
- **Rang** der Vertretungen (1…20), **geteilte Funktion** (Q6): zwei Hauptverantwortliche gleichzeitig nur mit dem Kästchen „geteilt“.
- **Träger des Tages** (`tagesbericht_traeger_am`, intern): ein anwesender Hauptverantwortlicher trägt; sonst die anwesende Vertretung mit dem kleinsten Rang, die nicht „Kann nicht vertreten“ gesagt hat; sonst „ungedeckt“. Wochenende und Feiertag RP: niemand wird gerufen. Abwesend = Fenster, Tagesstatus urlaub/krank/frei oder inaktives Konto — **nie** das Modul Abwesenheit.
- **„Kann nicht vertreten“** (`tagesbericht_kann_nicht`): nur die gerufene Vertretung, ohne Grund; der nächste Rang ist dran.
- **Nicht-Weitergabe:** die Vertretung sieht nur „Funktion zu vertreten“ (Funktion, Datum, Rang) — nie den Status, das Fenster, wer es eingetragen hat, oder die Kennung des Titulars.
- **Vertretungsplan** für die Leitung (≤ 62 Tage): Funktion × Tag, Fenster mit Quelle, Ränge, „Kann nicht“.
- **Lohn: kein Bezug.** Keine Tabelle, keine Funktion von Lohn, Urlaub, Abwesenheit, Zeitbefund oder Stundenzettel wird gelesen oder geschrieben. **Kein neues Recht**, keine Zeile in `event_log` oder `app_state`.

## Beweise

- `src/modules/tagesbericht/__tests__/vertretung-pglite.test.js` — ⓪ ohne Migration, ① AUS = gestern bitgenau / 42501, ② anon / Mitarbeiter / inaktiv 42501, ③ AUS: Rang und geteilt übergangen, ④ D0 `korrekturen`, ⑤ Rang (1…20, null, vergeben) und `funktionUebergeben`, ⑥ Q6, ⑦ Fenster (selbst, Leitung, Zukunft, offen, Refus 42501/22023/PT409, rückwirkend), ⑧ Träger (Fenster, Status, Rang, Wochenende, Feiertag, inaktiv, Konflikt, archiviert, geteilt, vakant, Gleichstand), ⑨ „Kann nicht“, ⑩ Lesen, ⑪ Nicht-Weitergabe, ⑫ Plan, ⑬ AUS mit Daten, ⑭ `event_log` / `app_state`, ⑮ Tabellen und interne Funktionen 42501, Text der Migration, ⑯ Hin / Rück / Wieder-hin.

## Vor dem Einschalten

1. Durchsicht M8.ersatz-m3 (Migration und Inverse; Nicht-Weitergabe; kein Bezug zum Modul Abwesenheit).
2. Code in Produktion (D2, D3); Migration `20261125200000` auf Staging, dann Produktion (nach `20261124230000`: der Träger liest die Feiertage RP von `tagesbericht_feiertage_rp`).
3. Schalter EIN:

```sql
update public.app_config set value = value || '{"tagesbericht:vertretung":"an"}'::jsonb where key = 'read_from';
```

4. Sonde (`docs/schalter/sonde-etat-cible.sql`) und `ETAT-CIBLE.json` im selben Zug auf `"an"`.
5. Beobachtung: PostgREST `tagesbericht_vertretung_lesen`, `tagesbericht_fenster_schreiben`, `tagesbericht_kann_nicht`, `tagesbericht_vertretungsplan`: 200 gut; 42501 Recht / AUS; 22023 Eingabe; PT409 neu laden (nie der Serialisierungscode: PostgREST 14 wiederholt ihn endlos).

## Zurück

```sql
update public.app_config set value = value || '{"tagesbericht:vertretung":"aus"}'::jsonb where key = 'read_from';
```

Fenster und „Kann nicht“ bleiben (archiviert, nie gelöscht); beim Wiedereinschalten gelten sie wieder.

## Bildschirme D3 (AN, und `tagesbericht:modul` = `"an"`)

Ein einziger Adapter: der von D2 (`repository.js` → `vertretungRepository`, `hooks.js` → `useVertretung`, `useVertretungsplan`, `useFensterSchreiben`, `useKannNicht`). `vertretungQuelle.js` enthält nur reine Projektionen (Weißlisten). Kein Personenname kommt für D vom Server: Vertretungen werden über die Kontenliste des Hauses benannt.

- **Meine Vertretung** (Reiter Tag, nur der eigene Bericht): Block „Funktion zu vertreten: <Funktion>“ (Informationsfarbe), Zeitraum, Themen; „Kann nicht vertreten“ (ohne Grund, heute bis heute + 90) und „Doch vertreten“ (archiviert die Absage, nie gelöscht); zugeklappt „Vertretung (nicht dran)“ an Arbeitstagen, an denen die Person Vertretung ist, aber nicht gerufen (schreiben bleibt möglich; nie der Grund); „Demnächst“; „Meine Abwesenheiten“ (für jede eigene Funktion die Vertretungen mit Rang — die Zuordnung, nie wer an welchem Tag trägt; „noch niemand“ in Alarmfarbe); „Ich bin abwesend“ (von, bis oder Ende offen — **kein Feld für einen Grund**; rückwirkend erlaubt, vorher eine Rückfrage). Gelesener Zeitraum beidseitig an die Grenzen des Servers gebunden ([heute − 7 ; heute + 90], ≤ 62 Tage). Eine Meldung gilt für ihren Tag; Versionskonflikt (PT409) → „Neu laden“.
- **Vertretungsplan** (Leitung, `sonder.vollzugriff`, kein neues Recht): Funktion × Arbeitstag, nach Datum indexiert (gehalten / vertreten durch X mit Rang / **ungedeckt** in Alarmfarbe; zwei Inhaber ohne „geteilt“ = Konflikt), Hinweise (ungedeckt, Konflikt, ohne Ende), Last = Anzahl getragener Funktionen je Person und Tag, Abwesenheiten (Quelle, rückwirkend), „Heute vertreten“ (die Leitung trägt eine Abwesenheit ohne Grund ein).
- **Cockpit (D1, Audit TB.2 Nr. 1, 26.11.2026):** Kachel „Ungedeckte Funktionen“ — heute und diese Woche, je Funktion, nie je Person, Knopf „Zum Vertretungsplan“; nur wenn ZUSÄTZLICH `tagesbericht:design` und der eigene Schlüssel `tagesbericht:ungedeckt` an sind (Fiche `tagesbericht-ungedeckt.md`).
- Übergabe-/Rückgabe-Notiz: D1 liefert keine; die Bildschirme zeigen keine (offener Punkt, ohne Namen vorgesehen).
- **Nie:** ein Status des Tages einer anderen Person, ein Grund, die Quelle einer Abwesenheit oder ihr Anlagedatum im Bildschirm einer Vertretung. **Lohn: kein Bezug.**

### Beweise (D3)

- `src/modules/tagesbericht/__tests__/d3-vertretung.test.jsx` — ① Zeitraum beidseitig begrenzt, ② Projektion „Meine Vertretung“ (Weißliste, kein Name), ③ Plan nach Datum indexiert, ④ ⑤ **Bildschirm-Prüfstand: kein Statuswort einer anderen Person im DOM einer Vertretung** (mit positivem Zeugen), Meldung je Tag, PT409 → „Neu laden“, Rückfrage rückwirkend, ⑥ Vertretungsplan, ⑦ ein Adapter.
- `src/modules/tagesbericht/__tests__/d3-vertretung-schirme.test.jsx` — Schlüssel AUS = gleicher Baum, AN = Block und Reiter.
- `src/modules/tagesbericht/__tests__/d-aus-empreintes.test.jsx` — Schlüssel AUS = sha256 der Darstellung von 78c3ff23a5 (alle bestehenden Bildschirme, sieben Karten).
- `src/modules/tagesbericht/__tests__/styles.test.js` ⑩ — Klassen §20, Kontrast hell/dunkel, 44 px.
