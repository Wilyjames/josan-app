# `netz:kette_start_d2_1204` — Schalter `netz:kette_start_d2_1204` (Server + Edge + Client) — der Start einer Kette ist ein D2-Fakt

04.12.2026, M10, Los T2 (Familie a). Migrationen `20261204200210_netz_kette_start_d2.sql` (Gruppe „kette“) und
`20261204200230_netz_motor_t2.sql` (Motor, gemeinsam mit `netz:regel_server_1204`). Standard **AUS**.
Inversen: `supabase/rollback/20261204200210_…_inverse.sql`, `20261204200230_…_inverse.sql`.

## Warum
`neueinstellung` (S12, `kette:aufnahme`) und `nachweis_ablauf` (S17, `kette:erneuerung_nachweis`; S14–S16 sind Regeln der App)
hatten **keinen** am Server sichtbaren Starter: der Lauf sah nur Glocke, Kalender, Ende, Schritt, Ereignis.

## Was am Server liegt
`tagesbericht_netz_ereignisse_kette()` (service_role, definer, `search_path ''`, stable) gibt `{ typ, objekt }` zurück für
Ketten aus `app_state` `state:ketten`:
- `kette` ∈ {`aufnahme`, `erneuerung_nachweis`}, `eroeffnetAm` in den letzten 30 Tagen (Text-Vergleich, Form geprüft: ein
  unmögliches Datum wirft nichts), nicht abgebrochen, Id `<kette>:…` nicht leer;
- `objekt` = `k` + 19 Zeichen md5 der Ketten-Id — stabil, **ohne Namen** (die Id kann einen Namen tragen; er verlässt die
  Funktion nie). Nie gelesen: `kontext`, `basis`, `schritte`, `eroeffnetVon`, `details`.
- Andere Ketten (abwesenheit, neuer_auftrag, baustellenende, audit_probe, erneuerung_tuev/_fuehrerschein/_material) **nicht**:
  ihr Ablauf hat schon einen Server-Starter (S03, S20, S31, S32, S96, S56, U09) — ein Fakt, ein Auslöser. TÜV und Führerschein gehören außerdem einem anderen Fenster (T4+T5).

## Was der Schalter tut
- **AUS**: Edge ruft die Gruppe nicht; `netzLauf` bekommt keine `ketten`; Motor-Lage und jedes Urteil = gestern (Bank: Inverse
  gespielt, Vergleich). Client: „Was wäre“ wie gestern.
- **AN**:
  - Edge: Gruppe „kette“ → `t2FaktenAufteilen` → Quelle `kette:` → S12/S17 (D1 „ja“, Stufe 1) → Vorschlag **Stufe ≤ 1**.
  - Motor (`netz_motor_ereignisse`): liest die Gruppe zusätzlich; `netz_motor_fakt_da` beurteilt `kette:aufnahme` /
    `kette:erneuerung_nachweis` (Fakt da / weg → Schließung „signal_weg“), **nur** wenn die Gruppe gelesen wurde; sonst `null`
    wie gestern (nie geschlossen).
  - Client (`netzKetteStartAn()`, `schalterAn`): „Was wäre“ bietet den Start einer Kette an (neu: `neueinstellung` über S12;
    `nachweis_ablauf` steht schon über S14–S16 in der Liste, ein Ablauf = ein Eintrag).

## Grenzen
- Wird eine Kette mit `vorherId` neu verschlüsselt, ist das Objekt neu (anderer md5) → ein zweiter Vorschlag ist möglich; der
  Index verhindert nur exakte Doppel.
- `neueinstellung` trägt `schutz: person`, Stufe ≤ 1.

## Kontrolle
`select public.tagesbericht_netz_ereignisse_kette();` → Liste `{typ, objekt}` ohne Namen.

## Einschalten (M3)
1. Migrationen 20261204200210, dann 20261204200230 (nach GO).
2. Edge `netz-vorschlaege` neu verteilen (`LAUF_VERSION` 2026-12-04.1).
3. `update public.app_config set value = value || '{"netz:kette_start_d2_1204": "an"}'::jsonb where key = 'read_from';`

## Rücksprung
`value - 'netz:kette_start_d2_1204'`: sofort AUS (Edge, Motor, Client). Inversen nur von Hand, nur bei AUS (sonst 55000);
200230 gibt beide Motor-Körper von gestern Byte für Byte zurück. Keine Daten berührt.

## Bank
`netz-t2-starter-1204.test.js` (③, ④) und `netz-t2-starter-1204-pglite.test.js` (④, ⑥ Motor md5 + Urteil, ⑦, ⑧).
