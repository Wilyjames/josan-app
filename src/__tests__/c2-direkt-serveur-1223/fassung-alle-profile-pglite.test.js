// C2-PROFILE13 (23.12.2026) · 20261223149000_planspiel_fassung_alle_profile_1223, arbre entier sur PGlite, droits de la production. DONNÉES INVENTÉES.
//  Chaque compte actif du bureau range et relit SA lecture ; jamais celle d'un autre, jamais la ligne déposée à la main (elle porte les montants).
import fs from "node:fs";
import { describe, it, expect, beforeAll, beforeEach, afterAll } from "vitest";
import { weltAufbauen, als, code, SPALTEN } from "../m2-s-droits/_welt.js";
import { BUERO, LEITUNG } from "../../modules/planspielFassung/direkt/rechte.js";

const NAME = "20261223149000_planspiel_fassung_alle_profile_1223", MIG = fs.readFileSync(`supabase/migrations/${NAME}.sql`, "utf8"), INV = fs.readFileSync(`supabase/rollback/${NAME}_inverse.sql`, "utf8");
const ALLE = [...LEITUNG, ...BUERO]; let W;
const legen = (wer, x = wer, vor = "0 seconds") => als(W, wer, async () => (await W.query("select public.planspiel_fassung_ablegen('0a1b2c3d', now() - $1::interval, $2::jsonb) r", [vor, JSON.stringify({ d1: x, d2: x, d3: x })])).rows[0].r);
const sieht = (wer) => als(W, wer, async () => (await W.query("select distinct inhalt i from public.planspiel_fassung order by 1")).rows.map((z) => z.i)).catch((e) => e.code);
const vonHand = () => W.query("insert into public.planspiel_fassung (fassung, teil, inhalt) select '0a1b2c3d', t, 'Hand' from unnest(array['d1','d2','d3']) t");
beforeAll(async () => { W = await weltAufbauen(); }, 240000);
beforeEach(async () => { await W.exec("delete from public.planspiel_fassung"); });
afterAll(async () => { if (W) await W.close(); });

describe("planspiel_fassung : les 15 profils du bureau, chacun sa place", () => {
  it("chacun range et relit la sienne ; personne ne voit celle d'un autre", async () => {
    expect(ALLE.length).toBe(15); expect(ALLE.filter((p) => !SPALTEN.includes(p))).toEqual([]);
    await vonHand(); for (const p of ALLE) expect(await legen(p), p).toMatchObject({ ok: true, teile: 3 });
    for (const p of BUERO) expect(await sieht(p), p).toEqual([p]);
    for (const p of LEITUNG) expect(await sieht(p), p).toEqual(["Hand", p].sort());   // la ligne sans point garde sa règle
  });
  it("Mitarbeiter, inaktives Konto, Konto ohne Profil, nicht angemeldet: nichts hinterlegt, nichts gesehen", async () => {
    await vonHand(); for (const p of ALLE) await legen(p);
    for (const w of SPALTEN.filter((x) => !ALLE.includes(x))) { expect(await code(legen(w)), w).toBe("42501"); expect(["42501", []], w).toContainEqual(await sieht(w)); }
    expect((await W.query("select count(*)::int n from public.planspiel_fassung")).rows[0].n).toBe(48);
  });
  it("ein anderes Profil am selben Konto: die alte Lesung ist weg, die neue räumt sie ab", async () => {
    await legen("verwaltung", "vorher", "10 minutes"); expect(await sieht("verwaltung")).toEqual(["vorher"]);
    const id = (await W.query("select id from public.profiles where drole = 'verwaltung'")).rows[0].id, profil = (p) => W.query("update public.profiles set drole = $1 where id = $2", [p, id]);
    await profil("qm"); try { expect(await sieht("verwaltung")).toEqual([]); await legen("verwaltung", "als QM"); expect(await sieht("verwaltung")).toEqual(["als QM"]); } finally { await profil("verwaltung"); }
    expect(await sieht("verwaltung")).toEqual([]); expect((await W.query("select distinct inhalt i from public.planspiel_fassung")).rows).toEqual([{ i: "als QM" }]);
  });
  it("niemand schreibt an der Funktion vorbei", async () => {
    await legen("lnb"); for (const s of ["update public.planspiel_fassung set inhalt = 'x'", "delete from public.planspiel_fassung", "insert into public.planspiel_fassung (fassung, teil, inhalt) values ('0a1b2c3d', 'd1', 'x')"]) expect(await code(als(W, "lnb", () => W.query(s))), s).toBe("42501");
  });
  it("Pose zweimal, Inverse zweimal: danach wieder nur die Leitung, und keine Lesung eines Kontos bleibt liegen", async () => {
    await W.exec(MIG); await W.exec(MIG); await vonHand(); await legen("lnb"); await W.exec(INV); await W.exec(INV);
    expect((await W.query("select distinct inhalt i from public.planspiel_fassung")).rows).toEqual([{ i: "Hand" }]);
    for (const p of BUERO) { expect(await code(legen(p)), p).toBe("42501"); expect(await sieht(p), p).toEqual([]); }
    await legen("master", "Admin"); expect(await sieht("chefin")).toEqual(["Hand"]); await W.exec(MIG); expect(await legen("lnb")).toMatchObject({ ok: true }); expect(await sieht("lnb")).toEqual(["lnb"]);
    const r = (await W.query("select proname n, has_function_privilege('anon', p.oid, 'execute') a, has_function_privilege('authenticated', p.oid, 'execute') b from pg_proc p where proname in ('planspiel_fassung_ablegen', 'planspiel_fassung_platz') order by 1")).rows;
    expect(r).toEqual([{ n: "planspiel_fassung_ablegen", a: false, b: true }, { n: "planspiel_fassung_platz", a: false, b: true }]);
  });
});
