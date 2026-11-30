# Schalter `fuhrpark:tuev_periode_server_1130` — eine BESTEHENDE Periode wird am Server wie im Browser zum TÜV geprüft

30.11.2026, M3 Welle 4 G4 (Punkt 5, C36). Migration `20261130198400_g4_tuev_periode_bearbeiten.sql` (nach `20261130198100`
zu setzen), Inverse in `supabase/rollback/`. Standard AUS.

## Befund
`fuhrpark_protokoll_pflicht` (196200, `fuhrpark:tuev_sperre_server_1130` AN) prüft nur NEUE Perioden. Die Änderung einer
bestehenden Periode (`zuordnungPeriodeBearbeiten`, repository.js:501/510) prüft nur der Browser : Wiedereröffnen,
`von` vorziehen, `bis` verschieben.

## Was der Schalter tut (`"an"`, zusammen mit `fuhrpark:tuev_sperre_server_1130`)
Für eine Periode mit derselben id in alter und neuer Fassung, mit jemandem am Steuer, außer Widerruf :
1. wiedereröffnet (alt `bis`, neu keins) → TÜV am heutigen Tag ;
2. `von` früher → TÜV am Tag des neuen `von` ;
3. `bis` später (beide gesetzt) → TÜV am Tag des neuen `bis`.
Meldung wie im Browser. Nie strenger : Schließen und Verkürzen gehen immer ; unlesbare Grenzen (keine nackte Datumsangabe,
kein ISO-Zeitstempel mit Zone) oder unlesbarer TÜV : keine Ablehnung. Bank : die ECHTE `zuordnungPeriodeBearbeiten`
liefert Urteil und geschriebenen Wert ; der Server urteilt in allen 11 Fällen gleich.

## Einschalten
Prod 30.11 : 21 Fahrzeuge, 0 mit abgelaufenem TÜV, 2 laufen in 60 Tagen ab ; 15 Perioden.
```sql
update public.app_config set value = value || '{"fuhrpark:tuev_periode_server_1130": "an"}'::jsonb where key = 'read_from';
```

## Rücksprung
`value - 'fuhrpark:tuev_periode_server_1130'` (nie DELETE). Vollständig : die Inverse (Körper von 198100, `_fz_zeitpunkt` weg).
**Reihenfolge (Regel)** : ERST die Inverse von 198400, DANN die von 198100 — nie die Inverse von 198100 allein. Beide
schreiben `fuhrpark_protokoll_pflicht` neu : die Inverse von 198400 gibt den Körper von 198100 zurück (und nimmt
`_fz_zeitpunkt` weg), die von 198100 den Prod-Körper davor (196200, `b93c29ad…`). Allein gespielt überschriebe die
Inverse von 198100 auch die TÜV-Prüfung von 198400 (still, `_fz_zeitpunkt` bliebe verwaist), und eine spätere Inverse
von 198400 setzte 198100 wieder ein.

## Bank
`src/__tests__/v4-g4/tuev-periode-bearbeiten-pglite.test.js`.
