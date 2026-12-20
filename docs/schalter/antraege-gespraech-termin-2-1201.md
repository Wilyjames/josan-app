# Runbook · Schalter `antraege:gespraech_termin_2_1201` — der Gesprächstermin lebt: verschieben, absagen, bestätigen, Mitarbeiter wählen

30.11.2026, M9 (Kreis C24 « Mitarbeitergespräch », Fortsetzung von `antraege:gespraech_termin_ma_1130`). **Serverseitig UND im Client** gelesen : von der Migration `supabase/migrations/20261130235100_gespraech_termin_2.sql` (daher in `docs/schalter/ETAT-CIBLE.json`, Bank t12) und von `src/modules/abwesenheit/gespraechTermin.js` (`gespraechTermin2An`). Neuer Schlüssel, Standard AUS.

**Voraussetzung :** wirkt nur zusammen mit `antraege:gespraech_termin_ma_1130` = `"an"` (C24, `docs/schalter/antraege-gespraech-termin-ma-1130.md`) und damit mit `antraege:gespraech_termin_1130` = `"an"`. Ist C24 aus, ist auch dieser Schalter wirkungslos (Server : 55000 ; Client : `gespraechTermin2An()` = false).

## Befund
C24 legt den Termin eines genehmigten Gesprächs an — danach war er starr : kein Verschieben, kein Absagen (die Spalte `abgesagt_am` existierte, keine Tür schrieb sie), keine Zusage des Mitarbeiters, nichts auf dem Heute-Bildschirm. Und ein **altes** Gespräch ohne `maId` endete immer in der Aufgabe C43 : die Tür wusste nicht, welches Konto.

## Was der Schalter tut
- **AUS** (Standard, kein Eintrag, jeder andere Wert als `"an"`, Lesefehler) : wie heute, Byte für Byte. Kein neuer Aufruf, keine neue Zeile, die Heute-Karte rendert nichts ; die sechs neuen Server-Türen lehnen ab (55000).
- **EIN** (`"an"`, und C24 an) :
  1. **Verschieben** (Entscheider) : unter dem genehmigten Gespräch in seiner Antragsliste « 📅 Gesprächstermin: 15.12.2026, 23:30 · Büro · mit Anna Arndt · noch nicht bestätigt » mit « Verschieben » und « Absagen ». « Verschieben » öffnet die Box, vorbelegt in **Berliner Zeit**. Der Server prüft die gelesene **Version** : war ein anderes Gerät schneller, kommt PT409 (« Der Termin wurde inzwischen geändert — bitte neu laden »). Der Mitarbeiter bekommt **eine** Glocke « Gesprächstermin verschoben auf TT.MM.JJJJ HH:MM » (Berliner Zeit, ohne Thema) ; seine offenen Glocken zu diesem Termin werden zurückgezogen (`zurueckgezogen_am`), seine Zusage wird zurückgesetzt.
  2. **Absagen** (Entscheider) : zweistufig (« Wirklich absagen? »). Die Zeile bleibt (`abgesagt_am`), **nie DELETE** ; offene Glocken zu diesem Termin werden zurückgezogen, der Mitarbeiter bekommt « Gesprächstermin abgesagt ». Wiederholung : nichts passiert.
  3. **Bestätigen** (nur der Mitarbeiter der Zeile, `auth.uid()`) : unter seinem Antrag (Anträge › `GespraechTerminMaZeile`) und auf **Heute** (« Termin bestätigen » / « Bestätigen »). Einmal je Version ; nach einem Verschieben erneut. Der Entscheider sieht « bestätigt ».
  4. **Heute** (Mitarbeiter, Palette `MaHeute.jsx`, die Ansicht, die Produktion über `MaHeuteTor` zeigt) : eine Karte « Gesprächstermin » nach « Für dich », wenn ein nicht abgesagter Termin, der noch nicht vorbei ist und heute oder in den nächsten 7 Berliner Tagen liegt. Statischer Import, **kein neuer Chunk** (140 Assets vorher und nachher). In der geliehenen Ansicht (viewAs) : nichts.
  5. **Altes Gespräch ohne `maId`** : statt sofort die Aufgabe C43 öffnet sich beim Entscheider die Box mit einer **Kontoauswahl** (aktive Mitarbeiter-Konten, « Name · mitarbeiter_id ») **ohne Vorauswahl** — nie über den Namen zugeordnet, auch wenn der Name des Antrags einem Konto gleicht. Mit Auswahl und Datum : `gespraech_termin_ma_anlegen_gewaehlt`. Ohne Auswahl, ohne Datum, Box zu, leere Liste oder Ablehnung : die Aufgabe C43, **Wort für Wort** wie heute.

