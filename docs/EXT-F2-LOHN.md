# EXT – Welle F2: Lohn/Büro (10)

Stand 29.10.2026, Zweig `ext/f2-lohn` (Basis `f08d036d0` = `ext/domaenen-ef`), Agent K3-F2-STATISTIK (Konto 3).
Auftrag: #36 6494162564. Plan: `docs/EXT-DOMAENEN-EF.md` §3 (F2, „Lohn/Büro zuletzt“). Migrationsbereich `0980xx`.
Staging und Prod sind **nicht angefasst**, nichts geschaltet. Muster: `ext/f2-statistik` (`docs/EXT-F2-STATISTIK.md`).

## 1. Vorher: kein Weg

Geprüft auf `f08d036d0`, für alle zehn Schlüssel: kein Spiegel (`kv_spiegel_quellen`, `kvs_*`), keine Lesequelle (`kv_lese_quellen`,
`kvLeseQuellen.js`), kein Fall in `lese-faelle.json`, kein Eintrag in `KV_SPIEGEL`. `quellenRegister.js` führt `state:buero*` nur als
`nurKv`. K3-KOLLISION-SPUR hat keine Commits für F2-Lohn. Der eigene Lesezweig `read_from.lohn` (`lohnsaetze.js`) bleibt unberührt.

## 2. Form der Werte (aus dem Code)

| Domäne = Schlüssel `state:<d>` | Schreiber im Code | Spezifikation (`kv4_teile`) |
|---|---|---|
| `lohn` | Lohnabrechnungen (`lohn/meineAbrechnungen.js`, Form `{ id, monat, fname, fileId, ts }`) | Liste mit `id` |
| `lohnexporte` | `dateien/lohnexport.js` | `items` liste |
| `lohnfreigabe` | `lohn/repository.js` (`<monat>\|<maId>`) | Objekt |
| `lohnkonditionen` | `lohn/repository.js` | Liste mit `id` |
| `lohnsonderfall` | `lohn/sonderfall.js` (`<name>\|<tag>`) | Objekt |
| `nachweis` | `lohn/components/NachweisTab.jsx` (`<maId>\|<monat>`) | Objekt |
| `azkkorrektur` | `lohn/azk.js` | Liste mit `id` |
| `buero` | `lohn/buero.js` | Liste mit `id` |
| `bueroabschluss` | `lohn/buero.js` (`YYYY-MM`) | Objekt |
| `buerokonfig` | `lohn/buero.js` (`maId`) | Objekt |

Alle in **einer** Tabelle `lohn_kv_eintraege`. Felder außerhalb der Spezifikation hält die Form (trg_96, Rest).

## 3. Gebaut

**Migration `20261031098000_ext_f2_lohn_buero_form.sql`:**
- Tabelle `lohn_kv_eintraege`: RLS Lesen `app_state_lesbar(quelle)`, **keine Schreib-Policy**, Realtime. Klasse `betrieb`, sie folgt
  `state:lohn` (wird bei der Werksrückstellung geleert; Wache `wache2`).
- Je Domäne `kvs_<d>` und `kvs_<d>_paritaet` (security definer, für anon/authenticated widerrufen); Spiegel-Register mit **einer
  Anweisung je Domäne** (Wache `s01-quellen-register` ⑦). Der Spiegel ist **aus**, bis `kv_spiegel.<d> = an`.
- Je Domäne die Lesequelle `kv4`. Ohne `read_from["kvs:<d>"]` gilt `kv` = 3.5.5.
- Additiv; `role_permissions` und bestehende Policies nicht berührt. Manifest `ausstehend.20261031098000` (53).

**Client (nur der eigene Block):** `kvLeseQuellen.js`, `kvSpiegelKv4.js`, `lese-faelle.json` (je 10).

**Bank `ext-domaenen/f2-lohn-16-pglite`:**
- ① 10 Domänen × 3 Werte × {tables, dual, kv} × 16 Rollen = 1440 Fälle (Wert, Version, Part/verweigert);
- ② Spiegel-Register + Parität 0, Funktionen security definer und für die API gesperrt;
- ③ Client = Server;
- ④ Tabellen-RLS je Rolle und Schlüssel: Zeilen sichtbar ⇔ KV sichtbar; kein insert/update/delete über die API;
  **Mutationsprobe** `using (true)` → ④ findet die Lücke (u. a. `lohn/mitarbeiter`);
- ⑤ Spiegel aus → keine Zeile, Rückfall auf den KV.
- Ohne Migration und Client-Block EXIT=1 (16/16 rot), mit EXIT=0 (16/16).

## 4. Weg auf Staging und Prod

Wie `docs/EXT-F2-STATISTIK.md` §4, je Domäne `d` (Lohn zuletzt). Nur Deploy-Agent, je Schritt Inhaber-OK.

## 5. Grenzen

- Rechte = Seed-Stand auf PGlite. Die Tür folgt Prod automatisch (`app_state_lesbar` je Schlüssel).
- Wie E und F2 entlastet das nur das Lesen, nicht die Schreib-Kollisionen.
