# Runbook · Schalter `fuhrpark:abzug_glocke_zurueck_1121` — der zurückgezogene Vorschlag nimmt die Glocke der Lohnbuchhaltung mit

21.11.2026 (Nacht 1121, Nr. 91, M8.fuhrpark ; Ja von M3 ; Zweig `m8/nuit-fz-abzug-glocke-1121`, Basis N2).
Client: `src/modules/fuhrpark/abzugTuer.js` (`abzugZurueckziehen`). Keine Migration. `src/modules/lohn/` ist NICHT berührt:
kein Betrag, keine Lohnzeile, keine Entscheidung der Lohnbuchhaltung ändert sich.
Bänke: `src/__tests__/m8-nuit-1121/fz-abzug-glocke.test.js` (KV, EIN + Zeuge der Karten + stumme Tür / werfende Tür),
`src/__tests__/m8-nuit-1121/fz-abzug-glocke-tabellen-pglite.test.js` (Tabellen, AUS und EIN).

## Was der Schalter tut
- AUS (Standard, kein Eintrag): wie bisher in Prod. Zieht der Fuhrpark seinen Lohnabzug-Vorschlag zurück, bleibt die
  Glocke „Lohnabzug prüfen: …“ (`fp-lohnabzug:<id>`) bei der Lohnbuchhaltung stehen, obwohl es nichts mehr zu
  entscheiden gibt.
- EIN: beim Zurückziehen zieht der Client diese Glocke zurück (`glocke_zurueckziehen`, im Hintergrund, in der
  Glocken-Reihe dieser Tür — der Fuhrpark wartet nicht darauf). Die Mitteilung an den Mitarbeiter
  („Lohnabzug zurückgezogen“) bleibt unverändert.
- Nur der genaue Wert `"an"` schaltet ein (fehlend, `""`, `"aus"`, `"ein"`, `true`, `"AN"` → AUS).
- Ohne Schalter, im selben Los: die Glocken dieser Tür gehen im Hintergrund raus (geordnete Reihe, höchstens 4 s je
  Glocke) — der Vorschlag und das Zurückziehen warten nicht mehr auf die Zustellung.

## Einschalten
```sql
update public.app_config set value = value || '{"fuhrpark:abzug_glocke_zurueck_1121": "an"}'::jsonb where key = 'read_from';
```
Wirkt ohne Deploy (der Client liest `read_from` alle 5 Minuten neu).

## Rücksprung
```sql
update public.app_config set value = value - 'fuhrpark:abzug_glocke_zurueck_1121' where key = 'read_from';
```
Keine Daten nachzuspielen. Glocken zu Vorschlägen, die VOR dem Einschalten zurückgezogen wurden, räumt der Schalter
nicht nachträglich ab.
