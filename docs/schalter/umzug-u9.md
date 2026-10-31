# UMZUG D9 (Los U9 « Rest ») — jede Domäne ihre Zeile

Stand 31.10.2026. Branch `feat/umzug-u9-rest`, auf dem KERN K1-UMZUG-U1 (`066f9191b`, cherry-pick).
Kein Prod-Zugriff durch das Los. Die Schritte unten führt der Deploy-Agent aus, **je Domäne**, eine nach der anderen.

## Was gebaut ist

| Migration | Inhalt |
|---|---|
| `20261031540000_d9_zeilentabelle_ohne_spiegel.sql` | Tabelle `rest_kv_eintraege` (eine Zeile je Entität, `daten jsonb`, `kv_version`) + Spiegel `kvs_<d>` / Parität / Register für die sieben Schlüssel ohne Spiegel: `baustelle_delete_audit`, `admin_reset_audit`, `showroom`, `abschluss`, `app_ui` (`app:ui`), `woerterbuch`, `erloeszuordnung` |
| `20261031540100_d9_index_tuer.sql` | Tür `d9_index_setzen(p_key, p_ops)` für `state:fileindex` und `state:chatindex` (Listen von Kennungen, die der KERN nicht je Eintrag kann). CAS je Kennung (`erwartet`), Zeile je Kennung in `kv_zeilen`, KV-Kopie in derselben Transaktion. Prüfung `d9_index_paritaet(key, anwenden)` |
| `20261031540200_d9_kern_anmeldung.sql` | 41 Zeilen in `kv_zeilen_domaenen` (`los = 'D9'`), damit `kv_zeilen_setzen` (KERN) diese Domänen schreibt |

Client: `src/lib/umzug/d9.js` meldet dieselben 41 Domänen an (`zeilenDomaeneAnmelden`) und hängt die Index-Tür an den KERN-Haken (`zeilenTuerSetzen`). Geladen wird das Modul in `src/main.jsx:12`.

**Querschreiber.** Kaskade, Backup/Reset, Demo, Duplikation, Löschgeste und Eigen-Weg rufen alle `sSet` auf. Bei EIN schreibt der Haken die Zeile. Die Bank prüft, dass dabei keine Blob-Schreibung entsteht. Demo-Schlüssel (`demo:`) gehen immer den heutigen Weg.

## Schalter

`app_config.read_from["schreib_zeile.<domaene>"] = "ein"`, je Domäne. Fehlt der Eintrag oder hat er einen anderen Wert, gilt AUS: Es bleibt der heutige Weg, Byte für Byte.

Domänen am KERN (`<d>` = Name in `kv_zeilen_domaenen`):
chat, dispomsgs, baustellenfotos, dateien_status, dateien_archiv, dokumentation_regeln, ln_postfach, statistik, statistik_befunde, statistik_entscheidungen, projekte, nachtraege, kundenkataloge, qm_freigaben, nichtkonformitaeten, nachfassen, auditmappen, anschlaege, anschlag_lesungen, brett, brettack, ketten, lehren, steuerfaelle, distanzmatrix, finanzen, aufgabenerinnerung, aufgabenerinnerung_zurueck, buero, bueroabschluss, buerokonfig, monatsabschluss, lnklaerung, sakrakanal, baustelle_delete_audit, admin_reset_audit, showroom, abschluss, app_ui, woerterbuch, erloeszuordnung.

Domänen an der Index-Tür: fileindex, chatindex.

Ohne Schalter, weil schon eine Zeile je Entität: `file:*`, `foto:*` (Zeile `kv_dateien_stand`), `geo:*`, `geoadr:*`, `route:*` (Zeile `geo_cache`) und `statistik_wirtschaftregeln` (ein einziger Wert). Jede Entität ist hier ein eigener KV-Schlüssel, also ist der CAS des Schlüssels schon der CAS je Zeile.

## Runbook je Domäne `<d>` (Schlüssel `<k>`)

**1. Vorschau.** Zählung KV gegen Tabelle:

