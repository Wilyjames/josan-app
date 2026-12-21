# Runbook · Schalter `fahrgemeinschaft:vorschlag_glocke_weg_1121` — „Fahrgemeinschaft möglich“ geht mit dem letzten Vorschlag

21.11.2026 (Nacht 1121, Nr. 188, M8.fuhrpark ; Zweig `m8/nuit-fg-vorschlag-glocke-1121`, gestapelt auf Nr. 85).
Client: `src/modules/fahrgemeinschaft/glocken.js` (`fgVorschlagGlockenIds`, `fgVorschlagNochOffen`, rein),
`src/modules/fahrgemeinschaft/repository.js` (`fgVorschlagRepository.entfernen`). Keine Migration.
Bänke: `src/__tests__/m8-nuit-1121/fg-vorschlag-glocke-bleibt.test.js` (KV, EIN + Zeuge der Karten),
`src/__tests__/m8-nuit-1121/fg-vorschlag-glocke-weg-tabellen-pglite.test.js` (Tabellen, AUS und EIN).

## Was der Schalter tut
- AUS (Standard, kein Eintrag): wie bisher in Prod. Die Glocke „Fahrgemeinschaft möglich: <Baustelle>“
  (`fg-vorschlag:<Profil>:<Tag>:<Baustelle>`) bleibt bei den Profilen Fahrgemeinschaft und Einsatzleitung stehen,
  auch wenn der einzige Vorschlag des Tages schon bestätigt oder abgelehnt ist.
- EIN: wird der LETZTE offene Vorschlag eines Tages × einer Baustelle bestätigt oder abgelehnt, zieht der Client
  die beiden Glocken zurück (`glocke_zurueckziehen`, im Hintergrund, in der Glocken-Reihe des Moduls — die
  Entscheidung wartet nicht darauf). Bleibt ein anderer offener Vorschlag für denselben Tag und dieselbe
  Baustelle, bleibt die Glocke.
- Nur der genaue Wert `"an"` schaltet ein (fehlend, `""`, `"aus"`, `"ein"`, `true`, `"AN"` → AUS).

## Einschalten
```sql
update public.app_config set value = value || '{"fahrgemeinschaft:vorschlag_glocke_weg_1121": "an"}'::jsonb where key = 'read_from';
```
Wirkt ohne Deploy (der Client liest `read_from` alle 5 Minuten neu).

## Rücksprung
```sql
update public.app_config set value = value - 'fahrgemeinschaft:vorschlag_glocke_weg_1121' where key = 'read_from';
```
Keine Daten nachzuspielen: eine zurückgezogene Glocke kommt mit der nächsten Berechnung neuer Vorschläge wieder.
Bereits stehengebliebene Glocken (vor dem Einschalten entschieden) räumt der Schalter nicht nachträglich ab.
