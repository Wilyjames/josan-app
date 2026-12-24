// JUMEAU-2 (24.12.2026) — 20261224003900 : les « Vorlieben » (Konzept §7.3) ont leur serveur. Les clés
// concept:v2_praeferenzen_1220 et planspiel:v2_praeferenzen_1221 sont allumées en production et l'écran appelait trois
// fonctions qu'aucune migration ne portait. Ici : sans la migration la fonction manque (ce que l'écran voyait), avec elle
// la saisie va jusqu'au bout ; droits, clé éteinte, doublon, suppression, retour exact. DONNÉES INVENTÉES.
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";
import fs from "node:fs";
import { it, expect, beforeAll, afterAll } from "vitest";
import { weltBauen, KONTEN, LESETUER_STAGING } from "../../../scripts/r33/boot-bank/welt.mjs";

const N = "20261224003900_v2_praeferenzen_1224", K = "concept:v2_praeferenzen_1220";
const lies = (p) => __anwenden(() => fs.readFileSync(p, "utf8"));
const hin = () => db.exec(lies(`supabase/migrations/${N}.sql`)), her = () => db.exec(lies(`supabase/rollback/${N}_inverse.sql`));
let db;
const q = async (s, p) => (await db.query(s, p)).rows;
const von = (d) => KONTEN.find((k) => k.drole === d).id;
const als = async (d, sql, p) => {
  await db.exec("begin");
  try {
    await q("select set_config('request.jwt.claims', $1, true)", [JSON.stringify(d === "anon" ? { role: "anon" } : { sub: von(d), role: "authenticated" })]);
    await db.exec(d === "anon" ? "set local role anon" : "set local role authenticated");
    return (await q(sql, p))[0].r;
  } catch (e) { return { code: e.code }; } finally { await db.exec("rollback").catch(() => {}); }
};
const fest = async (d, sql, p) => { await q("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: von(d), role: "authenticated" })]); return (await q(sql, p))[0].r; };
const schalter = (an) => q(`update public.app_config set value = ${an ? "value || jsonb_build_object($1::text, 'an')" : "value - $1::text"} where key = 'read_from'`, [K]);
const LESEN = "select public.v2_praeferenzen_lesen() r", SETZEN = "select public.v2_praeferenz_setzen($1, $2, $3, $4) r", WEG = "select public.v2_praeferenz_loeschen($1) r";
const da = async () => (await q("select count(*)::int n from pg_proc where pronamespace = 'public'::regnamespace and proname in ('v2_praeferenzen_an', 'v2_praeferenzen_lesen', 'v2_praeferenz_setzen', 'v2_praeferenz_loeschen')"))[0].n;

beforeAll(async () => { db = (await weltBauen({ log: () => {}, lesetuer: LESETUER_STAGING })).db; }, 900000);
afterAll(async () => { await db?.close(); });

it("sans la migration, les trois fonctions manquent ; avec elle, elles sont là ; rejouable ; le retour retire tout", async () => {
  await her(); expect(await da()).toBe(0);
  expect((await als("chefin", LESEN)).code).toBe("42883");   // ce que l'écran recevait : « die Server-Funktion fehlt »
  await hin(); expect(await da()).toBe(4); await hin(); expect(await da()).toBe(4);
  await her(); expect(await da()).toBe(0); expect((await q("select to_regclass('public.v2_praeferenzen') t"))[0].t).toBe(null);
  await hin();
}, 600000);

it("clé éteinte : 55000 ; anonyme : refusé ; la table ne se lit pas en direct", async () => {
  await schalter(false);
  expect((await als("chefin", LESEN)).code).toBe("55000");
  expect((await als("chefin", SETZEN, ["fahrzeug", "fz-probe-1", null, "Probeheim"])).code).toBe("55000");
  await schalter(true);
  expect((await als("anon", LESEN)).code).toBe("42501");
  expect((await als("chefin", "select count(*)::int r from public.v2_praeferenzen")).code).toBe("42501");
}, 120000);

it("la saisie va jusqu'au bout : poser, relire, pas de doublon, valeurs fausses refusées, retirer", async () => {
  await schalter(true);
  expect(await fest("chefin", LESEN)).toEqual([]);
  const a = await fest("chefin", SETZEN, ["fahrzeug", " fz-probe-1 ", null, "Probeheim"]);
  expect(a.neu).toBe(true);
  expect((await fest("chefin", SETZEN, ["fahrzeug", "fz-probe-1", null, "probeheim"])).neu).toBe(false);   // même ressource, même Baustelle : une seule ligne
  const b = await fest("chefin", SETZEN, ["material", "art-probe-7", null, null]);
  expect(await fest("chefin", LESEN)).toEqual([
    { id: a.id, art: "fahrzeug", ressource_id: "fz-probe-1", engagement_id: null, baustelle: "Probeheim" },
    { id: b.id, art: "material", ressource_id: "art-probe-7", engagement_id: null, baustelle: null }]);
  expect((await q("select erfasst_von v from public.v2_praeferenzen where id = $1", [a.id]))[0].v).toBe(von("chefin"));
  for (const p of [["auto", "x", null, null], [null, "x", null, null], ["fahrzeug", "  ", null, null], ["fahrzeug", "x", "e1", "B1"]]) expect((await als("chefin", SETZEN, p)).code, JSON.stringify(p)).toBe("22023");
  expect(await fest("chefin", WEG, [a.id])).toBe(true); expect(await fest("chefin", WEG, [a.id])).toBe(false);
  expect((await fest("chefin", LESEN)).map((x) => x.id)).toEqual([b.id]);
}, 120000);

it("les droits sont ceux d'aujourd'hui : lire = ansicht.plan, écrire = schreiben.plan, rien de plus", async () => {
  await schalter(true);
  for (const k of KONTEN) {
    await q("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: k.id, role: "authenticated" })]);
    const r = (await q("select public.hat_recht('ansicht.plan') l, public.hat_recht('schreiben.plan') s"))[0];
    const l = await als(k.drole, LESEN), s = await als(k.drole, SETZEN, ["buero", "p-probe", null, null]);
    expect(Array.isArray(l), `${k.drole} lesen`).toBe(r.l); if (!r.l) expect(l.code).toBe("42501");
    expect(!!(s && s.neu !== undefined), `${k.drole} setzen`).toBe(r.s); if (!r.s) expect(s.code).toBe("42501");
  }
}, 120000);
