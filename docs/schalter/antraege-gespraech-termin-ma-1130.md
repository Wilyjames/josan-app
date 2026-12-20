# Runbook · Schalter `antraege:gespraech_termin_ma_1130` — ein genehmigtes Gespräch eines Mitarbeiters bekommt einen echten Termin

30.11.2026, M9 (Kreis C24 « Mitarbeitergespräch », Ergänzung zu L5-v2). **Serverseitig UND im Client** gelesen : von der Migration `supabase/migrations/20261130170300_gespraech_termin_ma.sql` (daher in `docs/schalter/ETAT-CIBLE.json`, Bank t12) und von `src/modules/abwesenheit/gespraechTermin.js`. Neuer Schlüssel, Standard AUS.

**Voraussetzung :** wirkt nur zusammen mit `antraege:gespraech_termin_1130` = `"an"` (L5-v2, `docs/schalter/antraege-gespraech-termin-1130.md`) — das ist die Folge nach der Genehmigung, die diesen Schritt aufruft.

## Befund
L5-v2 legt den Termin eines genehmigten Gesprächs über `public.dispo_chat_termin_anlegen` an. Diese Tür schreibt nur in einen Dispo-Faden und lehnt einen Mitarbeiter als Partner ab (42501). Das Formular des Gesprächs hat kein Datumsfeld (« Thema / Wunschtermin », freier Text). Für das Gespräch eines Mitarbeiters entstand deshalb **immer** die Aufgabe « Gespräch vereinbaren » (C43), nie ein Termin, den der Mitarbeiter sieht.

## Was der Schalter tut
- **AUS** (Standard, kein Eintrag, jeder andere Wert als `"an"`, Lesefehler) : wie heute, Byte für Byte. Der Client öffnet keine Box und ruft nichts auf ; die Server-Tür lehnt ab (55000).
- **EIN** (`"an"`), nach einer GELUNGENEN Genehmigung eines `gespraech`, das ein `maId` trägt (Antrag eines Mitarbeiters) :
  1. Beim Entscheider öffnet sich « Gesprächstermin festlegen — <Name> » : Datum und Uhrzeit (`datetime-local`), Ende (optional, gleicher Tag), Ort (optional, höchstens 60 Zeichen). Die Uhrzeit gilt **in Berliner Zeit**, egal in welcher Zeitzone das Gerät steht (`gespraechLokalNachIso`, über `berlinInstant` aus `src/lib/dates.js` ; 23:30 im Winter = 22:30Z, im Sommer = 21:30Z ; eine Uhrzeit, die es in Berlin nicht gibt — Sprung im März —, wird abgelehnt). Das Thema wird in der Box weder gelesen noch gezeigt.
  2. Mit Datum : `public.gespraech_termin_ma_anlegen(p_antrag_id, p_beginn, p_ende, p_ort)`. Der Server prüft alles selbst (s. unten) und legt den Termin `gs-<Antrag-Id>` an ; der Mitarbeiter bekommt eine Glocke « Gesprächstermin am TT.MM.JJJJ HH:MM » (Berliner Zeit, **ohne** Thema, ohne Text), Ziel : seine Anträge.
  3. Der Mitarbeiter sieht den Termin unter seinem Antrag (Anträge › `MaAntragAktionen` → `GespraechTerminMaZeile`) : « 📅 Gesprächstermin: 15.12.2026, 23:30 – 00:15 · Büro · mit <Entscheider> ». In der geliehenen Ansicht (viewAs) wird nichts gelesen.
  4. **Ohne Datum** (« Ohne Termin », Escape, leeres Feld), **ohne `maId`**, oder wenn die Tür **ablehnt** : die Folge von L5-v2, unverändert — der Dispo-Faden-Weg, sonst die Aufgabe C43.

