// ============================================================
//  R3.4 · 27.10.2026 — 20261029165200 : DIE LOHNMONAT-WACHE IST AM SERVER.
//   ① Schicht im abgeschlossenen Monat (KV `state:monatsabschluss`) →
//     `baustelle_tabellen_loeschen` verweigert (23514) und löscht NICHTS ;
//   ② dasselbe, wenn der Monat in der Tabelle `monatsabschluesse` zu ist —
//     auch für eine Planwoche ohne Schicht in diesem Monat (Wochentage) ;
//   ③ Trockenlauf und Lese-RPC nennen den Monat ;
//   ④ offener Monat (oder Büro-Kanal) → die Löschung geht durch.
//  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "./bugs947/l15/_pglite-dekor.js";

const SUB = "00000000-0000-4000-8000-00000000f401";
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)",
    [JSON.stringify({ sub: SUB, user_role: "administrator", role: "authenticated" })]);
  try { return await fn(); } finally { await db.query("select set_config('request.jwt.claims', '', false)").catch(() => {}); }
}
const motiv = (p) => Promise.resolve(p).then(() => "", (e) => String(e && e.message ? e.message : e));
async function bau(name, datum, { woche = null } = {}) {
  const [b] = await q("insert into public.baustellen (name) values ($1) returning id", [name]);
  if (datum) await q("insert into public.schichten (baustelle_id, datum, von, bis) values ($1, $2, '07:00', '15:00')", [b.id, datum]);
  if (woche) {
    const [w] = await q("insert into public.plan_wochen (tag, monday) values ($1, $2) returning id", [woche.tag, woche.monday]);
    await q("insert into public.plan_bloecke (woche_id, block_index, baustelle_id) values ($1, 0, $2)", [w.id, b.id]);
  }
  return b.id;
}
const kvMonat = (obj) => q(`insert into public.app_state (key, value, version) values ('state:monatsabschluss', $1, 1)
  on conflict (key) do update set value = excluded.value`, [JSON.stringify(obj)]);
const zaehle = async (id) => (await q("select count(*)::int c from public.schichten where baustelle_id = $1", [id]))[0].c;

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
}, 300000);
afterAll(async () => { await db?.close(); });

describe("R3.4 P2 · Lohnmonat-Wache in der RPC", () => {
  it("① KV-Monat zu → Verweigerung, nichts gelöscht; ③ Trockenlauf + Lese-RPC nennen ihn", async () => {
    await kvMonat({ "2026-09": { status: "geschlossen" }, "2026-10": { status: "offen" } });
    const id = await bau("( R34 ) Lohn A", "2026-09-14");
    await q("insert into public.schichten (baustelle_id, datum, von, bis) values ($1, '2026-10-02', '07:00', '15:00')", [id]);
    const m = await als(() => motiv(q("select public.baustelle_tabellen_loeschen($1, null, false)", ["( R34 ) Lohn A"])));
    expect(m).toContain("Lohnmonat abgeschlossen (2026-09)");
    expect(await zaehle(id)).toBe(2);
    expect((await q("select count(*)::int c from public.baustellen where id = $1", [id]))[0].c).toBe(1);
    const [t] = await als(() => q("select public.baustelle_tabellen_loeschen($1, null, true) as j", ["( R34 ) Lohn A"]));
    expect(t.j.gesperrt).toEqual(["2026-09"]);
    const [l] = await als(() => q("select public.baustelle_lohnmonate_gesperrt($1) as g", ["( R34 ) Lohn A"]));
    expect(l.g).toEqual(["2026-09"]);
  });

  it("② Tabellen-Monat zu, über die Wochentage einer Planwoche (Mo 27.07 → August-Tage)", async () => {
    await kvMonat({});
    await q("insert into public.monatsabschluesse (kanal, monat, status) values ('baustelle', '2026-08', 'geschlossen') on conflict do nothing");
    const id = await bau("( R34 ) Lohn B", null, { woche: { tag: "27.07-02.08.26", monday: "2026-07-27" } });
    const m = await als(() => motiv(q("select public.baustelle_tabellen_loeschen($1, null, false)", ["( R34 ) Lohn B"])));
    expect(m).toContain("2026-08");
    expect((await q("select count(*)::int c from public.plan_bloecke where baustelle_id = $1", [id]))[0].c).toBe(1);
  });

  it("④ offener Monat oder Büro-Kanal → Löschung geht durch", async () => {
    await kvMonat({ "2026-06": { status: "offen" } });
    await q("insert into public.monatsabschluesse (kanal, monat, status) values ('buero', '2026-06', 'geschlossen') on conflict do nothing");
    const id = await bau("( R34 ) Lohn C", "2026-06-10");
    const [r] = await als(() => q("select public.baustelle_tabellen_loeschen($1, null, false) as j", ["( R34 ) Lohn C"]));
    expect(r.j.simulation).toBe(false);
    expect(await zaehle(id)).toBe(0);
  });

  it("⑤ die Lese-RPC ist STABLE und SECURITY INVOKER", async () => {
    const [f] = await q(`select provolatile, prosecdef from pg_proc where proname = 'baustelle_lohnmonate_gesperrt'`);
    expect(f.provolatile).toBe("s");
    expect(f.prosecdef).toBe(false);
  });
});
