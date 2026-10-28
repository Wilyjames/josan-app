// ============================================================
//  R3.4 · 27.10.2026 — 20261029165300 : NO ACTION FÄLLT NICHT MEHR.
//   ① Schicht mit Kraftstoff-Anfrage und Lohn-Klärungsfall: vorher 23503,
//     jetzt geht alles, die Abhängigen werden genannt und gezählt
//     (`abhaengig:…`), auch im Trockenlauf ;
//   ② eine Nicht-Betriebstabelle hält eine Schicht → benannte Verweigerung,
//     und die Transaktion hat NICHTS getan (Schichten, plan_bloecke,
//     Kraftstoff, Kästen-Schlüssel, die Baustelle selbst: alles noch da) ;
//   ③ die Abhängigen einer ANDEREN Baustelle bleiben.
//  Fixture-Tabelle (Klasse referenz) nur in dieser Bank, kein Recht geändert.
//  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "./bugs947/l15/_pglite-dekor.js";

const SUB = "00000000-0000-4000-8000-00000000f401";
let db, ma;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
async function als(fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)",
    [JSON.stringify({ sub: SUB, user_role: "administrator", role: "authenticated" })]);
  try { return await fn(); } finally { await db.query("select set_config('request.jwt.claims', '', false)").catch(() => {}); }
}
const motiv = (p) => Promise.resolve(p).then(() => "", (e) => String(e && e.message ? e.message : e));
const loeschen = (name, trocken = false) => als(() => eins("select public.baustelle_tabellen_loeschen($1, null, $2) as j", [name, trocken]));

async function bau(name, tag) {
  const b = await eins("insert into public.baustellen (name) values ($1) returning id", [name]);
  const s = await eins("insert into public.schichten (baustelle_id, datum, von, bis) values ($1, '2026-10-20', '07:00', '15:00') returning id", [b.id]);
  const w = await eins("insert into public.plan_wochen (tag, monday) values ($1, '2026-10-19') returning id", [tag]);
  await q("insert into public.plan_bloecke (woche_id, block_index, baustelle_id) values ($1, 0, $2)", [w.id, b.id]);
  const k = await eins("insert into public.kraftstoff_anfragen (mitarbeiter_id, schicht_id) values ($1, $2) returning id", [ma, s.id]);
  const l = await eins("insert into public.lohn_klaerungsfaelle (name, grund, schicht_id) values ('Max', 'R34', $1) returning id", [s.id]);
  return { b: b.id, s: s.id, k: k.id, l: l.id };
}
const da = async (tab, id) => (await eins(`select count(*)::int c from public.${tab} where id = $1`, [id])).c;

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  ma = (await eins("insert into public.mitarbeiter (name) values ('R34 Max') returning id")).id;
  await db.exec(`create table public.r34_bank_ref (id serial primary key, schicht_id uuid references public.schichten (id));
    insert into public.tabellen_klassen (tabelle, klasse, begruendung) values ('r34_bank_ref', 'referenz', 'R3.4 Bank-Fixture');`);
}, 300000);
afterAll(async () => { await db?.close(); });

describe("R3.4 P3 · NO-ACTION-Abhängige", () => {
  it("① + ③ Kraftstoff-Anfrage und Klärungsfall gehen mit, genannt und gezählt; der Nachbar bleibt", async () => {
    const z = await bau("( R34 ) NoAction A", "19.10-25.10.26");
    const n = await bau("( R34 ) NoAction Nachbar", "19.10-25.10.26b");
    const t = await loeschen("( R34 ) NoAction A", true);
    expect(t.j.details["abhaengig:kraftstoff_anfragen.schicht_id"]).toBe(1);
    expect(t.j.details["abhaengig:lohn_klaerungsfaelle.schicht_id"]).toBe(1);
    const r = await loeschen("( R34 ) NoAction A");
    expect(r.j.details["abhaengig:kraftstoff_anfragen.schicht_id"]).toBe(1);
    expect(r.j.details["abhaengig:lohn_klaerungsfaelle.schicht_id"]).toBe(1);
    expect([await da("schichten", z.s), await da("kraftstoff_anfragen", z.k), await da("lohn_klaerungsfaelle", z.l), await da("baustellen", z.b)])
      .toEqual([0, 0, 0, 0]);
    expect([await da("schichten", n.s), await da("kraftstoff_anfragen", n.k), await da("lohn_klaerungsfaelle", n.l), await da("baustellen", n.b)])
      .toEqual([1, 1, 1, 1]);
  });

  it("② Nicht-Betriebstabelle hält die Schicht: benannte Verweigerung, die Transaktion hat nichts getan", async () => {
    const z = await bau("( R34 ) NoAction B", "19.10-25.10.26c");
    await q("insert into public.r34_bank_ref (schicht_id) values ($1)", [z.s]);
    const m = await motiv(loeschen("( R34 ) NoAction B"));
    expect(m).toContain("r34_bank_ref.schicht_id");
    expect([await da("schichten", z.s), await da("kraftstoff_anfragen", z.k), await da("lohn_klaerungsfaelle", z.l), await da("baustellen", z.b)])
      .toEqual([1, 1, 1, 1]);
    expect((await eins("select count(*)::int c from public.plan_bloecke where baustelle_id = $1", [z.b])).c).toBe(1);
    await q("delete from public.r34_bank_ref");
    await loeschen("( R34 ) NoAction B");
    expect(await da("baustellen", z.b)).toBe(0);
  });

  it("④ vorher (ohne 20261029165300) war es 23503 — die Quelle steht im Kommentar der Migration", () => {
    const sql = fs.readFileSync("supabase/migrations/20261029165300_r34_kaskade_no_action_abhaengige.sql", "utf8");
    expect(sql).toContain("kraftstoff_anfragen.schicht_id");
    expect(sql).toContain("confdeltype in ('a', 'r')");
  });
});
