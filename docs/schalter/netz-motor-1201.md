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

## Nachbesserung nach den Vorbehalten von M3 (Los „netz-motor-2“, 01.12.2026)
Migrationen `20261201001300_netz_motor_schutz_stufen.sql`, `20261201001400_netz_motor_lauf_reserven.sql` (nach 001200),
Inversen `supabase/rollback/…001300…_inverse.sql`, `…001400…_inverse.sql` (NIE automatisch; verweigern 55000, solange ein
Schlüssel `netz:*` an ist; geben die Körper von B Byte für Byte zurück; zuerst 001400, dann 001300). **Kein neuer Schlüssel**:
alles wirkt nur unter `netz:motor_1201` (AUS = wie gestern). B bleibt unverändert, die Funktionen werden per
`create or replace` (gleiche Signatur, gleiche Rechte) ersetzt; eine neue Spalte `netz_motor_uhr.stufen_seit`.
- **R2 Testmodus**: ein verfolgter Schritt wird *blind* geschlossen (die Aktion `sim:schliessen:…`, Zustand `simuliert`, IST der
  simulierte Zustand; der echte Schritt bleibt `offen`); Weitergabe simuliert (`sim:weitergeben:…` mit berechneten Empfängern,
  keine Glocke); der nächste Schritt eines Dossiers wird beobachtet und seine Eskalation simuliert (`simuliert`, Empfänger berechnet).
- **R3a** Echter Start (erstmals oder nach Testmodus/Pause): die Eskalation beginnt bei null ab `echt_seit`; wartende/vorgeschlagene
  Glocken-Aktionen von davor → `hinfaellig` (motor); eine *simulierte* Schließung bremst die echte Eskalation nicht.
- **R3b** Die nächste Stufe zählt nur wirklich ausgeführte Erinnerungen (`ausgefuehrt`; `kein_empfaenger` = niemand auf dieser
  Stufe → weiter); eine offene Erinnerung (vorgeschlagen/wartet) blockiert den Aufstieg.
- **R3c** `netz:stufen_1201` geht AN: `stufen_seit` = jetzt, die Leiter beginnt wieder bei Stufe 1 (offene Erinnerungen → hinfaellig).
- **R3d** Einspruch/Ablehnung einer Erinnerung beendet die Leiter dieses Schritts.
- **R3e** `max_glocken_pro_lauf` zählt **Empfänger** (Stufe 4 = ganze GF), vor dem Läuten gezählt; was nicht passt, wartet.
  Hinweis: ist die GF größer als `max_glocken_pro_lauf`, läutet Stufe 4 nie (Wert entsprechend setzen).
- **Kleinere**: Glocke, die die Tür `notification_upsert` nicht gesetzt hat → `kein_empfaenger`, grund `ohne_glocke` (nicht gezählt);
  „nein“ der Leitung auf das Schließen eines Schritts → Schritt geschlossen, grund `abgelehnt` (Stufe 1) / `eingespruch` (Stufe 2),
  `geschlossen_von` = Leitung; der Motor verfolgt ihn nicht weiter.
- **Kopf-Korrektur** (B, „keine Funktion der Abwesenheit wird gelesen“): Stufe 2 (Vertretung) RUFT `tagesbericht_abwesend_am`
  (Regel D1 des Tagesberichts: Profil inaktiv, Abwesenheitsfenster, Tagesstatus urlaub/krank/frei in `tagesbericht_tage`) — ein
  Ja/Nein der Anwesenheit; keine Lohn-/Urlaubs-/Abwesenheits-/Zeitbefund-/Stundenzettel-Tabelle wird gelesen.
Bank: `src/lib/zwilling/__tests__/netz-motor-2-1201-pglite.test.js` (rot auf B allein, grün mit 001300/001400; UTC und Berlin).
