// ============================================================
//  R3.4 · 27.10.2026 — 20261029165100 : ④ EXAKT STATT LIKE.
//  `baustelle_tabellen_loeschen` suchte « semaine|bloc » mit LIKE '%clef%' :
//  `W|1` traf `W|10` … `W|19`. Jetzt nur als ganzes Segment.
//   ① der gelöschte Kasten: `W|1`, `W|1|0`, `ln:W|1|0` weg ;
//   ② die Nachbarn `W|10`, `W|2`, `W|0`, `XW|1` bleiben BYTE-IDENTISCH
//      (ganze Zeile als jsonb vorher = nachher), ihr plan_bloecke-Block auch ;
//   ③ Trockenlauf zählt dasselbe, löscht nichts.
//  Die Bank-Tabelle ist eine Fixture (Klasse betrieb), kein Recht wird geändert.
//  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "./bugs947/l15/_pglite-dekor.js";

const W = "05.10-11.10.26";
const SUB = "00000000-0000-4000-8000-00000000f401";
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)",
    [JSON.stringify({ sub: SUB, user_role: "administrator", role: "authenticated" })]);
  try { return await fn(); } finally { await db.query("select set_config('request.jwt.claims', '', false)").catch(() => {}); }
}
const KEYS = [`${W}|1`, `${W}|1|0`, `ln:${W}|1|0`, `${W}|10`, `${W}|12|3`, `${W}|2`, `${W}|0`, `1${W}|1`];
const NACHBARN = [`${W}|10`, `${W}|12|3`, `${W}|2`, `${W}|0`, `1${W}|1`];
const zeilen = async () => Object.fromEntries((await q("select kasten_key, to_jsonb(t) as j from public.r34_bank_kasten t order by id"))
  .map((r) => [r.kasten_key, JSON.stringify(r.j)]));

async function welt(name) {
  await q("delete from public.r34_bank_kasten");
  const [b] = await q("insert into public.baustellen (name) values ($1) returning id", [name]);
  const [n] = await q("insert into public.baustellen (name) values ($1) returning id", [name + " Nachbar"]);
  let [w] = await q("select id from public.plan_wochen where tag = $1", [W]);
  if (!w) [w] = await q("insert into public.plan_wochen (tag, monday) values ($1, '2026-10-05') returning id", [W]);
  await q("delete from public.plan_bloecke where woche_id = $1", [w.id]);
  await q("insert into public.plan_bloecke (woche_id, block_index, baustelle_id) values ($1, 1, $2), ($1, 2, $3)", [w.id, b.id, n.id]);
  for (const k of KEYS) await q("insert into public.r34_bank_kasten (kasten_key, daten) values ($1, $2)", [k, "Inhalt " + k]);
  return { b, n, w };
}

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await db.exec(`create table public.r34_bank_kasten (id serial primary key, kasten_key text, daten text);
    insert into public.tabellen_klassen (tabelle, klasse, begruendung) values ('r34_bank_kasten', 'betrieb', 'R3.4 Bank-Fixture');`);
}, 300000);
afterAll(async () => { await db?.close(); });

describe("R3.4 · ④ Kastenschlüssel exakt", () => {
  it("① + ② nur der eigene Kasten geht, die Nachbarn bleiben byte-identisch", async () => {
    const { n } = await welt("( R34 ) Exakt A");
    const vor = await zeilen();
    const nachbarBlockVor = JSON.stringify((await q("select to_jsonb(p) j from public.plan_bloecke p where baustelle_id = $1", [n.id]))[0].j);
    const [r] = await als(() => q("select public.baustelle_tabellen_loeschen($1, null, false) as j", ["( R34 ) Exakt A"]));
    expect(r.j.kasten).toEqual([`${W}|1`]);
    const nach = await zeilen();
    expect(Object.keys(nach).sort()).toEqual([...NACHBARN].sort());
    for (const k of NACHBARN) expect(nach[k], k).toBe(vor[k]);
    const nachbarBlockNach = JSON.stringify((await q("select to_jsonb(p) j from public.plan_bloecke p where baustelle_id = $1", [n.id]))[0].j);
    expect(nachbarBlockNach).toBe(nachbarBlockVor);
    expect(r.j.details["kasten:r34_bank_kasten.kasten_key"]).toBe(3);
  });

  it("③ Trockenlauf zählt dieselben drei, löscht nichts", async () => {
    await welt("( R34 ) Exakt B");
    const vor = await zeilen();
    const [r] = await als(() => q("select public.baustelle_tabellen_loeschen($1, null, true) as j", ["( R34 ) Exakt B"]));
    expect(r.j.details["kasten:r34_bank_kasten.kasten_key"]).toBe(3);
    expect(await zeilen()).toEqual(vor);
  });
});
