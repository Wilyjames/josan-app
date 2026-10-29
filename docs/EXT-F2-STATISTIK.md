# EXT – Welle F2: Statistik/Projekte (7) und QM (4)

Stand 29.10.2026, Zweig `ext/f2-statistik` (Basis `f08d036d0` = `ext/domaenen-ef`), Agent K3-F2-STATISTIK (Konto 3).
Auftrag: #20 6492896022 (Block 4). Kanal: #36. Plan: `docs/EXT-DOMAENEN-EF.md` §3 (F2). Migrationsbereich `0930xx`.
Staging und Prod sind **nicht angefasst**, nichts geschaltet.

## 1. Vorher: kein Weg (Prüfung nach #36 6493041660)

Für keinen der elf Schlüssel gab es vorher einen Spiegel (`kv_spiegel_quellen`, `kvs_*`), eine Lesequelle (`kv_lese_quellen`,
`kvLeseQuellen.js`) oder einen Fall in `lese-faelle.json`. Die Tabellen der Übernahme vom 12.09 (`20260912220000`: `projekte`,
`nachtraege`, `kunden_katalog_preise`, `statistik_*`) sind eine einmalige Reprise ohne Spiegel und ohne Leseweg. Kein Client liest sie.
Sie bleiben unberührt.

## 2. Form der Werte (aus dem Code)

| Domäne = Schlüssel `state:<d>` | Schreiber im Code | Spezifikation (`kv4_teile`) | Tabelle |
|---|---|---|---|
| `statistik` | `modules/statistik/repository.js` | `zuordnungen` objekt, `eigeneKosten` liste, `papierkorb` liste, `einstellungen` wert | `statistik_kv_eintraege` |
| `statistik_befunde` | `modules/statistik/befunde.js` | `befunde` liste | dito |
| `statistik_entscheidungen` | `modules/statistik/entscheidungen.js` | `entscheidungen` liste | dito |
| `statistik_wirtschaftregeln` | `demoWeltRest.js`, `wirtschaft.js` | der ganze Wert (wert) | dito |
| `projekte` | `modules/projekte/repository.js` | Liste mit `id` | dito |
| `nachtraege` | dito | Liste mit `id` | dito |
| `kundenkataloge` | dito (`katalogSetzen`) | Objekt (Schlüssel = Identität) | dito |
| `nichtkonformitaeten` | `lib/audit/nichtkonformitaeten.js` | Liste mit `id` | `qm_kv_eintraege` |
| `qm_freigaben` | `modules/projekte/qmFreigabe.js` | Objekt | dito |
| `auditmappen` | `data/repositories/auditMappe.js` | Liste mit `id` (`AM-…`) | dito |
| `nachfassen` | `modules/audit/nachfassenRepository.js` | `eintraege` objekt | dito |

Felder außerhalb der Spezifikation hält die Form (trg_96, Rest).

## 3. Gebaut

**Migration `20261031093000_ext_f2_statistik_qm_form.sql`:**
- Zwei Tabellen (quelle, teil, eintrag_id, daten, kv_version). RLS: Lesen `app_state_lesbar(quelle)`, **keine Schreib-Policy**,
  Realtime-Publikation. Klassen: beide referenz (wie `material_kv_eintraege`; die Klasse folgt dem Schlüssel, Wache `wache2`: die Quell-Schlüssel überleben die Werksrückstellung).
- Je Domäne `kvs_<d>` (`kv4_spiegeln`) und `kvs_<d>_paritaet` (`kv4_paritaet`), Spiegel-Register `kv_spiegel_quellen`.
  Der **Spiegel ist aus**, solange `app_config.kv_spiegel.<d>` nicht `an` ist.
- Je Domäne die Lesequelle `kv4` in `kv_lese_quellen`. Schalter `read_from["kvs:<d>"]` fehlt = `kv` = 3.5.5.
- Additiv. `role_permissions` nicht berührt, keine Policy an bestehenden Tabellen, kein KV geschrieben. Rückweg im Kopf.
  Manifest: `ausstehend.20261031093000` (70 Einträge).

**Client (nur der eigene Block):** `src/data/kvLeseQuellen.js` (11 Domänen), `src/data/kvSpiegelKv4.js` (11 Spiegel),
`src/__tests__/w4/lese-faelle.json` (11 Fälle; damit deckt `w4-lese-tabellen-pglite` die 16 Rollen mit ab).

**Bank `ext-domaenen/f2-statistik-qm-16-pglite`:** 11 Domänen × 3 Werte × {tables, dual, kv} × 16 Rollen = 1584 Fälle,
Spiegel aus = kein Schreiben und Rückfall auf KV, Spiegel-Register + Parität 0, Client = Server, keine Schreib-Policy.
Ohne Migration EXIT=1 (16/16 rot), mit Migration EXIT=0 (16/16).

## 4. Weg auf Staging und Prod (Deploy-Agent, je Schritt Inhaber-OK; hier nichts geschaltet)

Wie `docs/EXT-DOMAENEN-EF.md` §5, je Domäne `d`:
```
# Migration 20261031093000 einspielen (Staging), dann:
# Spiegel einschalten (app_config.kv_spiegel.<d> = "an") und füllen: kv_spiegel_angleichen('<d>', true)
node scripts/w2-kv/kv-spiegel.mjs paritaet <d> --staging
node scripts/w4/lese-schalter.mjs form       --dom <d> --ref sbiwnyrmfroabvnbjslj --ja
node scripts/w4/lese-schalter.mjs quittieren --dom <d> --ref sbiwnyrmfroabvnbjslj --ja
node scripts/w4/lese-schalter.mjs schalten   --dom <d> --modus dual   --ref sbiwnyrmfroabvnbjslj --ja
node scripts/domaenen/retest-e.mjs --ref sbiwnyrmfroabvnbjslj --dom <d> --modus dual
node scripts/w4/lese-schalter.mjs schalten   --dom <d> --modus tables --ref sbiwnyrmfroabvnbjslj --ja
node scripts/domaenen/retest-e.mjs --ref sbiwnyrmfroabvnbjslj --dom <d> --modus tables
# Rückweg jederzeit: --modus kv
```

## 5. Grenzen

- Rechte = Seed-Stand auf PGlite. Die Tür folgt Prod automatisch (`app_state_lesbar` je Schlüssel).
- Wie E entlastet F2 nur das Lesen, nicht die Schreib-Kollisionen (ganzer Blob mit CAS).
