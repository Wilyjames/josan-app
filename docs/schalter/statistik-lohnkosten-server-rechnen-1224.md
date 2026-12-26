# Die Summe der Lohnkosten rechnet der Server (24.12.2026)

Kein Schalter. Es läuft, sobald die Migration da ist, die Funktion steht und der Dienstschlüssel im Vault liegt.

## Was sich ändert

Vorher entstand `state:lohnkosten` nur, wenn jemand mit den Lohnsätzen die Rentabilität öffnete. Jetzt rechnet der Server jeden Monat und seine Wochen neu, mit denselben Funktionen wie der Schirm :

| Was hat sich geändert | Wann wird neu gerechnet |
|---|---|
| Plan eines Monats | nach 10 Minuten |
| Ist-Zeit, Lohnsatz, Abwesenheit, Büro, Regeln : dieser und der vorige Monat | nach 10 Minuten |
| dasselbe, andere Monate | nach höchstens 6 Stunden |
| nichts | einmal am Tag |

Quartal und Jahr sind die Summe ihrer Monate. Sie werden erst geschrieben, wenn alle Monate gerechnet sind.

## Einspielen

1. Migration `20261224009200_lohnkosten_server_rechnen_1224.sql`.
2. Edge-Funktion `lohnkosten-rechnen` deployen (Ordner `supabase/functions/lohnkosten-rechnen` : `index.ts`, `kern.js`, `rechner.gen.js`), ohne JWT-Prüfung, wie `netz-vorschlaege`. `eingang.js` wird nicht gebraucht.
3. Nichts einzutragen, wenn das Netz läuft : Adresse und Schlüssel kommen von `netz-vorschlaege` (`tagesbericht_netz_uhr.edge_url`, Vault `netz_vorschlaege_schluessel`). Sonst : `update public.lohnkosten_server_uhr set edge_url = 'https://<ref>.supabase.co/functions/v1/lohnkosten-rechnen' where id = 1;` und ein Vault-Geheimnis `lohnkosten_rechnen_schluessel`.

## Nachsehen (keine Beträge)

```sql
select letzter_tick, letzter_grund from public.lohnkosten_server_uhr;
select monat, gerechnet_am, einsaetze, fehler, fehler_am from public.lohnkosten_server_monate order by monat;
```

`letzter_grund` : `aufgerufen`, `nichts`, `url_fehlt`, `schluessel_fehlt`, `pg_net_fehlt`. Nach rund einer Viertelstunde trägt jeder Monat ein `gerechnet_am` und kein `fehler`.

## Nach einer Änderung an der Lohnrechnung

`node scripts/lohn-server-buendel-1224.mjs`, dann die Funktion neu deployen. Die Bank `lohn-server-1224.test.js` wird rot, wenn das Paket nicht zum Quelltext passt.

## Zurück

`supabase/rollback/20261224009200_lohnkosten_server_rechnen_1224_inverse.sql`. Die letzte Summe bleibt stehen.

## Grenze

Der Plan muss in den Tabellen liegen (`planung = tables`, so in Produktion und Staging). Für einen einzelnen Tag legt der Server nichts ab.

## Nach einer Änderung am Rechnen (neues Paket)

Der Server rechnet jeden Monat ohnehin einmal am Tag. Sofort, nach dem Deploy der Funktion :

```sql
update public.lohnkosten_server_monate set stand_plan = null, aufgerufen_am = null, gerechnet_am = gerechnet_am - interval '11 minutes';
```

## Warum jemand keinen Stundensatz hat (25.12.2026, nur Zahlen)

Die Antwort der Funktion nennt je Monat, wie viele Personen Stunden ohne Stundensatz haben : `schreibweise` (im Plan fast wie genau eine bekannte Person geschrieben), `geloescht` (ohne Austritt aus dem Personal entfernt), `firma`, `platzhalter`, `unbekannt` (nie im Personal angelegt), `spaeter` (Satz gilt erst ab einem späteren Tag), `buero` (Büro-Personal auf einer Baustelle), `leer` (kein Satz eingetragen).

```sql
select created, content::jsonb ->> 'monat' as monat, content::jsonb -> 'ohneSatz' as grund from net._http_response
 where content like '%"ohneSatz"%' order by created desc limit 12;
```

## Stundenkonto (25.12.2026)

« Ohne Baustelle » war im Oktober negativ, weil einbehaltene Stunden als gesparte Kosten zählten. Eine Stunde kostet jetzt in dem Monat, in dem sie gearbeitet wird (`src/modules/lohn/azkKosten1225.js`). Lohn-Monat und DATEV sind unverändert.

## Ein Monat nach dem anderen (26.12.2026, Migration 20261226010500)

Um Mitternacht rief die Uhr vier Monate zugleich, die Funktion wurde viermal abgebrochen (546). Jetzt läuft ein Monat, der fertige ruft den nächsten. Wochen kommen in Teilen zu 8.
Reihenfolge egal ; beides zusammen gibt die Kette : Migration einspielen **und** `lohnkosten-rechnen` neu deployen.

Ein Monat, der scheitert, wartet 10, 20, 40 Minuten … höchstens 6 Stunden. Ändert sich sein Plan, geht es sofort wieder. `letzter_grund` kennt neu `rechnet`.

```sql
select monat, gerechnet_am, versuche, naechster_versuch, fehler, fehler_am from public.lohnkosten_server_monate order by monat;
```

Fehlen Daten, antwortet die Funktion 422 mit dem Grund (`Kein Lohnsatz eingetragen` : im Personal hat niemand einen Satz). Sind Sätze da und im Monat zählt keine Stunde als bezahlt, wird eine Null abgelegt, mit `ohne_satz` ; früher blieb der Monat ohne Summe und mit ihm sein Quartal und sein Jahr.
