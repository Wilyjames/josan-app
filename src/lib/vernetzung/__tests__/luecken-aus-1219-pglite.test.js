// ============================================================
//  BANCS AUS §7 · lot 1 (DOSSIER, 19.12.2026) — les 10 clés vernetzung:luecken_<domaine>_1217 (« an » en prod 0602),
//  lues par la migration 20261217120700_vernetzung_luecken.sql (vernetzung_ereignis_melden). Monde PGlite (toutes les migrations).
//  Le banc luecken-v8-pglite ne prouvait AUS que pour un domaine pris au hasard ; ici, CHAQUE clé :
//   ① toutes absentes : aucune suite V8 ne sort ; la sortie = celle de « toutes AN » moins exactement les 18 suites V8.
//   ② clé d'un domaine absente, les 9 autres AN : la sortie = « toutes AN » moins exactement les suites V8 de ce domaine
//      (domaines sans suite V8 — verw, terrain, projekte, geld — : sortie identique à « toutes AN »).
//   ③ même sortie pour « aus », « AN », « true », « » (vide) que pour la clé absente : seul « an » allume.
//  Données inventées (comptes de banc _welt.js). Aucun fichier de paie ouvert ni importé.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";
import { FOLGEN_V8 } from "../luecken.gen.js";
import { lueckenSchalter } from "../leser.js";

const DOM = ["verw", "plan", "terrain", "ln", "projekte", "res", "komm", "netz", "geld", "notation"];
// Les 10 clés en toutes lettres (l'audit des clés cherche le texte exact) :
const KLAR = ["vernetzung:luecken_verw_1217", "vernetzung:luecken_plan_1217", "vernetzung:luecken_terrain_1217", "vernetzung:luecken_ln_1217",
  "vernetzung:luecken_projekte_1217", "vernetzung:luecken_res_1217", "vernetzung:luecken_komm_1217", "vernetzung:luecken_netz_1217",
  "vernetzung:luecken_geld_1217", "vernetzung:luecken_notation_1217"];
const AUS_WERTE = [null, "aus", "AN", "true", ""];
const J = (x) => JSON.stringify(x);
let db; let nr = 0;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const schalter = (k, wert) => (wert !== null
  ? q(`insert into public.app_config (key, value) values ('read_from', jsonb_build_object($1::text, $2::text)) on conflict (key) do update set value = public.app_config.value || jsonb_build_object($1::text, $2::text)`, [k, wert])
  : q("update public.app_config set value = value - $1::text where key = 'read_from'", [k]));
const melden = async (ablauf) => {
  await db.exec("begin");
  try {
    await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN.chefin.sub, role: "authenticated" })]); await db.exec("set local role authenticated");
    const r = (await q("select public.vernetzung_ereignis_melden('ablauf_ende', $1, $2, null) r", [`aus1219-${++nr}`, ablauf]))[0].r; await db.exec("commit"); return r;
  } catch (e) { await db.exec("rollback"); throw e; }
};
const VON = Object.keys(FOLGEN_V8);
const V8 = Object.entries(FOLGEN_V8).flatMap(([von, l]) => l.map(([nach, , d]) => ({ von, nach, d, paar: `${von}>${nach}` })));
/** Sortie complète : toutes les suites de toutes les sources V8, « von>nach:stufe:tun », triées. */
const ausgabe = async () => {
  const out = [];
  for (const von of VON) for (const f of (await melden(von)).folgen || []) out.push(`${von}>${f.folge}:${f.stufe}:${f.tun}`);
  return out.sort();
};
const ohnePaare = (liste, paare) => liste.filter((z) => !paare.some((p) => z.startsWith(p + ":")));
const alle = async (wert) => { for (const d of DOM) await schalter(lueckenSchalter(d), wert); };

let VOLL;
beforeAll(async () => {
  db = await weltAufbauen();
  for (const k of ["zwilling:regler_1213", "concept:vernetzung_1217", "vernetzung:ausfuehrer_1217", "vernetzung:ereignis_1217", "vernetzung:kette_1217"]) await schalter(k, "an");
  for (const n of new Set(V8.map((s) => s.nach))) await q("insert into public.zwilling_ablauf_stufe (ablauf_id, stufe, quelle, grund) values ($1, 3, 'eigen', 'banc AUS 1219') on conflict (ablauf_id) do update set stufe = 3", [n]);
  await alle("an");
  VOLL = await ausgabe();
}, 1_800_000);
afterAll(async () => { if (db) await db.close(); });

describe("§7 lot 1 · vernetzung:luecken_<domaine>_1217 · AUS = absent = identique", () => {
  it("les 10 clés existent, la migration les lit toutes, 18 suites V8 sortent quand tout est AN", () => {
    expect(DOM.map(lueckenSchalter)).toEqual(KLAR);
    expect(V8.length).toBe(18);
    for (const s of V8) expect(VOLL.some((z) => z.startsWith(s.paar + ":")), s.paar).toBe(true);
  });
  it("① toutes absentes (puis toutes « aus », « AN », « true », vide) : « toutes AN » moins exactement les 18 suites V8", async () => {
    const soll = ohnePaare(VOLL, V8.map((s) => s.paar));
    expect(soll.length).toBeLessThan(VOLL.length);
    for (const w of AUS_WERTE) {
      await alle(w);
      expect(await ausgabe(), String(w)).toEqual(soll);
    }
    await alle("an");
    expect(await ausgabe()).toEqual(VOLL);
  }, 900_000);
  for (const d of DOM) {
    it(`② ③ ${lueckenSchalter(d)} AUS, les 9 autres AN : seules les suites V8 de « ${d} » disparaissent`, async () => {
      const paare = V8.filter((s) => s.d === d).map((s) => s.paar);
      const soll = ohnePaare(VOLL, paare);
      if (["verw", "terrain", "projekte", "geld"].includes(d)) expect(paare).toEqual([]); else expect(paare.length).toBeGreaterThan(0);
      for (const w of AUS_WERTE) {
        await schalter(lueckenSchalter(d), w);
        expect(await ausgabe(), `${d} = ${String(w)}`).toEqual(soll);
      }
      await schalter(lueckenSchalter(d), "an");
      expect(await ausgabe()).toEqual(VOLL);
    }, 900_000);
  }
});
