# Umzug D5 (vormals U5): Stammdaten, Verwaltung, Personalakte, Qualis, Fuhrpark, Dispo-Profile

Jede Entität dieser sechs Schlüssel bekommt ihre Zeile. Geschrieben wird über die Tür des KERN (`kv_zeilen_setzen`, K1-UMZUG-U1, KERN-Migration `u1_kern_schreib_zeile`). Die Anmeldung steht in `20261031500100`, die Teile und die Parität je Zeile in `20261031500000`. Der Client meldet die Domänen in `src/lib/umzug/d5Zeilen.js` an.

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

## Write-Skew: Regeln über mehrere Einträge

Mit der Tür je Zeile kollidieren nur noch Schreibungen auf dieselbe Zeile. Das Inventar unten kommt aus dem Repository-Code (Prüfungen auf der ganzen Liste vor dem Schreiben). Jede Regel hat eine Lösung und eine Bank: `src/__tests__/umzug-d5/d5-regeln-pglite.test.js`, Fall „zwei Geräte gleichzeitig“.

| Regel | Domäne | Quelle im Code | Lösung | Bank-Ergebnis |
|---|---|---|---|---|
| R-F1 Kennzeichen eindeutig | fuhrpark | `fuhrpark/logic.js` `fahrzeugFehler` | (c) Server-Regel `trg_41_d5_regeln` | Eines geht durch, das andere bekommt „D5-Regel R-F1“ (23505) |
| R-F2 Kinder (Ereignisse, Kosten, Versicherungen, Dokumente, Protokolle, OFFENE Fahrzeug-Anfragen) nur mit Fahrzeug | fuhrpark | Löschen `repository.js:921` (schliesst offene Anfragen) | (c); erledigte Alt-Anfragen blockieren das Löschen nicht | „D5-Regel R-F2“ (23503) |
| Ein Halter je Fahrzeug, Perioden ohne Überlappung, zweites Fahrzeug nur mit Grund | fuhrpark | `zuordnen`, `zuordnungPeriodeFehler`, `fahrzeugAndersBesetzt` | (a) `zuordnungen` bleibt BLOB (CAS des Schlüssels) | Kollision des Schlüssels wie heute |
| R-V1 Dokumenttyp-Name eindeutig | verwaltung | `verwaltung/logic.js` `dokumentTypFehler` | (c), Meldung nennt den Namen | „D5-Regel R-V1“ |
| R-V1 auch beim Wiederherstellen eines Typs aus dem Papierkorb | verwaltung | `dokumentTypWiederherstellen` | Client bei EIN: „Ein aktiver Dokumenttyp heißt schon …“, dahinter (c) | Client-Meldung, nichts geschrieben |
| R-V2 auch beim Wiederherstellen eines Dokuments | verwaltung | `dokumentWiederherstellen` | Client bei EIN: „Der Dokumenttyp dieses Dokuments ist nicht aktiv …“, dahinter (c) | Client-Meldung, nichts geschrieben |
| R-V2 Typ in den Papierkorb nur ohne lebende Träger | verwaltung | `dokumentTypLoeschen` | (c): ein lebendes Dokument braucht einen aktiven Typ | „D5-Regel R-V2“ |
| R-V3 Typ endgültig löschen nur ohne Dokument | verwaltung | `dokumentTypEndgueltigLoeschen` | (c): jedes Dokument braucht einen Typ in Liste oder Papierkorb | „D5-Regel R-V3“ |
| Urlaubskonto (Buchung, Storno, Übertrag) | verwaltung | `urlaubKonto[<ma>]` | (b) Die Konto-Zeile ist der Wächter. Gleiches Ergebnis heißt dort dieselbe Buchung, also ist die Idempotenz korrekt | Benannte Kollision `urlaubKonto/<ma>` |
| PSA-Bestand (Bestellung, Storno) | verwaltung | `psaArtikel[<id>].bestand` | (b) Die Artikel-Zeile ist der Wächter. **Offen (KERN v2d ③):** Bei gleichem Ergebnis zweier Gesten (z. B. je 1 Stück vom selben Bestand) gilt die zweite als erledigt, ein Abgang geht verloren. Gemeldet; Bank `KERN_ROT.v2d_idempotenz_zaehler` (it.fails) | Bei verschiedenem Ergebnis: benannte Kollision |
| Standard- und Dubletten-Pflege der Typen (einmalig) | verwaltung | `dokumentTypenStandardVersion` / `…DublettenVersion` | (c) R-V1: Beide Läufe legen dieselben Namen an. Die Versions-Zeile allein schützt seit KERN v2d (Idempotenz) nicht mehr, denn beide setzen denselben Wert | „D5-Regel R-V1“ |
| Wiederherstellen aus einem Papierkorb („bereits wiederhergestellt“) | verwaltung | Papierkorb-Eintrag | (b) Der Papierkorb-Eintrag wird mit `alt` entfernt | Benannte Kollision |
| Austritt und Wiedereintritt, Bearbeiten derselben Fiche | stammdaten | `mitarbeiter[<id>]` + `austritte[<id>]` | (b) Die Fiche-Zeile ist der Wächter | Bank (b) je Domäne |
| Fiche-Kennung beim Anlegen schon vergeben | stammdaten | `mitarbeiterAnlegen` | (b) Geburt mit `alt` = null | Benannte Kollision |
| Doppelte Anlage über `clientRequestId` (Schulung, Kosten, PSA, Dokument) | verwaltung | Idempotenz | Kein Write-Skew: Der Schlüssel stammt aus EINEM Browser, und die Basis enthält die erste Anlage | Keine eigene Bank |
| Personalnummer und E-Mail eindeutig | stammdaten | Keine Regel im Code (grep) | Nicht neu eingeführt. Es gibt nichts zu schützen, das je-Zeile-Schreiben schwächt nichts | Keine Bank |
| Qualis, Personalakte, Dispo-Profile | — | Keine Regel über mehrere Einträge gefunden | — | — |

