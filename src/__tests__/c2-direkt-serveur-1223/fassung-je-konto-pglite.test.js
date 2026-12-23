// C2-PLAN-ABNAHME (23.12.2026) · 20261223120000_planspiel_fassung_je_konto_1223, arbre entier sur PGlite, droits de la production. DONNÉES INVENTÉES.
//  Le trou de h96 : ce que l'Administrator a lu était rendu à une Geschäftsführung à qui la matrice ferme la source.
import fs from "node:fs";
import { describe, it, expect, beforeAll, beforeEach, afterAll } from "vitest";
import { weltAufbauen, als, SPALTEN } from "../m2-s-droits/_welt.js";
import { letzteLesung } from "../../modules/planspielFassung/direkt/ablage.js";

const NAME = "20261223120000_planspiel_fassung_je_konto_1223", MIG = fs.readFileSync(`supabase/migrations/${NAME}.sql`, "utf8"), INV = fs.readFileSync(`supabase/rollback/${NAME}_inverse.sql`, "utf8");
let W;
const TEILE = (x) => ({ d1: x, d2: x, d3: x });
const legen = (wer, x, vor = "0 seconds", f = "0a1b2c3d") => als(W, wer, async () => (await W.query("select public.planspiel_fassung_ablegen($1, now() - $2::interval, $3::jsonb) r", [f, vor, JSON.stringify(TEILE(x))])).rows[0].r);
/** ce que la base rend à ce compte : toutes les lignes, sans filtre */
const sieht = (wer) => als(W, wer, async () => (await W.query("select distinct inhalt i from public.planspiel_fassung order by 1")).rows.map((z) => z.i)).catch((e) => e.code);
/** la lecture de la page, avec le vrai ablage.js */
const seite = (wer, f = "0a1b2c3d") => als(W, wer, () => letzteLesung({ from: () => ({ select: () => ({ like: (s, m) => ({ in: async (_, n) => ({ data: (await W.query(`select teil, inhalt, hinterlegt_am from public.planspiel_fassung where ${s} like $1 and teil = any($2)`, [m.replace(/\*/g, "%"), n])).rows }) }) }) }) }, f, ["d1", "d2", "d3"]));
const entziehen = (p) => W.query("delete from public.role_permissions where rolle = 'geschaeftsfuehrung' and permission = $1", [p]), geben = (p) => W.query("insert into public.role_permissions (rolle, permission) values ('geschaeftsfuehrung', $1) on conflict do nothing", [p]);
beforeAll(async () => { W = await weltAufbauen(); }, 240000);
beforeEach(async () => { await W.exec("delete from public.planspiel_fassung"); });
afterAll(async () => { if (W) await W.close(); });

describe("planspiel_fassung : une place par compte et par état de ses droits", () => {
  it("die Lesung des Administrators erreicht die Geschäftsführung nicht, weder über die Seite noch über die Tabelle", async () => {
    expect(await legen("master", "Admin")).toMatchObject({ ok: true, teile: 3 });
    expect(await sieht("master")).toEqual(["Admin"]); expect(await sieht("chefin")).toEqual([]); expect((await seite("chefin")).teile).toBe(null);
    await legen("chefin", "GF"); expect(await sieht("chefin")).toEqual(["GF"]); expect((await seite("chefin")).teile).toEqual(TEILE("GF")); expect((await seite("master")).teile).toEqual(TEILE("Admin"));
  });
  it("kein anderes Konto sieht etwas", async () => {
    await legen("master", "Admin"); await legen("chefin", "GF");
    for (const w of SPALTEN.filter((x) => !["master", "chefin"].includes(x))) expect(["42501", []], w).toContainEqual(await sieht(w));
  });
  it("ein Recht wird entzogen: die eigene alte Lesung ist weg, die neue räumt sie ab", async () => {
    await legen("chefin", "vorher", "10 minutes"); const p = "ansicht.kosten"; await geben(p); await legen("chefin", "mit Recht", "5 minutes"); expect(await sieht("chefin")).toEqual(["mit Recht"]);
    await entziehen(p); expect(await sieht("chefin")).toEqual([]); await legen("master", "Admin"); await legen("chefin", "ohne Recht");
    expect(await sieht("chefin")).toEqual(["ohne Recht"]); expect((await W.query("select distinct inhalt i from public.planspiel_fassung order by 1")).rows.map((z) => z.i)).toEqual(["Admin", "ohne Recht"]);
  });
  it("eine Zeile ohne Punkt (von Hand hinterlegt) bleibt, wie sie ist ; die Funktion fasst sie nicht an, die direkte Seite liest sie nicht", async () => {
    await W.query("insert into public.planspiel_fassung (fassung, teil, inhalt) select '0a1b2c3d', t, 'Hand' from unnest(array['d1','d2','d3']) t");
    await legen("master", "Admin"); expect(await sieht("chefin")).toEqual(["Hand"]); expect((await seite("chefin")).teile).toBe(null); expect((await W.query("select count(*)::int n from public.planspiel_fassung where fassung = '0a1b2c3d' and inhalt = 'Hand'")).rows[0].n).toBe(3);
  });
  it("Pose zweimal, Inverse zweimal: danach die Regel von h95, und keine Lesung eines Kontos bleibt liegen", async () => {
    await W.exec(MIG); await W.exec(MIG); await legen("master", "Admin"); expect(await sieht("chefin")).toEqual([]);
    await W.exec(INV); await W.exec(INV); expect(await sieht("chefin")).toEqual([]); await legen("master", "alt"); expect(await sieht("chefin")).toEqual(["alt"]);
    await W.exec("delete from public.planspiel_fassung"); await W.exec(MIG); await legen("master", "neu"); expect(await sieht("chefin")).toEqual([]);
    const r = (await W.query("select proname n, has_function_privilege('anon', p.oid, 'execute') a, has_function_privilege('authenticated', p.oid, 'execute') b from pg_proc p where proname in ('planspiel_fassung_ablegen', 'planspiel_fassung_platz') order by 1")).rows;
    expect(r).toEqual([{ n: "planspiel_fassung_ablegen", a: false, b: true }, { n: "planspiel_fassung_platz", a: false, b: true }]);
  });
});
