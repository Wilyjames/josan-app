# Umzug D7 (Los U7): Anträge, LN, Lohn — Schalter `read_from["schreib_zeile.<d>"] = "ein"` — Runbook

Stand: gebaut am 31.10.2026, **nicht geschaltet**. 7 Domänen ziehen je Zeile um, 9 bleiben BLOB (Write-Skew bzw. KERN v2d); alle Schalter stehen auf AUS.
Migrationen: KERN `20261031161100`–`20261031161500` (K1-UMZUG-U1 v2c, Commit c52db4b7b, gemergt) und
`20261031520000_umzug_d7_zeilen_anmelden.sql` (dieses Los, byte-gleich zur Fassung aus r363.6, meldet noch lohnkonfig an) und
`20261031520100_umzug_d7_lohnkonfig_abmelden.sql` (Folge-Migration: meldet lohnkonfig/D7 wieder ab, ZEILE → BLOB; eine
eingespielte Migration wird nie geändert, Review R42 A1). Client: `src/lib/umzug/d7Zeilen.js`, geladen von `src/main.jsx`.
Bank: `src/__tests__/umzug-d7/d7-schreib-zeile-pglite.test.js`.
Nicht in D7: `state:fuelreq`, `state:fuelwk`, `state:tankbelegzuordnung` (Los U5-kraftstoff), `state:lohnsaetze` (Los U3).

## Domänen und Write-Skew-Regeln (Pflicht-Nachtrag Review U5)

Beim Schreiben je Zeile kollidieren nur noch Gesten an **derselben** Zeile. Jede Regel, die über mehrere
Einträge geht, ist deshalb einzeln entschieden. Lösung (a) heißt: Die Domäne bleibt **BLOB** und wird nicht
angemeldet, es gilt der CAS des Schlüssels wie heute, auch wenn der Schalter gesetzt ist. „Zeile“ heißt: Die
Regel liegt ganz in einer Zeile, zwei gleichzeitige Gesten an ihr ergeben eine benannte Kollision.
Bank: `src/__tests__/umzug-d7/d7-schreib-zeile-pglite.test.js`, Block „Write-Skew“. Dort versuchen je Regel
zwei Geräte gleichzeitig, sie zu verletzen.

| Domäne | Regel über mehrere Einträge | Lösung |
|---|---|---|
| antraege | Überschneidung Urlaub/Abwesenheit je Person (`abwesenheitUeberschneidung`), Doppel je `clientRequestId` | (a) BLOB |
| sonstige_antraege | ein offener Tausch je Schicht (`gleicheTauschCase`), ein Check-in je `zuweisungRef` | (a) BLOB |
| lnanfragen | eine offene Anforderung je Kasten, Mahnzähler | (a) BLOB |
| lohnkonditionen | eine Kondition je Schlüssel + gültig ab (`konditionAm`) | (a) BLOB |
| lohnexporte | ein „aktuell“ je `exportSchluessel` (Ablösung) | (a) BLOB |
| lohnklaerung | Nummernkreis `K-<monat>-NNN` (höchste + 1) | (a) BLOB |
| azkkorrektur | Inhalts-Garde (gleiche Korrektur in der Minute), betrifft die AZK-Summe (Geld) | (a) BLOB |
| azkeinstellungen | Inhalts-Garde (gleiche Einstellung in der Minute) | (a) BLOB |
| lohnkonfig | keine Regel über Felder, aber die Werte sind Zahlen und Texte ohne Objekt-Knoten. Die Erzeugungsbasis des KERN v2d erkennt sie nie, die Geste ginge immer den heutigen Weg | (a) BLOB |
| ln | ein Nachweis je Kasten (Woche/Block/Tag); Ablehnungszähler, Datei-Garde und `clientRequestId` im selben Kasten | Zeile = Kasten |
| nachweis | ein Eintrag je Person/Monat | Zeile = `<maId>\|<monat>` |
| lohnkosten | eine Kostenliste je Periode (Geld) | Zeile = Periode |
| lohn | keine Regel über Einträge (Lohndateien je `id`) | Zeile = Datei |
| lohnabschluss | „abgerechnet“ je Person im Monat | Zeile = **Monat**, d. h. zwei Personen desselben Monats kollidieren benannt |
| lohnfreigabe | eine Freigabe je Person/Monat; Umhängen alter Freigaben beim Umbenennen | Zeile = `<maId>\|<monat>`; das Umhängen ist eine **BLOB-Geste** |
| lohnsonderfall | ein Fall je Schlüssel; Umhängen beim Umbenennen (alle Fälle mit dem Präfix des alten Namens) | Zeile = Fall; das Umhängen ist eine **BLOB-Geste** (CAS auf den ganzen Schlüssel, auch bei EIN) |

Regeln über Schlüssel hinweg (Monat zu → keine Freigabe oder Korrektur mehr; Klärung offen → keine Freigabe)
hat der CAS je Schlüssel auch heute nicht geschützt. Sie bleiben unverändert, die Server-Wachen wie
`baustelle_lohnmonate_gesperrt` gelten weiter. Die BLOB-Domänen ziehen erst um, wenn der KERN `pruefen` hat
(bei U1 angefragt) oder die Regel als Server-Wache steht.