Zu den Server-Regeln (c):
- Über die Tür kommt die Ablehnung als Fehler mit `d5Regel` = `R-..` und der Meldung ohne das Präfix der Tür (`d5RegelFehler`, `src/lib/umzug/d5Zeilen.js`).
- Der alte Zustand bei INSERT ist der vorhandene Wert des Schlüssels. So gilt beim Upsert-Rückfall des Clients (`insert … on conflict do update`) eine Altlast nicht als neue Verletzung. Ein echtes INSERT prüft gegen leer.
- Fehlt die KERN-Migration (u1_kern_schreib_zeile), also `schreib_zeile_an`, verhält sich der Auslöser wie bei AUS.
- Sie greifen nur bei `schreib_zeile.<d>` = `ein`. Bei AUS bleibt das Verhalten unverändert; die Bank „Schalter AUS“ prüft das.
- Sie lehnen nur ab, was eine Schreibung NEU verletzt. Altlasten (Prod: 3 Dokumente ohne Typ) blockieren nichts.
- Weil alle Schreiber die Zeile `app_state` sperren, sieht die Prüfung immer den letzten Stand.

Der Rollback der Regeln steht im Kopf von `20261031500200`.

## Bekannte Grenzen

- **KERN v2c:** Fehlt die RPC `kv_zeilen_setzen` (KERN-Migration u1_kern_schreib_zeile nicht eingespielt), fällt der Client auf den heutigen Weg zurück (ZEILE_BLOB); Bank (f) grün.
- **Outbox:** Eine wartende Schreibung geht mit der Basis vor der Unterbrechung in Zeilen nach (`nachsenden`, wie `zeilenDomaeneAnmelden` des KERN v2). Ohne gespeicherte Basis (Wartendes von vor dem Einschalten) gilt der heutige Weg.
- **Zahl-ids:** Eine Fiche in `app:stammdaten.mitarbeiter` mit Zahl-id und ein Feld des Werts außerhalb der Spezifikation gehen den heutigen Weg (ganzer Wert). Das ist sicher, aber nicht je Zeile.
