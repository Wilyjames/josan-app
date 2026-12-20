// ============================================================
//  LOT G7 (18.12.2026, AUDIT-16 relu par V2-RACCORD) — 20261218540200_v2_dossier_vorpruefung.sql dans le monde PGlite :
//   ① clé v2audit:g7_vorpruefung_1218 AUS : vorpruefen 55000, rien écrit ; entscheiden fait ce qu'il faisait (sans relecture)
//   ② clé AN : entscheiden refusé (22023) sans relecture valide ; source changée / non lue / diagnostic sans version → gueltig
//      false, aucune décision ; relecture valide → décision ; relecture de plus de 15 min → refus ; clés tabou refusées
//   ③ droits (Mitarbeiter et anon refusés, aucune lecture directe de la table) ; classe betrieb ; inverse (corps de 490000 rendu)
//  Données inventées (comptes de banc _welt.js).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../../__tests__/m2-s-droits/_welt.js";

const INV = "supabase/rollback/20261218540200_v2_dossier_vorpruefung_inverse.sql";
const K = "v2audit:g7_vorpruefung_1218";
const J = (x) => JSON.stringify(x);
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const schalter = (k, w) => q(`insert into public.app_config (key, value) values ('read_from', jsonb_build_object($1::text, $2::text)) on conflict (key) do update set value = public.app_config.value || jsonb_build_object($1::text, $2::text)`, [k, w]);
const als = async (k, sql, p) => {
  await db.exec("begin");
  try {
    if (k === "anon") { await q("select set_config('request.jwt.claims', $1, true)", [J({ role: "anon" })]); await db.exec("set local role anon"); }
    else { await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[k].sub, role: "authenticated" })]); await db.exec("set local role authenticated"); }
    const r = (await q(sql, p))[0].r; await db.exec("commit"); return r;
  } catch (e) { await db.exec("rollback"); return `${e.code}`; }
};
const D = "ent-00000000000000d1"; const E = "ent-00000000000000e2"; const F = "ent-00000000000000f3"; const G = "ent-0000000000000071"; const H = "ent-0000000000000081";
const OPT = J([{ id: "var-a", geste: "zeuge.erinnern", ablauf: "D9.g7.zeuge" }]);
const MIT = J({ versionen: { wochenplan: "v7", stamm: "v3" } });
const pruefen = (id, rel, wer = "chefin") => als(wer, "select public.zwilling_entscheidung_vorpruefen($1, $2::jsonb) r", [id, J(rel)]);
const entscheiden = (id, wer = "chefin") => als(wer, "select public.zwilling_entscheidung_entscheiden($1, 'var-a', 'signal', null) r", [id]);
const anzahl = async () => (await q("select count(*)::int n from public.zwilling_entscheidung_vorpruefungen"))[0].n;

beforeAll(async () => {
  db = await weltAufbauen();
  for (const k of ["zwilling:regler_1213", "concept:v2_dossier_1218"]) await schalter(k, "an");
  for (const id of [D, F, G, H]) await als("chefin", "select public.zwilling_entscheidung_speichern($1, 'B', $2::jsonb, '{}'::jsonb, $3::jsonb) r", [id, MIT, OPT]);
  await als("chefin", "select public.zwilling_entscheidung_speichern($1, 'B', '{}'::jsonb, '{}'::jsonb, $2::jsonb) r", [E, OPT]);
}, 1_800_000);
afterAll(async () => { if (db) await db.close(); });