Die Schritte unten gelten nur für die **7 Zeilen-Domänen**. Bei den BLOB-Domänen bewirkt der Schalter nichts.


## Vor dem Schalten (Voraussetzung)

Der KERN v2e (faa4c2e47, mit v2d, `pruefen` und B1) ist gemergt. Er behebt die Fehler (6) Version-CAS, (7) Entfernen über die Tür (auch
`kv_zeilen.daten` NULL statt JSON-null) und (8) Rückfall bei fehlender RPC. Die D7-Bank hat keinen erwarteten
roten Fall mehr (`KERN_ROT_LISTE` leer). Ein Entfernen (Kaskade, LN-Kasten löschen, Lohnfreigabe oder
Sonderfall entfernen) geht bei EIN über die Tür, mit der Entfernen-Ankündigung der Listen-Wache.

## Pro Zeilen-Domäne (eine nach der anderen, kleine zuerst: lohnsonderfall, nachweis, lohnfreigabe …)

### 1. Vorschau (nur lesen): Zählung KV gegen Tabelle
```sql
select public.kv_zeilen_rueckfuellen('<d>', false);   -- gelesen / neu / bereits
select public.kv_zeilen_paritaet('<d>');              -- kv_eintraege, zeilen, abweichend, fehlen_in_zeilen
select public.kv_spiegel_angleichen('<d>', false);    -- Spiegel kvs_<d> (Lesen): fehlt/ueberzaehlig/abweichend = 0
```

### 2. Sicherung: Export des Schlüssels
```sql
select key, version, value, updated_at from public.app_state where key = 'state:<schluessel>';
```
Ergebnis außerhalb der DB ablegen (Deploy-Ablage, nicht ins Repo).

### 3. Rückfüllen und Schalter an
```sql
select public.kv_zeilen_rueckfuellen('<d>', true);
insert into public.app_config (key, value) values ('read_from', '{"schreib_zeile.<d>":"ein"}'::jsonb)
on conflict (key) do update set value = public.app_config.value || excluded.value;
select public.schreib_zeile_an('<d>');   -- erwartet: true
```
Die Browser lesen die Karte innerhalb von 5 Minuten neu. Bis dahin schreiben sie den Blob wie heute. Die Tür
antwortet nur bei EIN, und der Blob bleibt gültig.

### 4. Zählprüfung (nach 1 h und nach 24 h)
```sql
select public.kv_zeilen_paritaet('<d>');           -- abweichend = 0, fehlen_in_zeilen = 0, zeilen = kv_eintraege
select public.kv_spiegel_angleichen('<d>', false);  -- Spiegel weiter 0
```
Dazu `kv_kollision_zaehler` / event_log `ausstand_nachsenden_abgebrochen` für den Schlüssel: Sie sollen fallen.
Bleiben nach dem Schalten trotzdem Blob-Schreibungen übrig, dann ist das ein Geste, die sich nicht als Zeilen
ausdrücken lässt (Strukturänderung oder mehr als 200 Einträge). Dafür gilt der heutige Weg.

### 5. Rollback: Schalter aus
```sql
update public.app_config set value = value - 'schreib_zeile.<d>' where key = 'read_from';
select public.schreib_zeile_an('<d>');   -- erwartet: false
```
Wirkt sofort am Server (die Tür antwortet `aus`, der Client fällt auf den Blob zurück). Die KV-Kopie war
die ganze Zeit gültig, denn die Tür schreibt sie in derselben Transaktion. Alle Leser (Spiegel, `read_from kvs:<d>`)
bleiben deshalb richtig. `kv_zeilen` bleibt stehen. Wird später wieder geschaltet, dann zuerst Schritt 1 und 3
erneut ausführen (Rückfüllen zählt `bereits`; abweichende Zeilen vorher mit der Parität prüfen).

## Rechte

Die Tür ist INVOKER. Die KV-Kopie schreibt der Aufrufer mit seiner RLS und mit allen Wachen auf `app_state`.
Wer den Schlüssel heute nicht schreiben darf, schreibt auch keine Zeile. Wer in Teilsicht liest (MA bei ln;
antraege und sonstige_antraege bleiben ohnehin BLOB), bekommt die Tür im Client nicht und schreibt weiter über `app_state_eigen_schreiben`.
`role_permissions`, Policies, Grants und Matrizen bleiben unberührt (Bank: Rechte-Hash vor/nach 20261031520000 + 20261031520100).

## Offen
- Outbox: Seit KERN v2 geht, was offline gewartet hat, in Zeilen nach (Basis von vor dem Ausfall). Ein Eintrag aus
  der Zeit vor der Tür geht weiter als Blob.
- lohnabschluss: Die Zeile ist der Monat (siehe oben).
- Die 8 BLOB-Domänen: Sie warten auf `pruefen` im KERN oder auf Server-Wachen.
- Restore: Ein Wert, der ganz neu aus der Sicherungsdatei gebaut ist (kein gelesener Knoten), hat für den KERN v2d
  keine Erzeugungsbasis. Er geht den heutigen Weg (CAS auf den ganzen Schlüssel), es geht nichts verloren. Dasselbe
  gilt für mehr als 200 Einträge.
