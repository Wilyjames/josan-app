# Schalter `projekte:lv_db_1208` — LV einstellen (JSON-Import, Vergabe, G-Nummer, Nachtrag aus LV)

08.12.2026, M3. Branche `m3/projekte-lv-1208`. Client-Schalter (`read_from`), Standard AUS. Keine Migration, keine Tabelle:
die Daten liegen wie bisher in `state:projekte` (Projekt → `vertrag`, `lose[]`) und `state:nachtraege`.

## Modell (unverändert, nur ergänzt)
- Ein Projekt = eine Vergabe (`projekt.vertrag`). Ein Los = ein LV. Für die DB InfraGO ist die Projekt-Nr. des Loses die
  **G-Nummer** (`^G\d{9}$`), wie im Nachtrag-Tracker der Eigentümerin (Vergabe 26FEI88159, Lose 010–013).
- Neu im `vertrag`: `auftraggeberStelle`, `auftraggeberAdresse`, `vergabeart`, `lvBezeichnung` (neben `auftraggeber`, `vergabeNr`).
- Neu am Los: `gNummer`, `lv` { bezeichnung, projekt, vergabeNr, quelle, summeNetto, importiertAm }.
- Neu an LV-Positionen: `katalog`, `langtext`, `titel`, `titelBez`.
- Neu an Nachtrag-Positionen (nur AN): `neu: true`, `preisFreigabe: "offen"` (Nachtragsposition außerhalb des LV).

## Was AN tut (`src/modules/projekte/components/LvDbPanel.jsx`, unter „LV & Lose“, Logik `lvDb.js`)
- **Vergabe & Auftraggeber**: die sechs Felder des `vertrag` (Recht `projekte`); G-Nummer je Los, geprüft (`G` + 9 Ziffern).
- **LV importieren (JSON)**: Datei(en) `.json` oder eingefügter Text, Format `josan-lv/1`. Prüfung auf den Cent
  (Menge × EP = GB, Titelsummen, Gesamtsumme); bei Fehlern wird nichts übernommen. Vorschau je Los (neu / aktualisiert,
  geänderte EP / Mengen, Positionen außerhalb des LV bleiben). Ein Los ohne G-Nummer kann zugeordnet werden.
  Übernehmen über `projekteRepository.aendern`: Abrufe, Menge NT, Budget, Bestell-Nr., Farbe, Rechnungsschlüssel bleiben;
  der `vertrag` wird nur dort gefüllt, wo er leer ist.
- **Nachtrag aus LV** (Recht `nachtrag`): Positionen suchen (OZ, Kurztext, Katalog), je Position Soll (LV + NT), Ist
  (abgerechnet), offen, Rest; Menge eingeben, „Aufmaß“ (LN-Mengen über dem Soll) oder „Vorschlag“ (Mindestmenge gegen den
  Alarm) übernehmen; EP aus dem LV, Zeilen- und Gesamtsumme in Cent. „Nachtragsposition (neu)“: EP von Hand, als
  „EP zur Freigabe“ markiert, bis der Nachtrag genehmigt ist. Erfasst über `nachtragErfassen` (ref `lv:<losId>`, typ `frei`):
  der heutige Kreislauf (erfasst → Prüfung → eingereicht → genehmigt; genehmigt hebt das Soll, lvLose.js).

## AUS
`LvDbPanel` rendert `null`, `LvLosePanel` rendert byte-gleich (Bank `nachtrag-modell-1203-aus-md5`), `nachtragErfassen`
speichert Positionen wie gestern (die Marke `neu` fällt weg).

## Paie
Nichts: kein Lohnmodul, keine Lohnsumme berührt.

## SQL
AN:  `update public.app_config set value = value || '{"projekte:lv_db_1208":"an"}'::jsonb where key = 'read_from';`
AUS: `update public.app_config set value = value - 'projekte:lv_db_1208' where key = 'read_from';`

Zählung vor dem Einschalten (nur lesen):
```sql
select p->>'id' id, p->>'titel' titel, p->'vertrag'->>'vergabeNr' vergabe,
       jsonb_array_length(coalesce(p->'lose','[]'::jsonb)) lose,
       (select string_agg(l->>'projektNr', ', ') from jsonb_array_elements(coalesce(p->'lose','[]'::jsonb)) l) projekt_nr
from public.app_state s, jsonb_array_elements(s.value::jsonb) p
where s.key = 'state:projekte' and coalesce((p->>'geloescht')::boolean, false) = false
  and (p->'vertrag'->>'vergabeNr' = '26FEI88159' or p::text ~ 'G01151301[0-3]');
```

## Bank
`src/modules/projekte/__tests__/m3-lv-db-1208.test.jsx` (14 Tests, erfundene Daten).
