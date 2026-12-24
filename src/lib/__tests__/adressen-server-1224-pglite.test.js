// 24.12.2026 (Z5-SERVER) — 20261224000100 dans le monde PGlite : ① aucun compte ne lit ni n'appelle ; ② garder, relire, l'oubli d'un vide ; ③ le tour et la limite ; ④ inverse, re-aller.
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als, code } from "../../__tests__/m2-s-droits/_welt.js";

const F = "20261224000100_adressen_server_1224", lies = (p) => fs.readFileSync(path.join(process.cwd(), p), "utf8");
let W; const q = async (s, p) => (await W.query(s, p)).rows, K = "a".repeat(64), U = "00000000-0000-4000-8000-000000000001";
const reihe = async (d = "photon", u = U) => (await q("select public.adressen_reihe_nehmen_1224($1, $2) r", [u, d]))[0].r;
beforeAll(async () => { W = await weltAufbauen(); }, 900000); afterAll(async () => { if (W) await W.close(); });

describe("20261224000100", () => {
  it("① fermé à tout compte, direction comprise", async () => {
    for (const wer of ["chefin", "ma"]) for (const s of ["select * from public.adressen_antwort_1224", "select * from public.adressen_konto_1224", `select public.adressen_gemerkt_1224('${K}')`, `select public.adressen_merken_1224('${K}', '[]', true)`, `select public.adressen_reihe_nehmen_1224('${U}', 'photon')`])
      expect(await code(als(W, wer, () => W.query(s))), `${wer} ${s}`).toBe("42501");
  });
  it("② trouvé reste, vide est oublié après 30 jours, un vide n'efface pas un lieu", async () => {
    const g = async () => (await q("select public.adressen_gemerkt_1224($1) r", [K]))[0].r, m = (d, l) => q("select public.adressen_merken_1224($1, $2::jsonb, $3)", [K, JSON.stringify(d), l]);
    expect(await g()).toBeNull(); await m([], true); expect(await g()).toEqual([]); await q("update public.adressen_antwort_1224 set am = now() - interval '31 days'"); expect(await g()).toBeNull();
    await m([{ lat: "1" }], false); await m([], true); await q("update public.adressen_antwort_1224 set am = now() - interval '400 days'"); expect(await g()).toEqual([{ lat: "1" }]);
  });
  it("③ une demande par seconde et par service ; au-delà de 8 s : -1 ; 300 par compte et par heure : -2", async () => {
    const l = []; for (let i = 0; i < 12; i++) l.push(await reihe()); expect(l[0]).toBe(0); expect(l[1]).toBeGreaterThan(500); expect(l[1]).toBeLessThanOrEqual(1100); expect(l.at(-1)).toBe(-1); expect(await reihe("osrm")).toBe(0);
    await q("update public.adressen_konto_1224 set n = 300"); await q("delete from public.adressen_reihe_1224"); /* après un Werksreset : la ligne revient seule */ await q("update public.adressen_reihe_1224 set frei_ab = '-infinity'"); expect(await reihe()).toBe(-2); expect(await reihe("photon", U.replace(/1$/, "2"))).toBe(0);
    expect(await code(reihe("google"))).toBe("22023"); expect(await code(reihe("photon", null))).toBe("22023");
  });
  it("④ inverse, puis re-aller deux fois", async () => {
    await W.exec(lies(`supabase/rollback/${F}_inverse.sql`)); expect((await q("select to_regclass('public.adressen_antwort_1224') r"))[0].r).toBeNull();
    for (let i = 0; i < 2; i++) await W.exec(lies(`supabase/migrations/${F}.sql`)); expect(await reihe()).toBe(0);
  });
});
