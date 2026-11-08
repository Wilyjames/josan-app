# EXT – Plan F2: Planung/Koordination und Kanäle

Stand 29.10.2026, Zweig `ext/f2-planung` (Basis `f08d036d0`), Agent K3-F2-PLANUNG (Konto 3). Auftrag: #20 6492896022 (Block 5).
Muster: `docs/EXT-DOMAENEN-EF.md` §3 (F2). Staging und Prod **nicht angefasst**, nichts geschaltet, `role_permissions` nicht berührt.

## Gebaut

| Migration | Tabelle | Domäne → Schlüssel · Spezifikation (aus dem Code) |
|---|---|---|
| `20261031094000_ext_f2_planung.sql` | `planung_kv_eintraege` | `ketten` (Liste, id) · `planungsfaelle` (Liste, id) · `steuerfaelle` (`faeden` Objekt) · `lehren` (Liste, id) · `finanzen` (`rechnungen`/`ausgaben`/`kostenmodell` Listen, `matpreise`/`reglinks`/`regZeit` Objekte, `margeZiel` im Rest) · `distanzmatrix` (`eintraege` Objekt) · `aufgabenerinnerung`, `aufgabenerinnerung_zurueck` → `state:aufgabenerinnerung-zurueck` (Objekt) · `smart_bilanz` → `state:smart-bilanz` (`wochen` Liste, id = `woche`) |
| `20261031094100_ext_f2_kanaele.sql` | `kanal_kv_eintraege` | `chatindex` (Liste von Zeichenketten → `wert`) · `sakrakanal` (`messages` Liste, id) · `lnklaerung` (Liste, id) |

Je Domäne: `kvs_<d>` = `kv4_spiegeln`, `kvs_<d>_paritaet` = `kv4_paritaet`, Spiegel-Register (`kv_spiegel_quellen`, aus bis
`app_config.kv_spiegel.<d>` = an), Lesequelle `kv4` (`kv_lese_quellen`; `read_from["kvs:<d>"]` fehlt = `kv`). Tabellen: RLS-Lesen
`app_state_lesbar(quelle)`, keine Schreib-Policy, Realtime-Publikation. Manifest: `ausstehend.20261031094000` (49),
`ausstehend.20261031094100` (25). Spiegel-Register: je Domäne eine Anweisung (`s01-quellen-register` ⑦).

**Klasse folgt den Schlüsseln (`KOMPLETT_LEEREN`, Wache `wache2`; Delta 29.10 nach PRÜFER-5 6494424884):**
- `planung_kv_eintraege` = `referenz`. Acht der neun Schlüssel überleben die Werksrückstellung. `state:planungsfaelle` wird geleert, und seine Zeilen gehen über den Spiegel mit dem Schlüssel.
- `kanal_kv_eintraege` = `betrieb`. `chatindex`, `sakrakanal` und `lnklaerung` werden geleert, die Tabelle geht mit.
- `smart_bilanz` liegt deshalb in der Planungstabelle. Sie überlebt die Rückstellung. In einer `betrieb`-Tabelle würde der Werksreset ihre Zeilen löschen, während der KV sie behält.

Client (nur eigener Block): `src/data/kvLeseQuellen.js`, `src/data/kvSpiegelKv4.js`, `src/__tests__/w4/lese-faelle.json` (12 Fälle a/b).

## Nicht gebaut: `ln:*` und `ln:sakra:*`

Keine `app_state`-Schlüssel (kein `sGet`/`sSet`): `ln:<Kasten>` ist die Dokument-ID im Datencenter (`datencenter/logic.js`,
`baustelleCascade.js`), `ln:sakra:<Name>` das Kennwort der Eingabesperre (`SakraLnBereich.jsx`, `eingabeBeginnt`). Kanäle = 4 Schlüssel.

## Bänke

| Bank | rot → grün |
|---|---|
| `w4/w4-lese-tabellen-pglite` (lese-faelle: 12 Domänen × a/b × 16 Rollen, Register Client = Server) | ohne Migration EXIT=1 (14 rot: Register, 12 Domänen, Zählung) → EXIT=0, 77/77 |
| `ext-domaenen/f2-planung-kanaele-pglite` (Retest `--dom` trocken dual→tables→kv 16/16, Mutationsprobe, fremde Form smart-bilanz, keine Schreib-Policy, Standard kv) | ohne Migration EXIT=1 (`domaine inconnu ketten`) → EXIT=0, 4/4 |
| `w2/m02-manifest-rekonstruktion-pglite` | ohne Manifest-Einträge EXIT=1 → EXIT=0 |
| Nachbarn: `e-standard-kv-355` (deckt die 12 Schlüssel mit ab), `e-domaenen-16`, `w4-lese-tabellen-client`, `migrationen-versionen-eindeutig`, `r34-kaskade-*`, `r332-spiegel-inkrementell`, `ext13-*` | EXIT=0 |

## Weg auf Staging (Deploy-Agent, je Schritt Inhaber-OK)

Wie `docs/EXT-DOMAENEN-EF.md` §5, je Domäne `d` der 12: Migrationen einspielen → `kv_spiegel.<d>` an + `kv_spiegel_angleichen(<d>, true)`
→ `kv-spiegel.mjs paritaet` → `lese-schalter form/quittieren/schalten --modus dual` → `retest-e.mjs --dom <d> --modus dual` → `tables` → Retest.
Rückweg jederzeit `--modus kv`. Grenze: `state:smart-bilanz` in alter Wurzel-Listen-Form → Spiegelfehler notiert, Tür liefert den KV.
