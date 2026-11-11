# Runbook · Mietmaterial: eine Zeile je Mietvorgang · Schalter `material:miete_zeilen`

> LOT A, 11.11.2026, Zweig `a/lot-a-miete-zeilen-1111`. Migration `20261111101000_lot_a_miete_zeilen.sql`.
> **Dieses Dokument schaltet nichts.** Umlegen darf nur der Deploy-Agent, und nur mit OK des Inhabers.
> Refs stehen hier nur als `<Staging-Ref>` / `<Prod-Ref>`. Token und Konten kommen aus der Umgebung und werden nie ausgegeben.

## 1. Worum es geht

Der Mietmaterial-Teil (10.11.) legt seine Mietvorgänge in `state:material.miete`. Dieser Teil stand in keiner
Spezifikation. Jede Miet-Geste schrieb deshalb den **ganzen** Wert `state:material` mit dem CAS des Schlüssels:

- zwei Personen der Materialwirtschaft an zwei **verschiedenen** Mietvorgängen kollidierten;
- jede andere Schreibung von `state:material` (Ausgabe, Rückgabe, Inventar …) warf eine Miet-Geste zurück.

Mit dem Schalter geht eine Miet-Geste als **Zeile**: nur der geänderte Mietvorgang und seine Journal-Zeile (`audit`),
über die Tür des KERNS (`kv_zeilen_setzen`, CAS je Zeile). Im Lese-Spiegel `material_kv_eintraege` liegt dann
eine Zeile je Mietvorgang (`teil = 'miete'`, `eintrag_id` = id des Mietvorgangs).

Alles andere bleibt: die fünf Prüfungen der Miet-Tür (Recht `darfSchreiben("material")`, Monat geschlossen, Grund,
`clientRequestId`, Journal), nichts wird gelöscht (Stornieren / Archivieren / Wiederherstellen), Beträge nur für
die Geld-Profile.

## 2. Der Schalterwert: genau `"an"`, alles andere ist AUS

| Wert in `app_config.read_from["material:miete_zeilen"]` | Wirkung |
|---|---|
| fehlt (Standard) | **AUS**: Server und Client wie vor dieser Lieferung |
| `"an"` | **AN** |
| jeder andere Wert (`"ein"`, `true`, `"AN"` …) | **AUS** |

- Client: `schalterAn("material:miete_zeilen")` (`src/data/backendFlag.js`), gelesen in
  `src/modules/material/schreibZeile.js` (`mieteZeilenAn`). Der Browser liest `read_from` höchstens alle 5 Minuten neu.
- Server: `public.material_miete_zeilen_an()`.
- **Der Schalter wird nie von Hand in `app_config` gesetzt.** Er gehört zu drei weiteren Dingen (Tür-Anmeldung,
  Spiegel-Spezifikation, Form), die zusammen umgelegt werden müssen. Das tut **eine** Funktion, siehe 4.
- Voraussetzung wie für jede Zeilen-Domäne: `schreib_zeile.material` = `"ein"` (auf Prod seit 31.10.) und
  `kv_spiegel.material` an. Ohne `schreib_zeile.material` bleibt alles beim ganzen Wert, auch mit diesem Schalter.

## 3. Reihenfolge der Inbetriebnahme

1. **Client ausliefern** (Schalter fehlt): nichts ändert sich. Der Client kann den Teil schon als Zeile schicken,
   tut es aber nur bei `"an"`.
2. **Migration `20261111101000` einspielen**: legt drei Funktionen an und stellt `kvs_material_voll` auf
   „Spezifikation je Schalter“. Bei AUS ist die Spezifikation Zeichen für Zeichen die bisherige (9 Teile).
   Keine Daten, kein Schalter.
3. Manifest: `ausstehend` `20261111101000` in `supabase/baseline/manifest-abweichungen.json` nach dem Einspielen
   und einem neu gelesenen Production-Manifest entfernen.
4. **Umlegen** (Abschnitt 4), Staging vor Prod.

Client vor Migration, Schalter schon `"an"` (Fehlbedienung) oder Schalter nach einem Rückweg noch im Browser-Cache:
die Tür antwortet 22023 „Teil miete unbekannt“, der Client nimmt den heutigen Weg (ganzer Wert). Nichts geht verloren.

## 4. Umlegen und Rückweg

Als Eigentümer (SQL über die Management-API; kein Konto der Anwendung und auch `service_role` darf die Funktion nicht rufen):

```sql
select public.material_miete_zeilen_schalten(true);    -- EIN
select public.material_miete_zeilen_schalten(false);   -- Rückweg (AUS)
```

Die Funktion läuft in **einer Transaktion** unter der Sperre der KV-Zeile `state:material` (Schreiber warten kurz):

| Schritt | EIN | AUS |
|---|---|---|
| Vorprüfung | `miete` fehlt oder ist eine Liste von Objekten mit eindeutiger Text-id; sonst Abbruch (22023), nichts geändert | — |
| Schalter | `read_from["material:miete_zeilen"] = "an"` | Wert entfernt |
| Tür | `kv_zeilen_domaenen` „material“: 4 Teile + `miete` | wieder 4 Teile |
| Spiegel | `kv_lese_quellen` „material“: 9 Teile + `miete` | wieder 9 Teile |
| Übernahme | Tür-Zeilen (`kv_zeilen_rueckfuellen`, nur fehlende) und Spiegel-Zeilen (`kv4_spiegeln`) aus dem KV-Wert | keine (die Zeilen bleiben als Spur) |
| Beweis | Form neu, `kv_lese_paritaet('material')`: `abweichend`, `unlesbar`, `form_fehlt` müssen 0 sein, sonst **EXCEPTION und alles rollt zurück** | dasselbe |

