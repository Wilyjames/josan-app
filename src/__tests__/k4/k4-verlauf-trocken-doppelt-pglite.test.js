// ============================================================
//  29.10.2026 · K4-VERLAUF-TROCKEN (Koordinator #43 6501959058) — Prod-Befund :
//  Trockenlauf „neu 273“, Anwenden „neu 185“, danach Trockenlauf „neu 0“ ;
//  die Differenz 88 = Anstieg von „bereits“. Nachgestellt auf PGlite (alle
//  Migrationen) mit der Funktion, die Deploy ruft (verlauf_uebernahme_aus_kv,
//  letzte Definition : 20261026200700_p15_verlauf_append_only.sql), und mit
//  scripts/schalter/verlauf-pruefen.mjs.
//   ① N = 12 ids, davon 2 in zwei state:eventlog*-Zeilen doppelt (14 Vorkommen) :
//     trocken neu = 14 (N+2, je Vorkommen), anwenden neu = 12 (N), bereits = 2,
//     danach trocken neu = 0 / bereits = 14 ; verlauf-pruefen GLEICH, kv_doppelt = 2.
//   ② verlauf-pruefen sagt die beiden Zahlen VORHER voraus : uebernahme_trocken_neu
//     (Vorkommen ohne Schlüssel) = trocken neu, uebernahme_neu (ids ohne Schlüssel)
//     = anwenden neu, uebernahme_doppelt = die Differenz.
//   ③ Lesart : die Differenz ist uebernahme_doppelt, NICHT kv_doppelt — ein Doppel,
//     dessen id schon übernommen ist, zählt in kv_doppelt, aber in keinem „neu“.
//   ④ verlauf.md und BETRIEB-VERLAUF-TABELLE.md tragen die Lesart.
//  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { pruefen } from "../../../scripts/schalter/verlauf-pruefen.mjs";

let db;
const q = async (sql) => (await db.query(sql)).rows;
const lesen = async (sql) => {
  await db.exec("begin transaction read only");
  try { return (await db.query(sql)).rows; } finally { await db.exec("rollback"); }
};
const eintrag = (i) => ({ id: `vt-${i}`, ts: `2026-10-2${i % 9}T08:00:00Z`, domaene: "einsatz", aktion: "test", akteur: "X" });
const kv = (key, ids) => q(`insert into public.app_state (key, value, version) values ('${key}', '${JSON.stringify(ids.map(eintrag))}', 1)
  on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1`);
