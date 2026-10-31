# Umzug D5 (vormals U5): Stammdaten, Verwaltung, Personalakte, Qualis, Fuhrpark, Dispo-Profile

Jede Entität dieser sechs Schlüssel bekommt ihre Zeile. Geschrieben wird über die Tür des KERN (`kv_zeilen_setzen`, K1-UMZUG-U1, Migration `20261031160000`). Die Anmeldung steht in `20261031500100`, die Teile und die Parität je Zeile in `20261031500000`. Der Client meldet die Domänen in `src/lib/umzug/d5Zeilen.js` an.

| Domäne (Schalter) | Schlüssel | Entitätstabelle(n), über den Spiegel trg_95 im selben Statement |
|---|---|---|
| `stammdaten` | `app:stammdaten` | `mitarbeiter` (Fiche, `source_key` = id) |
| `verwaltung` | `state:verwaltung` | `urlaub_konto`, `ma_dokumente`, `dokument_typen` |
| `personalakte` | `state:personalakte` | `personalakte_kv_dokumente`, `medizinisch_zugriffe` |
| `qualis` | `state:qualis` | `ma_kv_qualis` |
| `fuhrpark` | `state:fuhrpark` | `fahrzeuge`, `fuhrpark_kv_eintraege` |
| `dispoprofile` | `state:dispoprofiles` | `dispo_profile` |

Alle Domänen schreiben zusätzlich `kv_zeilen` (eine Zeile je Eintrag, mit Version). Teile ohne Entitätstabelle (z. B. `verwaltung.maFunktionen`, `stammdaten.preis`) haben ihre Zeile nur in `kv_zeilen`.

- **Schalter:** `app_config.read_from["schreib_zeile.<domäne>"] = "ein"`. Standard ist AUS: fehlt der Wert oder steht etwas anderes, gilt der heutige Weg, byte-gleich.
- **Rechte:** Es ändert sich nichts. Die Tür ist INVOKER, die KV-Kopie wird mit der RLS des Aufrufers geschrieben.
- **Mitarbeiter-Konto:** Ein Schlüssel, den das Konto „en part“ gelesen hat, geht nie durch die Tür. Er bleibt auf dem Eigen-Weg.
- **`ma_dokumente`:** `trg_60_planbar` spielt wie geschrieben (Entscheid vom 27.10).

## Reihenfolge je Domäne `<d>` (eine Domäne nach der anderen)

### 1. Vorschau: KV gegen Tabelle zählen

```sql
select public.kvs_<d>_paritaet();                   -- kvs_stammdaten_paritaet, kvs_verwaltung_paritaet, … (dispoprofile: kvs_dispoprofile_paritaet)
select public.kv_spiegel_angleichen('<d>', false);  -- Vorschau des Spiegels, schreibt nichts
select public.kv_zeilen_rueckfuellen('<d>', false); -- nur zählen: gelesen / neu / bereits
select public.kv_zeilen_paritaet('<d>');            -- vor dem Rückfüllen: fehlen_in_zeilen = kv_eintraege
```

Weiter nur, wenn alle drei Bedingungen gelten:
- `fehlt` = 0
- `abweichend` = 0
- `fehler_24h` = 0

Ausnahme `stammdaten`: `ohne_fiche_aktiv` ist bekannt und wird nur notiert. `kv_spiegel.<d>` muss `an` sein. Für `verwaltung` gilt das auch für `verwaltung_dokumente`.

### 2. Sicherung: Export des Schlüssels

```sql
select key, version, updated_at, value from public.app_state where key = '<schlüssel>';
```

Das Ergebnis als Datei ablegen. Die Datei enthält keine Tokens, gehört aber zu den Personaldaten (Stammdaten, Personalakte): Sie wird nur intern abgelegt.

### 3. Rückfüllen und Schalter an

```sql
select public.kv_zeilen_rueckfuellen('<d>', true);
update public.app_config set value = value || '{"schreib_zeile.<d>": "ein"}'::jsonb where key = 'read_from';
```

Die Browser lesen die Karte innerhalb von 5 Minuten neu.

### 4. Zählprüfung (nach 15 min und nach 24 h)

```sql
select public.kv_zeilen_paritaet('<d>');   -- abweichend = 0, fehlen_in_zeilen = 0 (neue Einträge über die Tür), schalter = true
select public.kvs_<d>_paritaet();          -- fehlt = 0, abweichend = 0, fehler_24h = 0
```

Dazu `system.ausstand_*`: Kollisionen und Abbrüche für den Schlüssel sollten auf 0 fallen. Eine Kollision derselben Zeile ist erlaubt: Sie ist benannt, und nichts wird überschrieben.

### Rollback: Schalter aus

```sql
update public.app_config set value = value - 'schreib_zeile.<d>' where key = 'read_from';
```

Die KV bleibt durchgehend gültig, denn die Tür zieht sie in derselben Transaktion nach. `kv_zeilen` bleibt als Spur stehen. Die Anmeldung muss nur dann entfernt werden, wenn der KERN selbst zurückgerollt wird: `delete from kv_zeilen_domaenen where los = 'D5'`.

## Bekannte Grenzen

- **KERN 066f9191b:** Fehlt die RPC `kv_zeilen_setzen` (Migration nicht eingespielt), fällt der Client nicht auf den heutigen Weg zurück. Die Geste scheitert dann mit einem Fehler (Fehler 8 laut Review U1). Deshalb den Schalter erst einschalten, wenn der korrigierte KERN eingespielt ist.
- **Outbox:** Eine Schreibung, die wegen eines Netzfehlers wartet, wird für diese Domänen noch als ganzer Wert nachgesendet. Die generische Tür des KERN hat kein `nachsenden`.
- **Zahl-ids:** Eine Fiche in `app:stammdaten.mitarbeiter` mit Zahl-id und ein Feld des Werts außerhalb der Spezifikation gehen den heutigen Weg (ganzer Wert). Das ist sicher, aber nicht je Zeile.
