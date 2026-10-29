# EXT F2 – Unterkunft (7) und Fahrgemeinschaft (6)

Stand 29.10.2026, Zweig `ext/f2-unterkunft` (Basis `f08d036d0` = `ext/domaenen-ef`), Agent K3-F2-UNTERKUNFT (Konto 3).
Auftrag: #20 6492896022, Plan F2 aus `docs/EXT-DOMAENEN-EF.md` §3. Kanal: #36.
Staging und Prod sind **nicht angefasst**: kein Schalter, kein Deploy.

## 1. Was gebaut ist

| Bereich | Migration | Formtabelle | Schlüssel → Lese-/Spiegel-Domäne · Spezifikation |
|---|---|---|---|
| Unterkunft | `20261031092000_ext_f2_unterkunft_form.sql` | `unterkunft_kv_eintraege` (Klasse `referenz`) | `state:unterkunft` → `unterkunft` · Liste `unterkuenfte`; `state:unterkunft_regeln` → `unterkunft_regeln` · Wert; `state:unterkunft_entscheidung_regeln` → `unterkunft_entscheidung_regeln` · Wert; `state:unterkunft_vertraege` → `unterkunft_vertraege` · Liste `vertraege`; `state:unterkunft_zahlungen` → `unterkunft_zahlungen` · Liste `zahlungen`; `state:unterkunft_zuordnungen` → `unterkunft_zuordnungen` · Liste `zuordnungen`; `state:unterkunft:elmarke` → `unterkunft_elmarke` · Liste `marken` |
| Fahrgemeinschaft | `20261031092100_ext_f2_fahrgemeinschaft_form.sql` | `fahrgemeinschaft_kv_eintraege` (Klasse `betrieb`) | `state:fahrgemeinschaft` → `fahrgemeinschaft` · Liste `fahrten`; `state:fahrgemeinschaft_papierkorb` → `fahrgemeinschaft_papierkorb` · Liste an der Wurzel; `state:fahrgemeinschaft_probleme` → `fahrgemeinschaft_probleme` · Liste `probleme`; `state:fahrgemeinschaft_regeln` → `fahrgemeinschaft_regeln` · Wert; `state:fahrgemeinschaft_vorschlaege` → `fahrgemeinschaft_vorschlaege` · Liste `vorschlaege` + Wert `stand`; `state:fahrgemeinschaften` → `fahrgemeinschaften` · Liste `fahrgemeinschaften` |

Je Schlüssel gibt es:
- den Spiegel `kvs_<d>` (`kv4_spiegeln`);
- die Parität `kvs_<d>_paritaet` (`kv4_paritaet`, liest nur die Zeilen dieses Schlüssels);
- eine Zeile im Spiegel-Register `kv_spiegel_quellen`;
- die Lesequelle `<d>` (`kv4`) in `kv_lese_quellen`.

Die Form der Werte stammt aus `src/modules/unterkunft/repository.js`, `elMarke.js` und `src/modules/fahrgemeinschaft/repository.js`. Alles außerhalb der Spezifikation hält die Lese-Form (Rest).

- **Standard:** `kv_spiegel.<d>` fehlt, also ist der Spiegel aus. `read_from["kvs:<d>"]` fehlt, also liest die App über `kv` wie in 3.5.5. Die alten v2-Schalter `read_from.unterkunft` und `read_from.fahrgemeinschaft` sind andere Schalter und bleiben unberührt.
- **Rechte:** Lesen nach `app_state_lesbar(quelle)`, Zeile für Zeile. Es gibt keine Schreib-Policy. `role_permissions` und `rechte_katalog` sind nicht berührt. Die Migrationen sind additiv: kein `drop` und kein `alter` an Bestehendem.
- **Client:**
  - `src/data/kvLeseQuellen.js`: ein eigener Block mit 13 Einträgen.
  - `src/data/kvSpiegelKv92.js`: neue Datei mit den Spiegeln, die `quellenRegister.js` per Import und Spread übernimmt.
  - `src/__tests__/w4/lese-faelle.json`: 13 Fälle, angehängt.
  - Manifest: `ausstehend.20261031092000` (41 Einträge) und `ausstehend.20261031092100` (37 Einträge).

## 2. Bank

`src/__tests__/ext-f2/f2-unterkunft-16-pglite.test.js` prüft sechs Punkte:
- ① Standard: Spiegel aus, also bleiben die Tabellen leer, und die Tür liest `kv`. Einschalten plus `kv_spiegel_angleichen` füllt nur die Tabellen, der KV bleibt gleich.
- ② 13 Domänen × 3 Werte × {tables, dual, kv} × 16 Rollen = 1872 Fälle.
- ③ Spiegel-Register und Parität 0.
- ④ Lese-Register: Client = Server. Die API kann nicht schreiben, und der MA liest `unterkunft_zahlungen` nicht.
- ⑤ `retest-e.mjs --dom` trocken: 16/16 grün, schreibt nichts.
- ⑥ Die Migrationen sind additiv.

Lauf ohne Migrationen und Register: EXIT=1, 19/19 rot. Lauf mit beiden: EXIT=0, 19/19 grün.

## 3. Weg auf Staging (Deploy-Agent, je Schritt Inhaber-OK; hier nichts geschaltet)

```
# Migrationen 20261031092000 und 20261031092100 einspielen; dann je Domäne d (13, siehe oben):
node scripts/w4/lese-schalter.mjs status --staging
# Spiegel an (app_config.kv_spiegel.<d> = "an"), dann füllen: select public.kv_spiegel_angleichen('<d>', true);
node scripts/w2-kv/kv-spiegel.mjs paritaet <d> --staging
node scripts/w4/lese-schalter.mjs form       --dom <d> --ref sbiwnyrmfroabvnbjslj --ja
node scripts/w4/lese-schalter.mjs quittieren --dom <d> --ref sbiwnyrmfroabvnbjslj --ja
node scripts/w4/lese-schalter.mjs schalten   --dom <d> --modus dual   --ref sbiwnyrmfroabvnbjslj --ja
node scripts/domaenen/retest-e.mjs --ref sbiwnyrmfroabvnbjslj --dom <d> --modus dual
node scripts/w4/lese-schalter.mjs schalten   --dom <d> --modus tables --ref sbiwnyrmfroabvnbjslj --ja
node scripts/domaenen/retest-e.mjs --ref sbiwnyrmfroabvnbjslj --dom <d> --modus tables
# Rückweg (jederzeit): schalten --modus kv, dann retest-e.mjs --modus kv
```

`--dom` nimmt auch eine Liste, zum Beispiel `--dom unterkunft,unterkunft_vertraege,unterkunft_zahlungen`.

## 4. Grenzen

- Wie bei E entlastet das nur das **Lesen**. Die Schreib-Kollisionen bleiben, weil jede Geste den ganzen Blob per CAS ersetzt. Dafür bräuchte es „Schreiben je Eintrag“ mit eigenem Inhaber-OK. Das ist hier nicht gebaut.
- Doppelte IDs in einer Liste: `kv4` hält das erste Vorkommen. Die Tür fällt dann über die Form auf den KV zurück und liefert keinen falschen Wert.
- Größe und Version sind auf Prod offen (`bestand.mjs`, Deploy-Agent, nur lesend).