const uebernahme = async (anwenden) => (await q(`select public.verlauf_uebernahme_aus_kv(${anwenden}) r`))[0].r;
const zeilen = async () => (await q(`select count(*)::int n from public.event_log where quelle_key = 'verlauf' and idempotenz_key like 'verlauf:vt-%'`))[0].n;
const n = (x) => Number(x);

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await q("delete from public.app_state where key like 'state:eventlog%'");
  // 12 ids ; vt-11 steht in state:eventlog UND im Archiv, vt-12 im Archiv UND in einer Tranche
  await kv("state:eventlog", [1, 2, 3, 4, 11]);
  await kv("state:eventlog_archiv", [5, 6, 7, 8, 11, 12]);
  await kv("state:eventlog_tag_2026-10-20", [9, 10, 12]);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("K4-VERLAUF-TROCKEN · Trockenlauf zählt Vorkommen, Anwenden ids", () => {
  it("① 2 doppelte ids : trocken N+2 = 14, anwenden N = 12 (bereits +2), danach trocken 0 ; Parität GLEICH", async () => {
    const vor = await pruefen(lesen);
    expect(n(vor.kv_eintraege)).toBe(14);
    expect(n(vor.kv_ids)).toBe(12);
    expect(n(vor.kv_doppelt)).toBe(2);

    const t1 = await uebernahme(false);
    expect(t1).toMatchObject({ angewendet: false, gelesen: 14, neu: 14, bereits: 0, ohne_id: 0, unlesbare_zeilen: 0 });
    expect(await zeilen(), "der Trockenlauf schreibt nichts").toBe(0);

    const a = await uebernahme(true);
    expect(a).toMatchObject({ angewendet: true, gelesen: 14, neu: 12, bereits: 2 });
    expect(t1.neu - a.neu, "Differenz = Anstieg von bereits").toBe(a.bereits - t1.bereits);
    expect(await zeilen()).toBe(12);

    const t2 = await uebernahme(false);
    expect(t2).toMatchObject({ neu: 0, bereits: 14 });

    const nach = await pruefen(lesen);
    expect(nach).toMatchObject({ urteil: "GLEICH", exit: 0 });
    expect(n(nach.luecke)).toBe(0);
    expect(n(nach.tab_doppelt)).toBe(0);
    expect(n(nach.kv_doppelt)).toBe(2);
    // je doppelter id genau EINE Zeile, aus einer der beiden KV-Zeilen
    const d = await q(`select idempotenz_key k, count(*)::int c, min(payload ->> 'uebernommen_aus') aus from public.event_log
      where idempotenz_key in ('verlauf:vt-11', 'verlauf:vt-12') group by 1 order by 1`);
    expect(d.map((r) => r.c)).toEqual([1, 1]);
    expect(["state:eventlog", "state:eventlog_archiv"]).toContain(d[0].aus);
    expect(["state:eventlog_archiv", "state:eventlog_tag_2026-10-20"]).toContain(d[1].aus);
  });

  it("② verlauf-pruefen sagt trocken/anwenden vorher voraus (uebernahme_trocken_neu / uebernahme_neu / uebernahme_doppelt)", async () => {
    // neue Lage : vt-13 zweimal (neu), vt-1 ein drittes Mal (schon übernommen)
    await kv("state:eventlog", [1, 2, 3, 4, 11, 13]);
    await kv("state:eventlog_tag_2026-10-21", [13, 1]);
    const p = await pruefen(lesen);
    expect(n(p.uebernahme_trocken_neu)).toBe(2);
    expect(n(p.uebernahme_neu)).toBe(1);
    expect(n(p.uebernahme_doppelt)).toBe(1);
    const t = await uebernahme(false);
    expect(t.neu).toBe(n(p.uebernahme_trocken_neu));
    const a = await uebernahme(true);
    expect(a.neu).toBe(n(p.uebernahme_neu));
    expect(t.neu - a.neu).toBe(n(p.uebernahme_doppelt));
    const p2 = await pruefen(lesen);
    expect(p2).toMatchObject({ urteil: "GLEICH", exit: 0 });
    expect([n(p2.uebernahme_trocken_neu), n(p2.uebernahme_neu), n(p2.uebernahme_doppelt)]).toEqual([0, 0, 0]);
    expect((await uebernahme(false)).neu).toBe(0);
  });

  it("③ Lesart : Differenz = uebernahme_doppelt, nicht kv_doppelt (Doppel schon übernommener ids zählen in keinem „neu“)", async () => {
    const p = await pruefen(lesen);
    // vt-11 ×2, vt-12 ×2, vt-13 ×2, vt-1 ×2 → kv_doppelt 4, aber nichts mehr offen
    expect(n(p.kv_doppelt)).toBe(4);
    expect(n(p.uebernahme_doppelt)).toBe(0);
    const t = await uebernahme(false);
    const a = await uebernahme(true);
    expect(t.neu - a.neu).toBe(0);
    expect(t.neu - a.neu).not.toBe(n(p.kv_doppelt));
  });

  it("④ Runbooks tragen die Lesart", () => {
    const v = fs.readFileSync("docs/schalter/verlauf.md", "utf8");
    expect(v).toMatch(/uebernahme_doppelt/);
    expect(v).toMatch(/je Vorkommen/);
    const b = fs.readFileSync("docs/BETRIEB-VERLAUF-TABELLE.md", "utf8");
    expect(b).not.toMatch(/vorher \+ X\s*$/m);
  });
});
