// ============================================================
//  train 42 · A16 — 20261113433610 : seul schreiben.plan écrit le Wochenplan côté serveur
//  (RPC plan_woche_schreiben + policies), exception « ses colonnes » LN / Material (K05.22),
//  sous read_from["planung:nur_schreiben_plan"] = "an".
//   ① AUS : teamleiter réécrit l'heure (RPC et REST), ln_manager coche sa LN — comme aujourd'hui ;
//   ② AN : teamleiter refusé (RPC 42501, REST 0 ligne) ; ln_manager garde SES colonnes, pas l'heure ;
//      Material garde sa mosaïque ; Geschäftsführung écrit tout ; la branche MA de zuweisungen reste ;
//   ③ rejeu : une seule greffe, mêmes policies ; droits d'exécution des fonctions neuves.
//  Monde de la matrice RLS (droits de PRODUCTION). DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll } from "vitest";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";

const MIG = () => fs.readFileSync(path.join(process.cwd(), "supabase/migrations/20261113433610_a16_plan_nur_schreiben_plan.sql"), "utf8");   // lu au rejeu : sans la migration, le banc est rouge test par test
const CLE = "planung:nur_schreiben_plan";
const TAG = "05.10-11.10.26";
let db;
const schalter = (an) => an
  ? db.query(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
      on conflict (key) do update set value = public.app_config.value || excluded.value`, [JSON.stringify({ [CLE]: "an" })])
  : db.query("update public.app_config set value = value - $1 where key = 'read_from'", [CLE]);

/** fn sous la session REST de `wer`, dans une transaction annulée. Rend le résultat ou { fehler: code }. */
async function als(wer, fn) {
  await db.exec("begin");
  try {
    await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: KONTEN[wer].sub, role: "authenticated" })]);
    await db.exec("set local role authenticated");
    return await fn();
  } catch (e) { return { fehler: e.code || String(e.message || e) }; } finally { await db.exec("rollback"); }
}
const q = async (sql, p) => (await db.query(sql, p)).rows;
const lesen = async () => (await q("select public.plan_woche_lesen($1) r", [TAG]))[0].r;
const geste = (wer, aendern) => als(wer, async () => {
  const l = await lesen();
  const w = structuredClone(l.woche);
  aendern(w);
  const r = (await q("select public.plan_woche_schreiben($1, $2::jsonb, $3::jsonb) r", [TAG, JSON.stringify(w), JSON.stringify(l.gelesen)]))[0].r;
  return { ok: r.ok, code: r.code, woche: (await lesen()).woche };
});
const rest = (wer) => als(wer, async () => ({
  n: (await db.query(`update public.schichten set notiz = notiz where source_key = $1`, [`plan:${TAG}:b0:t0`])).affectedRows,
}));
const tag7 = (sid) => ["07:00 - 15:00", "Kunde X", "A-1", "", "", "", "", "", "", "", "", "", "", sid];
const WOCHE = {
  tag: TAG, monday: "2026-10-05T00:00:00.000Z",
  blocks: [{ a: "Teststr. 1", rn: "", t: ["Teststrecke", "", "", "", "", "", ""],
    d: [tag7("sa0"), tag7("sa1"), tag7("sa2"), tag7("sa3"), tag7("sa4"), tag7("sa5"), tag7("sa6")],
    p: [[["150 SA", "Test Anna", "Test Anna", ""], null, null, null, null, null, null]],
    m: [[0, "ATWS", "1", "auf Baustelle", "Gleis 1"]] }],
};
const heure = (w) => { w.blocks[0].d[1][0] = "05:00 - 13:00"; };
const lnGeste = (w) => { w.blocks[0].d[0][3] = "X"; w.blocks[0].rn = "RE-77"; };
const matGeste = (w) => { w.blocks[0].m[0][2] = "2"; };
const M = {};

beforeAll(async () => {
  db = await weltAufbauen();
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: KONTEN.chefin.sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  const r = (await q("select public.plan_woche_schreiben($1, $2::jsonb, null) r", [TAG, JSON.stringify(WOCHE)]))[0].r;
  await db.exec("reset role");
  await db.query("select set_config('request.jwt.claims', '', false)");
  if (!r || r.ok !== true) throw new Error("semaine non posée : " + JSON.stringify(r));
  M.pol0 = await q("select tablename, policyname, qual, with_check from pg_policies where schemaname = 'public' order by 1, 2");
}, 600000);

describe("A16 · 433610 · le Wochenplan s'écrit avec schreiben.plan (sous AUS)", () => {
  it("① AUS : rien ne change (teamleiter écrit l'heure par RPC et REST, ln_manager sa LN)", async () => {
    await schalter(false);
    const t = await geste("teamleiter", heure);
    expect(t.ok, JSON.stringify(t)).toBe(true);
    expect(t.woche.blocks[0].d[1][0]).toBe("05:00 - 13:00");
    expect(await rest("teamleiter")).toEqual({ n: 1 });
    expect((await geste("lnb", lnGeste)).ok).toBe(true);
  });
  it("② AN : teamleiter refusé (RPC 42501, REST 0 ligne) ; rien d'écrit", async () => {
    await schalter(true);
    expect(await geste("teamleiter", heure)).toEqual({ fehler: "42501" });
    expect(await rest("teamleiter")).toEqual({ n: 0 });
    expect(await rest("kraftstoff")).toEqual({ n: 0 });
    expect((await als("chefin", lesen)).woche.blocks[0].d[1][0]).toBe("07:00 - 15:00");
    await schalter(false);
  });
  it("② AN : ln_manager garde SES colonnes (LN, n° de facture), pas l'heure ; Material sa mosaïque", async () => {
    await schalter(true);
    const l = await geste("lnb", lnGeste);
    expect(l.ok, JSON.stringify(l)).toBe(true);
    expect(l.woche.blocks[0].rn).toBe("RE-77");
    expect(await geste("lnb", heure)).toEqual({ fehler: "42501" });
    const m = await geste("material", matGeste);
    expect(m.ok, JSON.stringify(m)).toBe(true);
    expect(await geste("material", heure)).toEqual({ fehler: "42501" });
    await schalter(false);
  });
  it("② AN : Geschäftsführung et Einsatzleitung écrivent tout (RPC et REST)", async () => {
    await schalter(true);
    for (const wer of ["chefin", "einsatzleiter"]) {
      const g = await geste(wer, heure);
      expect(g.ok, wer + JSON.stringify(g)).toBe(true);
      expect(await rest(wer), wer).toEqual({ n: 1 });
    }
    await schalter(false);
  });
  it("③ rejeu : une seule greffe, mêmes policies ; droits d'exécution", async () => {
    await db.exec(MIG());
    const d = (await q("select pg_get_functiondef('public.plan_woche_schreiben(text,jsonb,jsonb)'::regprocedure) d"))[0].d;
    expect(d.split("433610 A16").length - 1).toBe(1);
    expect(await q("select tablename, policyname, qual, with_check from pg_policies where schemaname = 'public' order by 1, 2")).toEqual(M.pol0);
    const x = (await q(`select f || ':' || r k, has_function_privilege(r, f, 'EXECUTE') e
      from unnest(array['public.plan_nur_schreiben_plan_an()', 'public.plan_schreiben_plan_ok(boolean)',
                        'public.plan_woche_nur_eigene_spalten(text,jsonb,jsonb)', 'public.plan_spalten_ohne(jsonb,boolean,boolean)',
                        'public.plan_leer_normal(jsonb)']) f, unnest(array['anon', 'authenticated']) r order by 1`)).map((z) => [z.k, z.e]);
    expect(Object.fromEntries(x)).toEqual({
      "public.plan_leer_normal(jsonb):anon": false, "public.plan_leer_normal(jsonb):authenticated": false,
      "public.plan_nur_schreiben_plan_an():anon": false, "public.plan_nur_schreiben_plan_an():authenticated": true,
      "public.plan_schreiben_plan_ok(boolean):anon": false, "public.plan_schreiben_plan_ok(boolean):authenticated": true,
      "public.plan_spalten_ohne(jsonb,boolean,boolean):anon": false, "public.plan_spalten_ohne(jsonb,boolean,boolean):authenticated": false,
      "public.plan_woche_nur_eigene_spalten(text,jsonb,jsonb):anon": false, "public.plan_woche_nur_eigene_spalten(text,jsonb,jsonb):authenticated": false,
    });
  });
});