## Die Server-Türen (20261130235100)
Alle : SECURITY DEFINER, `search_path ''` ; `revoke public, anon` ; `grant authenticated, service_role` (wie 20261130170300). Jede liest **zuerst** `read_from["antraege:gespraech_termin_2_1201"]`, dann `read_from["antraege:gespraech_termin_ma_1130"]` (≠ `"an"` → 55000). Entscheider = **dieselbe Regel wie die Entscheidung** (`c15_e21_garde`, wie in 170300 : Dispo-Sitzung, aktives Profil, `c15_e21_typ_recht('gespraech')`).
- `gespraech_termin_verschieben(p_id, p_version, p_beginn, p_ende, p_ort)` → neue Version. Grenzen wie die Anlage (−1 Tag … +365 Tage, Ende ≤ +12 h, Ort ≤ 60). Gespräch muss noch `genehmigt` sein. Abgesagt → 22023. Andere Version → PT409. Wiederholung desselben Aufrufs → aktuelle Version, nichts geschrieben. quelle_id der Glocke : `gespraech-termin:<id>:v<version>`.
- `gespraech_termin_absagen(p_id)` → `abgesagt_am`. quelle_id : `gespraech-termin:<id>:abgesagt`. Idempotent.
- `gespraech_termin_bestaetigen(p_id, p_version)` → `bestaetigt_am`. Nur `ma_profil = auth.uid()` (sonst 42501, auch für Entscheider und Büro) ; abgesagt → 22023 ; andere Version → PT409.
- `gespraech_termin_ma_anlegen_gewaehlt(p_antrag_id, p_ma_profil, p_beginn, p_ende, p_ort)` → Id. **Neue Funktion** (keine Überladung : PostgREST wählt Überladungen nach Argumentnamen, PGRST203). Abgelehnt (22023), sobald der Antrag eine `maId` trägt ; `p_ma_profil` = aktives Profil mit Rolle `mitarbeiter`, nicht der Aufrufer, sonst P0002. Sonst wie die Anlage von C24 (genehmigt, Grenzen, 20 / 24 h, Wiederholung = Id, Glocke « Gesprächstermin am … »).
- `gespraech_termin_ma_konten()` → (id, name, ma_id) der aktiven Mitarbeiter-Konten, nur für Entscheider.
- `gespraech_termine_lesen_2()` → wie `gespraech_termine_lesen`, plus `version`, `bestaetigt`, `abgesagt_am`, `bestaetigt_am` ; **jeder Entscheider** (Regel der Entscheidung) liest alle Gesprächstermine — jeder darf verschieben oder absagen ; der Mitarbeiter nur die eigenen. `eigene` = Seite des Entscheiders, `mit_name` = die andere Person. `gespraech_termine_lesen` (170300) bleibt unverändert.
- Interne Hilfen `gespraech_termin_2_garde`, `gespraech_termin_2_antrag`, `gespraech_termin_2_glocken_zurueck` : niemandem freigegeben.
- Tabelle : zwei neue Spalten auf `public.gespraech_termine` (`add column if not exists`) : `bestaetigt_am timestamptz`, `version int not null default 1`. Keine Zeile wird umgeschrieben. Bestehende Signaturen (`gespraech_termin_ma_anlegen`, `gespraech_termine_lesen`) unverändert.

## Einschalten (staging zuerst ; C24 muss an sein)
```sql
update public.app_config set value = value || '{"antraege:gespraech_termin_2_1201": "an"}'::jsonb where key = 'read_from';
```
Prüfen : `select to_regprocedure('public.gespraech_termin_verschieben(text, int, timestamptz, timestamptz, text)') is not null;`

**Entscheider-Ansicht :** die Zeile `GespraechTerminEntscheiderZeile` braucht einen Einbaupunkt in der Antragsliste des Entscheiders, die nur in `src/legacy/App.jsx` steht (kein Modul-Einbaupunkt für ein genehmigtes Gespräch). Couche `GESPRAECH2` (`docs/tagesbericht/GESPRAECH2-APP-PATCH.md`, `_patchStand.js`) : je eine Ersetzung in den Zeilen 403 (Import) und 13540 (Zeile des Antrags), **keine neue Zeile** (22520 bleiben). App.jsx ist nicht committet : die Koordination legt den Patch `gespraech2-app.patch`. Ohne ihn bleiben Verschieben/Absagen ohne Knopf (und die Bänke des Jetons melden « GESPRAECH2 non posée ») ; alles andere wirkt.

## Rücksprung
Eintrag entfernen : die Türen lehnen sofort ab, der Client zeigt die Zeile von gestern, die Heute-Karte verschwindet ; Termine, Absagen, Zusagen bleiben in der Tabelle. Vollständig : `supabase/rollback/20261130235100_gespraech_termin_2_inverse.sql` (JAMAIS JOUÉ D'OFFICE — **vor** dem Inverse von 170300). Es lehnt ab (55000), solange eine Zeile `bestaetigt_am` trägt, und rührt dann nichts an ; sonst nimmt es die neun Funktionen und die zwei Spalten heraus. Zeilen und Glocken bleiben.

## Bänke
- `src/__tests__/l5/gespraech-termin-2-pglite.test.js` — PGlite, alle Migrationen : AUS, Verschieben (Entscheider / Büro / MA / anderer MA / anon, PT409, Wiederholung, Grenzen, Glocken), Bestätigen, Absagen (Zeile bleibt, Glocken zurückgezogen), Berliner Zeit Winter/Sommer, Kontoauswahl (nur ohne `maId`, nur aktives MA-Konto), Thema nie, Rechte, Inverse lehnt ab und gibt dann den Katalog von vorher zurück.
- `src/__tests__/l5/gespraech-termin-2-client.test.jsx` — AUS Wort für Wort (C43), Kontoauswahl ohne Vorauswahl, Argumente und Version, PT409-Text, Berliner Zeit unter TZ=UTC und TZ=Europe/Berlin, Heute-Fenster, Zustand beim Entscheider und Mitarbeiter, Heute-Karte (statischer Import).

## Offen (nicht gebaut)
- Glocke an den Entscheider, wenn der Mitarbeiter bestätigt (heute : er sieht « bestätigt » in seiner Zeile).
- Verschieben durch einen anderen Entscheider als den, der angelegt hat : erlaubt (Regel der Entscheidung) und sichtbar (`lesen_2`) ; `von` bleibt der Anlegende, die Glocke trägt den, der verschoben hat (`absender_id`).
