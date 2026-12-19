# `netz:vorgang_eindeutig_1208` — Schalter `netz:vorgang_eindeutig_1208` — ein Vorgang pro Identität (Doppel Fuhrpark)

08.12.2026, M3-DF (Branche `m3/fuhrpark-dedup-frist-1208`, Basis `b27562e58a` = Prod). `read_from`, nur **Server**. Standard
**AUS** (Schlüssel fehlt). Migration `20261208020500_netz_vorgang_eindeutig.sql`, Inverse
`supabase/rollback/20261208020500_netz_vorgang_eindeutig_inverse.sql`. Voraussetzung: `20261202000520`.
Nicht betroffen: die Doppel der Vorschlags-**Karten** (`netz:vorschlag_eindeutig_1208`, anderes Los).

## Der Fehler (Prod, 08.12, nur Zahlen)
Der `anlass` eines verfolgten Dossiers kommt **jede Woche** neu (Datums-Suffix `_AAAAMMJJ`) und in **zwei Formen**
(`<subjekt>_<datum>` und `plan_fahrzeug_bedarf_<subjekt>_<datum>`, manchmal ohne Datum). Eine neue Woche öffnet einen
weiteren Vorgang, der alte bleibt offen. `fahrzeug_nehmen #2`: 13 offen für 9 Subjekte — 4 Subjekte doppelt.

## Identität
`ablauf_id # nr | subjekt`; Subjekt = `anlass` ohne Präfix `plan_fahrzeug_bedarf_` / `plan:fahrzeug_bedarf:` und ohne
End-Datum (plausibles `AAAAMMJJ`, getrennt durch `_ . : -`). Gilt für **alle** Abläufe (`netz_vorgang_identitaet`).

## AUS (fehlt, « aus », « AN », …)
Die App von vorher, **Byte für Byte**: `netz_motor_vorgang_oeffnen` = Rumpf von `20261202000520` + **eine** Zeile « -- lot VE »
ohne Wirkung (Bank: `prosrc` ohne die Zeile = Basis; Batterie mit = ohne Migration, md5 im Bericht, UTC und Europe/Berlin).

## AN (« an »)
- Der Motor (Beobachtung des Dossiers, Weitergabe, Start) öffnet **und** öffnet erneut **nichts**, solange ein offener Vorgang
  derselben Identität existiert (Antwort `null` = « nichts geöffnet », die alle Aufrufer kennen).
- **Bereinigen** (nie automatisch): `netz_vorgang_eindeutig_bereinigen(p_trocken)` — nur Geschäftsführung (`chefin`, aktiv)
  oder service_role / direkte Sitzung der Pose, sonst 42501.
  - `true` (Standard): **Zählung**, nichts wird geschrieben (auch mit Schlüssel AUS): offen, Identitäten, zu schließen,
    **pro Profil** des Schritts (Vorlage: `profil`, `teile:…`, `ohne`) und pro Ablauf.
  - `false`: Schlüssel AN nötig (55000). Pro Identität bleibt der **neueste** (eroeffnet_am, dann Datum des Suffixes, dann
    anlass, dann id); die anderen offenen werden **geschlossen** (`stand='geschlossen'`, `grund='doppelt_zusammengefuehrt'`,
    `geschlossen_am=now()`), jede Zeile in `netz_vorgang_eindeutig_journal`. **Kein DELETE.**
- **Zurück**: `netz_vorgang_eindeutig_zurueck(p_lauf)` (gleiche Wache) öffnet **genau** die journalisierten Zeilen wieder
  (nur solche, die noch von diesem Geste geschlossen sind), `grund` von vorher.

## Zählung Prod (08.12, nur Lesen)
38 offen → **4** zu schließen, alle `fahrzeug_nehmen #2`, Profil **fuhrpark** (16 offen → 12). Verwaltung 9, Einsatzleiter 7,
LN 2, Kraftstoff 2, Material 1, Teile LN+QM 1: **0**. Kein Doppel in anderer Form (die « plan_ »-Subjekte decken sich nicht mit
den Personen-Subjekten).

## Lieferzustand: AN (Regel der Eigentümerin vom 08.12 — nichts wird ausgeschaltet geliefert)
Reihenfolge der Pose: **vor** `netz:frist_mindest_1208` (so werden nur die 34 bleibenden Vorgänge angehoben).

```sql
-- Allumage (Prod, nach der Pose von 20261208020500)
insert into public.app_config (key, value) values ('read_from', '{"netz:vorgang_eindeutig_1208": "an"}'::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value;
select public.netz_vorgang_eindeutig_bereinigen(true);    -- Zählung: erwartet zu_schliessen = 4 (fuhrpark)
select public.netz_vorgang_eindeutig_bereinigen(false);   -- schließt und journalisiert; die Antwort trägt « lauf »
```
```sql
-- Retour
select public.netz_vorgang_eindeutig_zurueck(null);       -- öffnet genau die journalisierten Zeilen wieder
update public.app_config set value = value - 'netz:vorgang_eindeutig_1208' where key = 'read_from';
```
Lohn: keine Lohn-Tabelle gelesen, kein Betrag berührt (nur `stand`/`grund` von Motor-Vorgängen).

## Zurück
1. `zurueck(<lauf>)` falls nötig. 2. Schlüssel AUS → Öffnen wie vorher. 3. Inverse nur falls nötig (55000 solange AN): öffnet die
journalisierten Zeilen wieder, stellt den Rumpf von `20261202000520` her, entfernt die Hilfen; das Journal bleibt, wenn nicht leer.

## Bank
`src/modules/tagesbericht/__tests__/netz-vorgang-frist-1208-pglite.test.js` (① Dateien, ② AUS = Basis, ③ AN, ⑥ Inverse).
