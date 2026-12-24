// JUMEAU-2 (24.12.2026) — 20261224004400 : un pas d'Ablauf partagé en parties a son fait « Ein Schritt wartet ».
// Avant : la fonction cherchait la tâche `…:folge_n`, absente pour ces pas (une tâche par partie, `…:folge_n:teil_k`) :
// aucun fait, personne ne voyait le pas. Ici : un fait par pas, chez les porteurs des parties ouvertes ; une partie faite
// sort son porteur ; toutes faites : le fait se ferme ; un pas simple ne change pas ; retour exact. DONNÉES INVENTÉES.
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";
import fs from "node:fs";
import { it, expect, beforeAll, afterAll } from "vitest";
import { weltBauen, KONTEN, LESETUER_STAGING } from "../../../scripts/r33/boot-bank/welt.mjs";

const N6 = "20261224004300_ablauf_schritt_an_traeger_1224", N = "20261224004400_ablauf_schritt_teile_1224";
const lies = (p) => __anwenden(() => fs.readFileSync(p, "utf8"));
const hin = (n = N) => db.exec(lies(`supabase/migrations/${n}.sql`)), her = (n = N) => db.exec(lies(`supabase/rollback/${n}_inverse.sql`));
let db;
const q = async (s, p) => (await db.query(s, p)).rows;
const von = (d) => KONTEN.find((k) => k.drole === d).id;
const als = async (d, sql, p) => {
  await db.exec("begin");
  try {
    await q("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: von(d), role: "authenticated" })]);
    await db.exec("set local role authenticated");
    return (await q(sql, p))[0].r;
  } catch (e) { return { code: e.code, m: e.message }; } finally { await db.exec("rollback").catch(() => {}); }
};
const ID = "funktion_folge:materialbestellung:probe_baken", F2 = `netz:${ID}#2`, F3 = `netz:${ID}#3`;
const SCHRITTE = [{ nr: 1, funktion_id: "material_logistik", profil: "material", titel: "Bestand prüfen" },
  { nr: 2, funktion_id: "material_logistik", titel: "Material bestellen", teile: [{ profil: "material", titel: "Bestellung vorbereiten" }, { profil: "verwaltung", titel: "Bestellung freigeben" }] },
  { nr: 3, funktion_id: "material_logistik", profil: "material", titel: "Wareneingang prüfen" }];
const kette = { id: ID, kette: "funktion_folge", kontext: { folge: { modell: { id: "materialbestellung", version: 1, name: "Material (Probe)" }, schritte: SCHRITTE }, anlass: "Probe Baken" }, schritte: [], abgebrochen: null };
const t = (nr, rolle, status = "zugewiesen", teil = null, deadline = "2026-12-28") => ({ id: `kette:${ID}:folge_${nr}${teil ? `:teil_${teil}` : ""}`, titel: "x", besitzerRolle: rolle, status, deadline });
const lage = async (todos) => {
  await q("update public.zwilling_fakten set letzte_am = now() - interval '11 minutes' where id like $1", [`netz:${ID}#%`]);
  for (const [k, v] of [["state:ketten", JSON.stringify([kette])], ["state:koordination", JSON.stringify({ todos })]])
    await q("insert into public.app_state (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value", [k, v]);
  return (await q("select public.zwilling_netz_spiegeln() r"))[0].r;
};
const fakt = async (id) => (await q("select inhaber, offen, frist::text frist from public.zwilling_fakten where id = $1", [id]))[0] || null;
const sieht = async (d, id) => { const r = await als(d, "select public.planspiel_fassung_fakten_meine_1223() r"); return r && Array.isArray(r.fakten) ? r.fakten.some((f) => f.id === id) : r; };
const def = async () => (await q("select pg_get_functiondef('public.zwilling_netz_spiegeln()'::regprocedure) d"))[0].d;
const TEILE = [t(1, "material", "erledigt"), t(2, "material", "zugewiesen", 1, "2026-12-29"), t(2, "verwaltung", "zugewiesen", 2, "2026-12-28")];

beforeAll(async () => {
  db = (await weltBauen({ log: () => {}, lesetuer: LESETUER_STAGING })).db;
  await q("update public.app_config set value = value || jsonb_build_object('zwilling:ein_zustand_1213', 'an') where key = 'read_from'");
  await her("20261224008300_schritt_traeger_im_fakt_1224");   // la plus neuve d'abord
  await her("20261224004900_netz_spiegeln_ein_gang_1224");   // l'écriture groupée se retire avant tout
  await her(); await hin(N6);
}, 900000);
afterAll(async () => { await db?.close(); });

it("sans la migration : un pas à parties n'a aucun fait, ses porteurs ne voient rien", async () => {
  await lage(TEILE);
  expect(await fakt(F2)).toBe(null);
  expect(await sieht("material", F2)).toBe(false); expect(await sieht("verwaltung", F2)).toBe(false);
}, 600000);

it("elle exige 20261224004300 ; avec elle : UN fait pour le pas, chez les porteurs des parties ouvertes, Frist de la plus pressée ; rejouable", async () => {
  const vor = await def();
  await hin(); const mit = await def(); await hin(); expect(await def()).toBe(mit); expect(mit).not.toBe(vor);
  await lage(TEILE);
  const f = await fakt(F2); expect([...f.inhaber].sort()).toEqual(["material", "verwaltung"]); expect(f.offen).toBe(true); expect(f.frist).toBe("2026-12-28");
  expect((await q("select count(*)::int n from public.zwilling_fakten where id like $1", [`netz:${ID}#2%`]))[0].n).toBe(1);
  expect(await sieht("material", F2)).toBe(true); expect(await sieht("verwaltung", F2)).toBe(true);
}, 600000);

it("une partie faite : son porteur sort ; toutes faites : le fait se ferme et le pas simple suivant a son titulaire", async () => {
  await lage([t(1, "material", "erledigt"), t(2, "material", "zugewiesen", 1, "2026-12-29"), t(2, "verwaltung", "erledigt", 2)]);
  const f = await fakt(F2); expect(f.inhaber).toEqual(["material"]); expect(f.frist).toBe("2026-12-29");
  await lage([t(1, "material", "erledigt"), t(2, "material", "erledigt", 1), t(2, "verwaltung", "erledigt", 2), t(3, "material")]);
  expect((await fakt(F2)).offen).toBe(false);
  expect((await fakt(F3)).inhaber).toEqual(["material"]);
}, 600000);

it("un pas sans profil dont la tâche est au titulaire de la fonction : le profil de ce compte reçoit le fait", async () => {
  const S2 = [...SCHRITTE, { nr: 4, funktion_id: "ohne_abteilung", titel: "Schritt beim Inhaber der Funktion" }];
  const k2 = { ...kette, kontext: { ...kette.kontext, folge: { ...kette.kontext.folge, schritte: S2 } } };
  const todos = [t(1, "material", "erledigt"), t(2, "material", "erledigt", 1), t(2, "verwaltung", "erledigt", 2), t(3, "material", "erledigt"), { id: `kette:${ID}:folge_4`, titel: "x", besitzerId: von("verwaltung"), besitzerRolle: null, status: "zugewiesen", deadline: "2026-12-30" }];
  for (const [k, v] of [["state:ketten", JSON.stringify([k2])], ["state:koordination", JSON.stringify({ todos })]])
    await q("insert into public.app_state (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value", [k, v]);
  await q("select public.zwilling_netz_spiegeln()");
  expect((await fakt(`netz:${ID}#4`)).inhaber).toEqual(["verwaltung"]);
  expect(await sieht("verwaltung", `netz:${ID}#4`)).toBe(true);
}, 600000);

it("le retour rend le corps de 20261224004300 au caractère près ; les faits des pas à parties se ferment", async () => {
  await lage(TEILE); expect((await fakt(F2)).offen).toBe(true);
  const mit = await def(); await her(N6).then(() => { throw new Error("l'inverse de 004300 aurait dû refuser"); }, (e) => expect(String(e.message)).toContain("20261224004400")); expect(await def()).toBe(mit);
  await her(); const ohne = await def(); expect(ohne).not.toContain("JUMEAU-2 1224 teile"); expect(ohne).toContain("JUMEAU-2 1224 :");
  await her(); expect(await def()).toBe(ohne);
  await lage(TEILE); expect((await fakt(F2)).offen).toBe(false);
  await her(N6); expect(await def()).not.toContain("JUMEAU-2 1224");
  expect((await als("chefin", "select 1 r"))).toBe(1);
  await hin().then(() => { throw new Error("aurait dû refuser sans 004300"); }, (e) => expect(String(e.message)).toContain("20261224004300"));
}, 600000);
