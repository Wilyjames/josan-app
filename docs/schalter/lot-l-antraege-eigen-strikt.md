# Schalter `antraege_eigen_strikt` (AUS = Standard) — LOT L · F-L2-2 (11.11.2026)

Migration `20261111419500_lot_l_antraege_eigen_nur_mit_id.sql` · Bank `src/__tests__/lot-l-f-l2-2/antraege-homonym-eigen-strikt-pglite.test.js`
(PGlite; `LOTL_OHNE=1` spielt die Welt ohne die Migration = rot: 3 von 6).

Vom Chef des Loses entschieden als « lot_l.antraege_eigen_strikt » ; abgelegt wie die übrigen Schalter des Loses L unter
`app_config` Schlüssel `read_from`, Feld `antraege_eigen_strikt` (dieselbe Lesart, ein Schalter = ein Feld).

## Was

`state:antraege`, Mitarbeiter-Sicht (`app_state_ma_antraege_sicht`, Projektor « antraege » des MA-Teils der Spec).

AUS: wie heute — ein Antrag OHNE `maId` gehört jedem, der den gleichen Namen trägt: ein Namensvetter liest `detail`,
`grund` und die AU des anderen (Bank ①). Diese Fuite ist in Produktion (Körper = Manifest `fa943865…`).
EIN: « mein Antrag » = `maId` gleich der eigenen Akte (`app_state_ma_akte`), nicht mehr der Name. Die Team-Sicht
(Abwesenheit: id, name, maId, von, bis, status, `typ: abwesend`) bleibt unverändert; Anträge MIT `maId` waren für den
Namensvetter schon vorher zu.

Wirkung bei EIN (Einschränkung, Entscheid des Inhabers, PROTOCOLE §5): ein Mitarbeiter liest seinen EIGENEN alten Antrag
ohne `maId` nicht mehr ganz (höchstens die Abwesenheit, wenn er im Team des Tages steht), bis die `maId` nachgetragen ist
(Bank ④). `datei_name_eindeutig` (Lot L `…1940`) schließt nur die Datei, nicht die Zeile (Bank ⑤).

## Reihenfolge, Garde, Rückweg

- Staging → Produktion. Der Client ändert sich nicht. Unabhängig von den 17 Migrationen des Loses L (keine teilt eine Funktion mit ihr).
- Garde: die Migration ersetzt den Körper NUR, wenn er der Produktions-Körper ist (md5 des Quelltexts mit zusammengezogenen
  Leerzeichen = `fa943865a72847f23141e1eed0167c0e`) oder schon dieser; sonst nur ein NOTICE, nichts ersetzt (Konvention von
  `20261103172100`). Deshalb nach dem Einspielen, VOR EIN, lesend prüfen (muss `true` sein):

  ```sql
  select position('LOT L F-L2-2' in prosrc) > 0 from pg_proc
   where oid = to_regprocedure('public.app_state_ma_antraege_sicht(text, jsonb, text, text)');
  ```
  Hinweis 22.11.2026 (Hotfix 20261122140000, `docs/schalter/antraege-ohne-maid-name-eindeutig-1122.md`): NACH dieser Aufpfropfung liefert die Abfrage oben `false` — der Marker steht dann als `LOT-L F-L2-2 [20261122140000]` im Körper (damit ein erneutes Einspielen von 20261111419500 die Aufpfropfung nicht entfernt). Dann stattdessen prüfen: `position('LOT-L F-L2-2 [20261122140000]' in prosrc) > 0`.
- Sofort wirksam: nein — Schalter. Idempotent, rührt keine Daten an.
- Rückweg: Schalter entfernen (AUS = Körper von vorher, Wort für Wort) ; ganz zurück: den Block
  `app_state_ma_antraege_sicht` aus `20261103172100` neu einspielen.

```sql
insert into public.app_config (key, value) values ('read_from', '{"antraege_eigen_strikt": "ein"}')
on conflict (key) do update set value = public.app_config.value || excluded.value;
-- zurück:
update public.app_config set value = value - 'antraege_eigen_strikt' where key = 'read_from';
```

Vor EIN prüfen (lesend, nur Zahlen): wie viele Anträge tragen keine `maId`?

```sql
select count(*) ohne_maid, count(*) filter (where e ->> 'typ' = 'krank') davon_krank
  from public.app_state a, jsonb_array_elements(case when jsonb_typeof(a.value::jsonb) = 'array' then a.value::jsonb else '[]' end) e
 where a.key = 'state:antraege' and btrim(coalesce(e ->> 'maId', '')) = '';
```
