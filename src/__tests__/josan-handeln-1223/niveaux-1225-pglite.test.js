// 25.12.2026 (ordre du Chef) — 20261224018900 sur un vrai Postgres (PGlite) : 2 → 3, la paie à 3 au plus, ce qu'une personne a réglé reste, le retour rend tout.
import { it, expect, beforeAll, afterAll } from "vitest";
import { serverBauen } from "../zwei-tabs-c1/_zwei-tabs.js";
import { sqlDatei } from "./_welt.js";

const HIN = sqlDatei("supabase/migrations/20261224018900_niveaux_chef_1225.sql"), HER = sqlDatei("supabase/rollback/20261224018900_niveaux_chef_1225_inverse.sql");
const HOCH = [...HIN.split("-- ① Katalog")[1].split("] loop")[0].matchAll(/'([0-9a-f]{10})'/g)].map((m) => m[1]);
const BLEIBT = ['835fea1b81', '31f255e1d0', '67763d35ac'], ABL = ['D1.befehle.nachtragEinreichen', 'D1.befehle.nachtragEntscheiden', 'D2.bautagebuch.freigabe', 'D2.ln.nachtragAbrechnen'], LOHN = ['DL.lohn.kraftstoffAbzugEntscheiden', 'DL.lohn.fuhrparkAbzugEntscheiden', 'DL.lohn.vorschussAbziehen', 'DL.lohn.klaerungFall', 'DL.lohn.sammelFreigabe'];
let S;
const kat = async (ids) => Object.fromEntries((await S.q("select katalog_id id, stufe, geaendert_am::text am from public.zwilling_autonomie where katalog_id = any ($1) order by 1", [ids])).map((r) => [r.id, r]));
const abl = async (ids) => Object.fromEntries((await S.q("select ablauf_id id, stufe, quelle, grund from public.zwilling_ablauf_stufe where ablauf_id = any ($1) order by 1", [ids])).map((r) => [r.id, r]));
const alles = async () => ({ k: await kat([...HOCH, ...BLEIBT]), a: await abl([...ABL, ...LOHN, "D1.app.ersatzKette", "D2.ln.mahnen"]) });
beforeAll(async () => {
  S = await serverBauen();
  await S.schalter({ "zwilling:regler_1213": "an", "zwilling:autopilot_1214": "an", "vernetzung:auto_max_1217": "an", "fix:autonomie_ohne_deckel_1221": "an", "vernetzung:kette_1217": "an", "concept:vernetzung_1217": "an", "vernetzung:ausfuehrer_1217": "an", "vernetzung:wirkung_lohn_1217": "an" });
  await S.q("delete from public.zwilling_autonomie where katalog_id = any ($1)", [[...HOCH, ...BLEIBT]]);
  await S.q("insert into public.zwilling_autonomie (katalog_id, stufe) select id, 2 from public.zwilling_katalog where id = any ($1)", [[...HOCH, ...BLEIBT]]);
  await S.q("delete from public.zwilling_ablauf_stufe where ablauf_id = any ($1)", [[...ABL, ...LOHN, "D1.app.ersatzKette", "D2.ln.mahnen"]]);
  await S.q("insert into public.zwilling_ablauf_deckel (ablauf_id, deckel) select x, 3 from unnest($1::text[]) x on conflict (ablauf_id) do update set deckel = 3", [ABL]);
  await S.q("insert into public.zwilling_ablauf_stufe (ablauf_id, stufe, quelle, grund) select x, 2, 'eigen', 'vorher' from unnest($1::text[]) x", [[...ABL, "D2.ln.mahnen"]]);
}, 900_000);
afterAll(async () => { if (S) await S.db.close(); });

it("2 → 3 ; ce qui demande plus qu'un Ja reste à 2 ; la paie à 3 ; rejouée, rien de plus ; le retour rend chaque ligne", async () => {
  const vor = await alles(); expect(Object.keys(vor.k).length).toBe(HOCH.length + BLEIBT.length); expect(HOCH.length).toBe(86);
  const an = (await S.q("select public.vernetzung_wirkung_an('lohn') w"))[0].w; expect(an).toBe(true);
  await S.db.exec(HIN); const nach = await alles();
  expect(HOCH.every((i) => nach.k[i].stufe === 3)).toBe(true); expect(BLEIBT.every((i) => nach.k[i].stufe === 2)).toBe(true);
  expect(ABL.map((i) => nach.a[i].stufe)).toEqual([3, 3, 3, 3]); expect(LOHN.map((i) => nach.a[i].stufe)).toEqual([3, 3, 3, 3, 3]); expect(nach.a["D2.ln.mahnen"].stufe).toBe(2);
  const spur = async () => (await S.q("select count(*)::int n from public.zwilling_regler_verlauf where grund = 'Anordnung des Chefs, 25.12.2026 (20261224018900)'"))[0].n; const n = await spur();
  await S.db.exec(HIN); expect(await spur()).toBe(n); expect(await alles()).toEqual(nach);
  await S.db.exec(HER); expect(await alles()).toEqual(vor); await S.db.exec(HER); expect(await alles()).toEqual(vor);
}, 600_000);
it("ce que la Geschäftsführung règle après reste, au retour aussi", async () => {
  await S.db.exec(HIN); await S.rpc("zwilling_autonomie_setzen", { p_id: HOCH[3], p_stufe: 4, p_grund: "Probe" }, "chefin");
  await S.rpc("zwilling_ablauf_stufe_setzen", { p_ablauf: LOHN[0], p_stufe: 1, p_grund: "Probe" }, "chefin");
  await S.db.exec(HIN); expect((await kat([HOCH[3]]))[HOCH[3]].stufe).toBe(4); expect((await abl(LOHN))[LOHN[0]].stufe).toBe(1);
  await S.db.exec(HER); expect((await kat([HOCH[3], HOCH[4]]))[HOCH[3]].stufe).toBe(4); expect((await kat([HOCH[4]]))[HOCH[4]].stufe).toBe(2); expect((await abl(LOHN))[LOHN[0]].stufe).toBe(1);
}, 600_000);
it("clé de la paie éteinte : aucun niveau de paie", async () => {
  await S.q("delete from public.zwilling_ablauf_stufe where ablauf_id = any ($1)", [LOHN]); await S.schalter({ "vernetzung:wirkung_lohn_1217": "aus" });
  await S.db.exec(HIN); expect(await abl(LOHN)).toEqual({}); await S.db.exec(HER);
}, 600_000);
