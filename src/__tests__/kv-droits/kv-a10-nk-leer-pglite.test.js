// ============================================================
//  20261219550000 (QUELLEN, 19.12.2026) — KV-DROITS A10 : `{}` (aucune NK, relevé prod) n'est plus une « forme inattendue ».
//  ① {} → [] SANS WARNING ; ② toute autre forme non-liste → WARNING et [] (fail-closed inchangé) ; ③ une liste : même
//  résultat qu'avant la greffe ; ④ l'inverse rend le corps d'avant à l'octet, et la migration est rejouable (une seule greffe).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { weltAufbauen } from "./_basis.js";

const MIG = "supabase/migrations/20261219550000_kv_a10_nk_leeres_objekt.sql";
const INV = "supabase/rollback/20261219550000_kv_a10_nk_leeres_objekt_inverse.sql";
const lies = (p) => fs.readFileSync(path.join(process.cwd(), p), "utf8");
let db;
const warnungen = [];
const sicht = async (w) => (await db.query("select public.app_state_ma_kvd_nk_sicht($1::jsonb, 'm1', null) as r", [w == null ? null : JSON.stringify(w)], { onNotice: (n) => warnungen.push(n) })).rows[0].r;
const koerper = async () => (await db.query("select md5(pg_get_functiondef('public.app_state_ma_kvd_nk_sicht(jsonb,text,text)'::regprocedure)) as h")).rows[0].h;

beforeAll(async () => {
  db = await weltAufbauen();
}, 600000);
afterAll(async () => { await db?.close(); });

const mitWarnung = async (w) => {
  const vor = warnungen.length;
  const r = await sicht(w);
  return { r, neu: warnungen.slice(vor).map((n) => String(n.message || n)) };
};

describe("KV-DROITS A10 · nichtkonformitaeten = {} (550000)", () => {
  it("① {} → [] sans WARNING", async () => {
    const { r, neu } = await mitWarnung({});
    expect(r).toEqual([]);
    expect(neu.filter((m) => /KV-DROITS A10/.test(m))).toEqual([]);
    await db.exec(lies(INV));   // sans la greffe : le faux signal d'aujourd'hui revient (le banc le voit)
    const ohne = await mitWarnung({});
    await db.exec(lies(MIG));
    expect(ohne.r).toEqual([]);
    expect(ohne.neu.filter((m) => /KV-DROITS A10/.test(m))).toHaveLength(1);
  });
  it("② objet non vide, chaîne, nombre, booléen → [] (fail-closed) AVEC le WARNING, comme avant", async () => {
    for (const w of [{ a: 1 }, "x", 3, true]) {
      const { r, neu } = await mitWarnung(w);
      expect(r, JSON.stringify(w)).toEqual([]);
      expect(neu.filter((m) => /KV-DROITS A10 : state:nichtkonformitaeten de forme inattendue/.test(m)), JSON.stringify(w)).toHaveLength(1);   // le témoin : le pilote remonte bien les WARNING
    }
    const def = (await db.query("select pg_get_functiondef('public.app_state_ma_kvd_nk_sicht(jsonb,text,text)'::regprocedure) as d")).rows[0].d;
    expect(def).toMatch(/de forme inattendue/);   // le contrôle de forme reste, juste après la ligne greffée
    expect(def.indexOf("550000 KV-A10-NK")).toBeLessThan(def.indexOf("de forme inattendue"));
    expect(await sicht(null)).toBe(null);
  });
  it("③ une liste : rendu inchangé par la greffe (même résultat avant / après)", async () => {
    const liste = [{ id: "n1", titel: "T", erfasstVon: "Jemand", erklaerungen: [{ maId: "m1", text: "a" }, { maId: "m2", text: "b" }] }];
    const nach = await sicht(liste);
    await db.exec(lies(INV));
    const vor = await sicht(liste);
    await db.exec(lies(MIG));
    expect(nach).toEqual(vor);
    expect(JSON.stringify(nach)).not.toContain('"m2"');   // l'explication d'autrui reste cachée
  });
  it("④ inverse = corps d'avant à l'octet ; la migration est rejouable (une seule greffe)", async () => {
    const mit = await koerper();
    await db.exec(lies(INV));
    const ohne = await koerper();
    expect(ohne).not.toBe(mit);
    await db.exec(lies(INV));   // deux fois : rien
    expect(await koerper()).toBe(ohne);
    await db.exec(lies(MIG));
    expect(await koerper()).toBe(mit);
    await db.exec(lies(MIG));   // rejouée : une seule greffe
    expect(await koerper()).toBe(mit);
  });
});