```sql
select public.kv_spiegel_angleichen('<d>', false);   -- Spiegeltabelle ↔ KV (Domänen aus 20261031540000 : vorher kv_spiegel.<d> = an)
select public.kv_zeilen_rueckfuellen('<d>', false);  -- KERN : gelesen / neu / bereits
-- Index :
select public.d9_index_paritaet('<k>', false);       -- kv / zeilen / fehlt / ueberzaehlig
```

**2. Sicherung.** Den Schlüssel exportieren:

```sql
copy (select key, version, value from public.app_state where key = '<k>' or key ~ '<muster>') to stdout;
```

**3. Neue Spiegel.** Nur für die sieben Domänen aus `20261031540000`:

```sql
update public.app_config set value = value || '{"<d>": "an"}' where key = 'kv_spiegel';
select public.kv_spiegel_angleichen('<d>', true);
```

**4. Rückfüllen** der Zeilen:

```sql
select public.kv_zeilen_rueckfuellen('<d>', true);   -- bzw. d9_index_paritaet('<k>', true)
```

**5. Schalter an:**

```sql
update public.app_config set value = value || '{"schreib_zeile.<d>": "ein"}' where key = 'read_from';
```

Die Browser lesen die Karte innerhalb von 5 Minuten neu.

**6. Zählprüfung.** Vorgabe: `abweichend = 0`, `fehlen_in_zeilen = 0` bzw. `fehlt = 0`, `ueberzaehlig = 0`. Dazu 24 h lang `ausstand_*` für `<k>` beobachten.

```sql
select public.kv_zeilen_paritaet('<d>');
select public.d9_index_paritaet('<k>', false);
```

**7. Rollback.**

```sql
update public.app_config set value = value - 'schreib_zeile.<d>' where key = 'read_from';
```

Die KV bleibt durchgehend gültig, denn der Server zieht sie bei jeder Zeilen-Schreibung nach. Nichts muss zurückgespielt werden.

## Bewusst offen

- **`dokumentkatalog`, `baustellenfotos_papierkorb`.** Die Kennung ist zusammengesetzt (`kv_lese_quellen.spec.id` = `[version, beobachtetAb]` bzw. `[baustelleKey, id]`). Der KERN schreibt Listen nur über `id`. Bis der KERN eine Kennungsregel je Teil kennt, bleibt es beim heutigen Weg, ohne Schalter.
- **`monatsabschluss`, `buerokonfig`, `bueroabschluss` (Eigen-Schlüssel).** Ein Konto, das nur seinen Teil liest, rechnet seine Änderung gegen diesen Teilstand. Die Tür vergleicht `alt` mit dem vollen Eintrag und meldet dann einen Konflikt. Daten gehen nicht verloren, aber die Geste wird abgewiesen. Einschalten erst, wenn der KERN die Eigen-Sicht berücksichtigt, oder nur für Konten mit voller Sicht.
- **Basis fehlt.** Hat der Browser einen Schlüssel nie gelesen, schreibt der Haken den ganzen Wert. Das ist das Verhalten des KERN.
- **Outbox.** Für die Index-Tür gibt es kein eigenes `nachsenden`. Was offline wartet, geht nach dem Neuladen als Blob, wie bei der generischen KERN-Tür.
- **KERN `066f9191b`, Nachtrag (8).** Fehlt `kv_zeilen_setzen` auf dem Server (PGRST202), wirft die generische Tür, statt auf den Blob zurückzufallen. Die Bank `d9-pglite` › NACHTRAG (8) ist dafür absichtlich ROT und wird mit dem neuen KERN grün. Die Index-Tür fällt schon heute zurück (grün). **Vor dem Einspielen von 20261031540200 keinen Schalter einschalten.**
- **Beobachtung für K1-U1.** Ein Gerät, das zuvor über die Tür geschrieben hat (`nachlesen`, `nachKollision`), bekommt beim späteren Rückfall auf den Blob `Kollision: <k>`, obwohl es den Schlüssel neu gelesen hat. Mit einem frischen Gerät läuft der Rückfall sauber durch.
- **Nachtrag (6).** D9 sendet nur `alt`, nie `version`. **Nachtrag (7).** Entfernen über die Tür ist für alle D9-Domänen mit Einträgen grün: Keiner ihrer Schlüssel steht in `LISTEN_FORMEN`, `entfernenNehmen` greift also nicht.
