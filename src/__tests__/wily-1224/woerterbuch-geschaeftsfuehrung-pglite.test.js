// SMART-1 · 25.12.2026 — 20261224023100 : la Geschäftsführung écrit dans le Wörterbuch, sous un vrai Postgres (PGlite). Tout est INVENTÉ.
import { readFileSync } from "node:fs";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { weltAufbauen, KONTEN } from "../team-t2k/_welt.js";
const NR = "20261224023100_woerterbuch_geschaeftsfuehrung_1225", KEY = "state:woerterbuch";
const hin = readFileSync(`supabase/migrations/${NR}.sql`, "utf8"), her = readFileSync(`supabase/rollback/${NR}_inverse.sql`, "utf8");
const P = ["master", "chefin", "teamleiter", "einsatzleiter", "verwaltung", "lohn", "fuhrpark", "materiallogistik"], sub = (i) => `00000000-0000-4000-8000-0000122502${String(i).padStart(2, "0")}`;
let db;
const alsKonto = async (id, fn) => {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: id, role: "authenticated" })]); await db.exec("set role authenticated");
  try { return await fn(); } catch (e) { return e.code || String(e.message); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
};
const darf = (id, key) => alsKonto(id, async () => (await db.query("select public.app_state_schreibbar($1) r", [key])).rows[0].r);
const schreibt = (id, wort) => alsKonto(id, async () => (await db.query("update public.app_state set value = $1 where key = $2 returning key", [JSON.stringify([{ wort }]), KEY])).rows.length);
const rechte = async () => (await db.query("select rolle::text || ':' || permission r from public.role_permissions order by 1")).rows.map((x) => x.r);
const stand = async () => (await db.query("select value from public.app_state where key = $1", [KEY])).rows[0].value;
beforeAll(async () => {
  db = await weltAufbauen({ ohne: [] });
  for (const [i, d] of P.entries()) { await db.query("insert into auth.users (id, email) values ($1, $2)", [sub(i), `${d}@wb1225.test`]); await db.query("insert into public.profiles (id, email, role, drole, name, aktiv) values ($1, $2, 'disposition', $3, $4, true)", [sub(i), `${d}@wb1225.test`, d, `Probe ${d}`]); }
  await db.query("insert into public.app_state (key, value) values ($1, '[]') on conflict (key) do update set value = excluded.value", [KEY]);
  await db.exec(her);
}, 600000);
afterAll(async () => { await db?.close(); });
describe("20261224023100", () => {
  it("vorher : nur die Administration schreibt", async () => { const l = []; for (const i of P.keys()) l.push(await darf(sub(i), KEY)); expect(l).toEqual([true, ...Array(P.length - 1).fill(false)]); expect(await schreibt(sub(1), "nein")).not.toBe(1); expect(await stand()).toBe("[]"); });
  it("nachher : dazu die Geschäftsführung, wirklich geschrieben und wieder gelesen ; alle anderen weiter nicht", async () => {
    const vor = await rechte(); await db.exec(hin); await db.exec(hin); const nach = await rechte();
    expect(nach.filter((x) => !vor.includes(x))).toEqual(["geschaeftsfuehrung:woerterbuch.write"]); expect(nach.length).toBe(vor.length + 1);
    const l = []; for (const i of P.keys()) l.push(await darf(sub(i), KEY)); expect(l).toEqual([true, true, ...Array(P.length - 2).fill(false)]);
    expect(await schreibt(sub(1), "Lu")).toBe(1); expect(JSON.parse(await stand())).toEqual([{ wort: "Lu" }]);
    for (const i of [2, 3, 4, 5, 6, 7]) expect(await schreibt(sub(i), "fremd"), P[i]).not.toBe(1);
    expect(await alsKonto(KONTEN.anna.sub, async () => (await db.query("update public.app_state set value = '[]' where key = $1 returning key", [KEY])).rows.length)).not.toBe(1); expect(JSON.parse(await stand())).toEqual([{ wort: "Lu" }]);
  });
  it("zurück, zweimal : wie vorher, das Wort bleibt ; und wieder hin", async () => {
    await db.exec(her); await db.exec(her); expect([await darf(sub(0), KEY), await darf(sub(1), KEY)]).toEqual([true, false]); expect(JSON.parse(await stand())).toEqual([{ wort: "Lu" }]);
    await db.exec(hin); expect(await darf(sub(1), KEY)).toBe(true);
  });
});