describe("G7 · 20261218540200 · vorpruefung", () => {
  it("① clé AUS (absente, « aus », « AN ») : 55000, rien écrit ; entscheiden décide comme avant", async () => {
    for (const w of [null, "aus", "AN"]) {
      if (w) await schalter(K, w);
      expect(await pruefen(D, { wochenplan: "v7", stamm: "v3" })).toBe("55000");
    }
    expect(await anzahl()).toBe(0);
    expect(await entscheiden(F)).toMatchObject({ id: F, phase: "entschieden", gewaehlt: "var-a", effekt: "signal", neu: true });
    await schalter(K, "an"); await schalter("concept:v2_dossier_1218", "aus");
    expect(await pruefen(D, { wochenplan: "v7", stamm: "v3" })).toBe("55000");
    await schalter("concept:v2_dossier_1218", "an");
  });
  it("② clé AN : sans relecture valide, aucune décision ; écart, source non lue, sans version → gueltig false", async () => {
    await schalter(K, "an");
    expect(await entscheiden(D)).toBe("22023");                                   // aucune relecture
    const geaendert = await pruefen(D, { wochenplan: "v8", stamm: "v3" });
    expect(geaendert).toMatchObject({ gueltig: false, geaendert: [{ quelle: "wochenplan", alt: "v7", neu: "v8" }], nicht_gelesen: [], ohne_quellen: false });
    expect(await entscheiden(D)).toBe("22023");
    expect(await pruefen(D, { wochenplan: "v7", stamm: null })).toMatchObject({ gueltig: false, geaendert: [], nicht_gelesen: ["stamm"] });
    expect(await pruefen(D, { wochenplan: "v7" })).toMatchObject({ gueltig: false, nicht_gelesen: ["stamm"] });
    expect(await pruefen(E, { wochenplan: "v7" })).toMatchObject({ gueltig: false, ohne_quellen: true });
    expect(await entscheiden(E)).toBe("22023");
    expect(await pruefen(D, { lohnsatz: "1" })).toBe("22023");                    // clé tabou
    expect(await pruefen(D, "x")).toBe("22023");
    expect(await pruefen("ent-ffffffffffffffff", {})).toBe("22023");
    const ok = await pruefen(D, { wochenplan: "v7", stamm: "v3", extra: "egal" });
    expect(ok).toMatchObject({ entscheidung_id: D, gueltig: true, geaendert: [], nicht_gelesen: [] });
    expect(await entscheiden(D)).toMatchObject({ id: D, phase: "entschieden", neu: true });
    expect(await entscheiden(D)).toMatchObject({ id: D, neu: false });           // idempotent, inchangé
    expect(await pruefen(D, { wochenplan: "v7", stamm: "v3" })).toBe("22023");   // déjà décidé
    // la DERNIÈRE relecture compte : valide puis changée → refus
    await pruefen(G, { wochenplan: "v7", stamm: "v3" }); await pruefen(G, { wochenplan: "v9", stamm: "v3" });
    expect(await entscheiden(G)).toBe("22023");
    // relecture valide mais vieille de plus de 15 min → refus
    await pruefen(H, { wochenplan: "v7", stamm: "v3" });
    await q("update public.zwilling_entscheidung_vorpruefungen set geprueft_am = now() - interval '20 minutes' where entscheidung_id = $1", [H]);
    expect(await entscheiden(H)).toBe("22023");
    const z = (await q("select geprueft_von::text v from public.zwilling_entscheidung_vorpruefungen where entscheidung_id = $1 limit 1", [D]))[0].v;
    expect(z).toBe(KONTEN.chefin.sub);
  });
  it("③ droits, classe, inverse (corps de 490000 rendu, table gardée)", async () => {
    expect(await pruefen(G, { wochenplan: "v7", stamm: "v3" }, "ma")).toBe("42501");
    expect(await pruefen(G, { wochenplan: "v7", stamm: "v3" }, "anon")).toBe("42501");
    expect(await als("chefin", "select count(*)::int r from public.zwilling_entscheidung_vorpruefungen")).toBe("42501");
    expect((await q("select klasse from public.tabellen_klassen where tabelle = 'zwilling_entscheidung_vorpruefungen'"))[0].klasse).toBe("betrieb");
    const n = await anzahl();
    expect(n).toBeGreaterThan(5);
    await db.exec(fs.readFileSync(path.join(process.cwd(), INV), "utf8"));
    expect(await anzahl()).toBe(n);
    expect((await q("select count(*)::int n from pg_proc where proname in ('zwilling_entscheidung_vorpruefen', 'v2_dossier_vorgeprueft', 'v2_dossier_vorpruefung_an')"))[0].n).toBe(0);
    const def = (await q("select pg_get_functiondef('public.zwilling_entscheidung_entscheiden(text, text, text, uuid)'::regprocedure) d"))[0].d;
    expect(def).not.toMatch(/vorpruef|vorgeprueft/);
    expect(await entscheiden(G)).toMatchObject({ id: G, phase: "entschieden" });   // sans G7 : décide comme avant
  });
});