- `app_state` wird nicht geschrieben: kein Mietvorgang wird geändert, verschoben oder gelöscht. Die Zeilen sind Kopien.
- Die Antwort nennt `mietvorgaenge`, `spiegel_zeilen_miete` und `paritaet`. Erwartet: `spiegel_zeilen_miete` =
  `mietvorgaenge`, `paritaet.gleich` = 1, `paritaet.abweichend` = 0.
- Ein zweiter Aufruf mit demselben Wert ändert nichts.
- Beim ersten EIN gleicht `kv4_spiegeln` den ganzen Schlüssel an (wie `kv_spiegel_angleichen`). Bei gesundem
  Spiegel schreibt das nur die neuen `miete`-Zeilen. Nach einem Rückweg entfernt ein erneutes EIN Spiegel-Zeilen,
  die der KV nicht mehr trägt (abgeleitete Kopien, keine Fachdaten).
- Nach AUS bleiben die `miete`-Zeilen in `material_kv_eintraege` und `kv_zeilen` stehen. Keine Spezifikation liest
  sie; `kv4_paritaet` und `kv_zeilen_paritaet` können sie als Überhang anzeigen. Maßgeblich ist `kv_lese_paritaet`.

## 5. Abnahme (24 h, wie `umzug-kern.md` §1)

```sql
select public.kv_lese_paritaet('material', false);          -- abweichend 0, form_fehlt 0, unlesbar 0
select count(*) from public.kv_spiegel_fehler where domaene in ('material', 'lese_material') and am > now() - interval '24 hours';   -- 0
select jsonb_array_length(value::jsonb -> 'miete') from public.app_state where key = 'state:material';
select count(*) from public.material_kv_eintraege where quelle = 'state:material' and teil = 'miete';   -- dieselbe Zahl
```

`kv_zeilen_paritaet('material')` dient nur der Anzeige (KERN-Runbook).

## 6. Alte Clients im gemischten Betrieb

Ein Browser mit altem Bundle kennt den Teil nicht und schreibt `miete` weiter als ganzen Wert mit dem CAS des Schlüssels.

- Jede Zeilen-Schreibung hebt die Version des Schlüssels: sein veralteter Blob kollidiert wie heute und wird auf dem
  frischen Stand wiederholt. Er überschreibt keine Zeile.
- Schreibt er auf frischem Stand, zieht der Nachzieh-Auslöser (`trg_97_u1_kv_zeilen_blob`) die Tür-Zeilen nach und
  setzt die Marke `kv_zeilen_fremd`; der Spiegel folgt wie bei jeder Schreibung.
- Die Tür vergleicht `alt` mit dem **KV-Text**: eine Zeilen-Geste, die auf einem Stand von vor seiner Schreibung
  gebaut wurde, bekommt für denselben Mietvorgang `konflikt` und schreibt nichts.

## 7. Was als Zeile geht, was als ganzer Wert

| Geste | Weg bei AN |
|---|---|
| Mietvorgang anlegen, ändern, Rückgabe bestätigen / zurücknehmen, Stornieren / Archivieren, Wiederherstellen | Zeile (`miete` + `audit`) |
| derselbe Mietvorgang von zwei Personen | zweite: **benannte Kollision** („Mietvorgang „…“ wurde inzwischen von jemand anderem geändert — nichts wurde überschrieben“) |
| Geste an einem Regel-Teil (`inventar`, `bewegungen`, `rueckgaben`, `verbrauch`, `nichtErhalten`, `baustellenQr`) | ganzer Wert wie heute (Write-Skew, r363.7.1) |
| der Teil `miete` verschwindet aus dem Wert, doppelte ids, mehr als 200 Änderungen, Sicherung / Werksreset | ganzer Wert wie heute |
| Mitarbeiter-Konto (Teilsicht) | nie die Zeilen-Tür; `miete` erreicht es auf keinem Leseweg (Migration `20261110110100`, Bank ⑤) |

`miete` trägt keine Regel über mehrere Mietvorgänge (jede Prüfung liest einen Mietvorgang), deshalb keine Wächter-Zeile.

## 8. Rechte

Unverändert: keine Policy, kein Grant an eine Rolle der Anwendung, kein `role_permissions`. `kv_zeilen_setzen` ist
SECURITY INVOKER. `material_kv_eintraege` behält die Policy `app_state_lesbar(quelle)`.

## 9. Bänke

- `src/__tests__/lot-a/miete-zeilen-pglite.test.js`: AUS = heute (und das Rot: Kollision an zwei verschiedenen
  Mietvorgängen), Umlegen, Tür, echter Repository auf zwei Geräten, Mitarbeiter, Rückweg.
- `src/__tests__/k1/r3637-u4-material-anmeldung-eng-pglite.test.js`, `src/__tests__/k1/umzug-u4-material-pglite.test.js`,
  `src/__tests__/miet-material/ma-sicht-ohne-miete-pglite.test.js`: unverändert grün.
