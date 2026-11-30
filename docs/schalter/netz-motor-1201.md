# Schalter `netz:motor_1201` — der Netz-Motor am Server (Schritt 5, Q-A)

01.12.2026, M9. Migrationen `20261201001000_netz_motor_grund.sql`, `20261201001100_netz_motor_lauf.sql`,
`20261201001200_netz_motor_vorschlaege_lesen.sql` (nach `20261130235200`), Inversen in `supabase/rollback/`. Standard AUS.

## Warum
Stufe 1 (Netz 1c) schlägt vor, ein Mensch klickt. Konzept §6: der Motor **beobachtet** das Ende eines Schritts, gibt an den
**Träger des Tages** der nächsten Funktion weiter und **eskaliert** (Erinnerung → Vertretung → Leitung → GF). Entscheidung Q-A
(30.11): Stufe 3 = Erinnerungen und beobachtete Abschlüsse, Stufe 2 = Start eines Ablaufs und Weitergabe, Rest Stufe 1;
Schutzbereiche §7 immer höchstens Stufe 1.

## Was der Schalter tut
- **AUS (Schlüssel fehlt)**: `netz_motor_ticken()` liest nur den Schlüssel und gibt `{lauf:'aus'}` zurück — keine Zeile
  gelesen oder geschrieben. `tagesbericht_netz_vorschlaege_lesen()` liefert die Liste von gestern, Byte für Byte.
  Die Leitungs-RPC (`netz_motor_lesen`, `_entscheiden`, `_stufe_setzen`, `_einstellungen_setzen`) antworten 42501.
- **AN**: jeder Lauf (pg_cron, alle 15 min)
  1. beobachtet laufende `funktion_folge`-Dossiers (state:ketten) und verfolgt ihren offenen Schritt (`netz_motor_vorgaenge`,
     Träger des Tages über `tagesbericht_traeger_am`, Frist in Werktagen RP);
  2. **schließt beobachtet**: Schritt im Dossier erledigt / Dossier abgebrochen / konfigurierte Endbedingung
     (`schritt_ende`) / auslösendes Signal verschwunden; ein offener Vorschlag, dessen Fakt verschwunden ist. Spur:
     `geschlossen_von = 'motor'`, `geschlossen_am`, `grund`. Nie DELETE; nie Schließen auf einem nicht beurteilbaren Fakt;
  3. **Weitergabe** nach einem beobachteten Ende: Träger des Tages der nächsten Funktion, eine Glocke;
  4. **Start** eines vorgeschlagenen Ablaufs (nur ab Stufe 2);
  5. **Eskalation** in Werktagen nach der Frist (Standard 1/2/3/5): Träger → Vertretung → Träger von `leitung_funktion`
     (Standard `einsatzleitung`) → Geschäftsführung; eine Glocke pro Stufe, einmal (`netz_motor_aktionen.schluessel`
     eindeutig, `quelle_id` `netz:motor:<id>`), höchstens eine Eskalationsstufe pro Schritt und Tag.
  Glocken nur über `public.notification_upsert` (unverändert), typ `netz_motor`.
- **Immer simuliert**, solange die Einstellung `testmodus` wahr ist (Standard!) oder `netz:testmodus_1201` an ist.
- **Stufen**: ohne `netz:stufen_1201` wird jede Aktion Stufe 1 (`vorgeschlagen`, ein Mensch bestätigt).

## Kein Schwall beim Einschalten (Startpunkt)
`netz_motor_uhr.an_seit` / `echt_seit` = erster Lauf (bzw. erster echter Lauf); mehr als 2 h ohne Lauf = neuer Start.
Vorschläge von vor dem Start werden nie geschlossen oder gestartet; Eskalation zählt ab max(Frist, Starttag), also frühestens
1 Werktag nach dem Einschalten; Schritte von vor dem echten Start werden ohne Weitergabe geschlossen; pro Lauf höchstens
`max_aktionen_pro_lauf` (25) Aktionen und `max_glocken_pro_lauf` (10) Glocken. Bank: 12 überfällige Altfälle → 0 Glocken
im ersten Lauf, danach ≤ 10.

## Einschalten (M3)
```sql
select cron.schedule('netz-motor', '*/15 * * * *', $$select public.netz_motor_ticken()$$);
update public.app_config set value = value || '{"netz:motor_1201": "an"}'::jsonb where key = 'read_from';
```
Vier Wochen simuliert (Journal `netz_motor_aktionen`, `simuliert = true`), dann Leitung: `netz_motor_einstellungen_setzen
('{"testmodus": false}', 'Grund', <version>)` → Stufe 1 echt. Stufen 2/3: `netz:stufen_1201` (eigene Karte).

## Rücksprung
`value - 'netz:motor_1201'` (nie DELETE): sofort AUS, Liste wie gestern. Vollständig (nie automatisch): Cron entfernen
(`select cron.unschedule('netz-motor')`), dann Inversen 001200 → 001100 → 001000; sie verweigern (55000), solange der
Schlüssel an ist oder Daten des Motors da sind (das Journal geht nicht verloren). Die Inverse 001200 gibt den Körper von
`tagesbericht_netz_vorschlaege_lesen` aus 20261128900300 Byte für Byte zurück.

## Bank
`src/lib/zwilling/__tests__/netz-motor-1201-pglite.test.js` (UTC und Berlin).
