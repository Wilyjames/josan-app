// ZWILLING-SMART-4 · 26.12.2026 — 20261226010700 : an wie viele geht es im Sakra-Kanal? Zwei Zahlen, kein Name (PGlite). Alles ERFUNDEN.
import { readFileSync } from "node:fs";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { weltAufbauen, als } from "../team-t2k/_welt.js";
import { KANAL_ROLLEN } from "../../modules/ln/kanal.js";
const NR = "20261226010700_sakra_kanal_wie_viele_1226", J = JSON.stringify; let db; const su = async (s, p = []) => (await db.query(s, p)).rows;
const zahl = (wer) => als(db, wer, () => db.query("select public.sakra_kanal_zahl() r")).then((x) => x.rows[0].r, (e) => e.code);
const setze = (key, wert) => su("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1", [key, J(wert)]);
const woche = (...z) => ({ tag: "28.12-03.01.27", blocks: [{ a: "Musterstadt", t: ["Musterstadt Gbf"], d: [], p: z.map(([fn, name, id, zweit]) => [[fn, name, "", "", id, "", zweit || ""]]), m: [] }] }), plan = (...z) => setze("plan:week:28.12-03.01.27", woche(...z));
beforeAll(async () => { db = await weltAufbauen(); await setze("app:stammdaten", { mitarbeiter: [{ id: "anna-a", name: "Anna Arndt" }, { id: "ben-b", name: "Ben Bauer" }, { id: "cem-c", name: "Cem Cakir" }] }); }, 600000);
afterAll(async () => { await db?.close(); });
describe("sakra_kanal_zahl", () => {
  it("wer liest, zählt : Sakras mit offenem Konto ; Helfer und gesperrte Konten nicht, die fragende Person auch nicht", async () => {
    await plan(["150 SA", "Anna Arndt", "anna-a"], ["200 HELFER", "Ben Bauer", "ben-b"], ["150 SA", "Cem Cakir", "cem-c"]); const a = await zahl("anna"); expect(a.sakras).toBe(0);
    await plan(["150 SA", "Anna Arndt", "anna-a"], ["325 BÜP", "Ben Bauer", "ben-b"], ["175 HSA", "Cem Cakir", "cem-c"]); expect(await zahl("anna")).toEqual({ sakras: 1, buero: a.buero }); expect((await zahl("ben")).sakras).toBe(1);
    await plan(["150 SA", "Anna Arndt", "anna-a"], ["150 SA", "Ben Bauer", ""]); expect((await zahl("anna")).sakras).toBe(1);   // nur der Name im Plan
  });
  it("das Büro zählt mit denselben Rollen wie der Schirm, und zählt sich selbst nicht", async () => {
    const n = Number((await su("select count(*) n from public.profiles where role::text = 'disposition' and aktiv and drole::text = any($1) and not public.ist_testkonto(email)", [KANAL_ROLLEN.map((r) => r.drole)]))[0].n);
    expect((await zahl("anna")).buero).toBe(n); const im = (await su("select id::text id, email from public.profiles where role::text = 'disposition' and aktiv and drole::text = any($1) and not public.ist_testkonto(email) limit 1", [KANAL_ROLLEN.map((r) => r.drole)]))[0]; expect(im).toBeTruthy();
    const wer = (await import("../team-t2k/_welt.js")).KONTEN, k = Object.keys(wer).find((x) => wer[x].sub === im.id); expect(await zahl(k)).toEqual({ sakras: 2, buero: n - 1 });
  });
  it("wer nicht dazugehört, erfährt auch keine Zahl", async () => { await plan(["150 SA", "Anna Arndt", "anna-a"], ["200 HELFER", "Ben Bauer", "ben-b"]); for (const w of ["ben", "cem", null]) expect(await zahl(w), String(w)).toBe("42501"); });
  it("die Liste der Rollen im Server ist die des Schirms ; zurück und wieder hin", async () => {
    const sql = readFileSync(`supabase/migrations/${NR}.sql`, "utf8"); expect([...sql.match(/v_rollen constant text\[\] := array\[([^\]]+)\]/u)[1].matchAll(/'(\w+)'/gu)].map((m) => m[1]).sort()).toEqual(KANAL_ROLLEN.map((r) => r.drole).sort());
    await db.exec(readFileSync(`supabase/rollback/${NR}_inverse.sql`, "utf8")); expect(await zahl("anna")).toBe("42883"); await db.exec(sql); await db.exec(sql); expect((await zahl("anna")).sakras).toBe(0);
  });
});