## Die Server-Tür (20261130170300)
- `gespraech_termin_ma_anlegen` — SECURITY DEFINER, `search_path ''` ; `revoke public, anon` ; `grant authenticated, service_role` (wie `dispo_chat_termin_anlegen`).
  - Schalter nicht `"an"` → 55000.
  - Aufrufer = Entscheider dieses Gesprächs, **dieselbe Regel wie die Entscheidung** (`c15_e21_garde`, 20261031160600) : Dispo-Sitzung (`app_state_drole()` in `app_state_dispo_profil`), aktives Profil, Recht des Typs (`c15_e21_typ_recht('gespraech')` = `sonder.antrag_sonstige`, `authorize()` ; Produktion : administrator, geschaeftsfuehrung, teamleiter). Sonst 42501.
  - Das Gespräch steht in `state:antraege` (typ `gespraech`, nicht archiviert ; sonst P0002) und ist `genehmigt` (sonst 22023).
  - Der Mitarbeiter = das EINZIGE aktive Mitarbeiter-Konto mit `profiles.mitarbeiter_id = maId` des Antrags — nie über den Namen (Homonyme, F-L2-2). Ohne `maId` oder ohne eindeutiges Konto : P0002.
  - Grenzen : Beginn jetzt −1 Tag bis +365 Tage ; Ende optional, nach dem Beginn, höchstens +12 h ; Ort ≤ 60 ; 20 Termine je Entscheider und 24 h.
  - **Wiederholung** (derselbe Antrag, egal welcher Entscheider) : die vorhandene Id kommt zurück, nichts wird geschrieben — weder Zeile noch Glocke.
  - Glocke über die BESTEHENDE `public.notification_upsert` (aufgerufen, nicht verändert) : typ `gespraech_termin`, `wichtig`, quelle_id `gespraech-termin:<id>`.
- `gespraech_termine_lesen()` — nur die eigenen : wo der Aufrufer der Mitarbeiter oder der Entscheider ist. Kein anderer Mitarbeiter, kein anderes Büro.
- Tabelle `public.gespraech_termine` : RLS aktiv, KEINE Policy, alles entzogen (Modell `ma_chat_termine`) — nur die zwei Türen lesen und schreiben. Klasse `betrieb` in `tabellen_klassen`.
- Warum nicht `ma_chat_termine` : die Tabelle ist nach FADEN geordnet (CHECK auf die Faden-Formen) und ihre Sichtbarkeit IST die des Fadens. Ein Gespräch hat keinen Faden, sondern zwei Personen ; dazu fehlten Partner und Ende.

## Einschalten (beide Schlüssel ; staging zuerst)
```sql
update public.app_config set value = value || '{"antraege:gespraech_termin_1130": "an", "antraege:gespraech_termin_ma_1130": "an"}'::jsonb where key = 'read_from';
```
Prüfen : `select to_regprocedure('public.gespraech_termin_ma_anlegen(text, timestamptz, timestamptz, text)') is not null;`

## Rücksprung
Eintrag entfernen : die Tür lehnt sofort ab, der Client öffnet keine Box mehr, die Zeile beim Mitarbeiter verschwindet ; angelegte Termine bleiben in der Tabelle. Vollständig : `supabase/rollback/20261130170300_gespraech_termin_ma_inverse.sql` (JAMAIS JOUÉ D'OFFICE — nimmt die zwei Funktionen, die Tabelle mit ihren Zeilen und ihre `tabellen_klassen`-Zeile heraus ; vorher die Zeilen sichern, wenn man sie behalten will).

## Bänke
- `src/__tests__/l5/gespraech-termin-ma-pglite.test.js` — PGlite, alle Migrationen : AUS, Entscheider, Sichtbarkeit (MA ja, anderer MA / anderes Büro nein, Tabelle direkt nein), Nicht-Entscheider, nicht genehmigt, Wiederholung, Glocke ohne Thema, Rechte, Inverse = Katalog vorher.
- `src/__tests__/l5/gespraech-termin-ma-client.test.jsx` — `datetime-local` 23:30 Winter/Sommer unter TZ=UTC und TZ=Europe/Berlin, die Folge (Termin / Aufgabe C43), die Zeile beim MA, die Box.

## Offen (Vorschlag, nicht gebaut)
- Termin verschieben oder absagen (Spalte `abgesagt_am` ist da, keine Tür) ; Zusage des Mitarbeiters.
- Der Termin im Kalender / Heute-Bildschirm des Mitarbeiters (heute nur unter Anträge).
