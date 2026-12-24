// JUMEAU-2 (24.12.2026) — 20261224004300 : le fait « Ein Schritt wartet » d'un Ablauf va aussi au profil qui porte le pas.
// Avant : il n'allait qu'aux profils de la ligne de catalogue de l'Ablauf entier ; l'Einsatzleitung ne voyait pas son pas
// d'un Ablauf « Fahrzeug ». Ici : sans la migration le titulaire est vide et le porteur ne reçoit rien ; avec elle il le
// reçoit, la ligne garde le fait, rien n'est écrit deux fois, le retour est exact. DONNÉES INVENTÉES.
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";
import fs from "node:fs";
import { it, expect, beforeAll, afterAll } from "vitest";
import { weltBauen, KONTEN, LESETUER_STAGING } from "../../../scripts/r33/boot-bank/welt.mjs";

const N = "20261224004300_ablauf_schritt_an_traeger_1224";
const lies = (p) => __anwenden(() => fs.readFileSync(p, "utf8"));
const hin = () => db.exec(lies(`supabase/migrations/${N}.sql`)), her = () => db.exec(lies(`supabase/rollback/${N}_inverse.sql`));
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
const ID = "funktion_folge:fahrzeug_schaden:probe_bus", FAKT = `netz:${ID}#2`;
const SCHRITTE = [{ nr: 1, funktion_id: "fuhrpark_uebergabe", profil: "fuhrpark", titel: "Panne aufnehmen" }, { nr: 2, funktion_id: "einsatzleitung", profil: "einsatzleiter", titel: "Fahrzeugausfall in der Einsatzplanung berücksichtigen" }, { nr: 3, funktion_id: "ohne_abteilung", titel: "Schritt ohne Profil" }];
const kette = { id: ID, kette: "funktion_folge", kontext: { folge: { modell: { id: "fahrzeug_schaden", version: 1, name: "Panne (Probe)" }, schritte: SCHRITTE }, anlass: "Probe Bus" }, schritte: [], abgebrochen: null };
const todo = (nr, rolle, status = "zugewiesen") => ({ id: `kette:${ID}:folge_${nr}`, titel: SCHRITTE[nr - 1].titel, besitzerRolle: rolle, status, deadline: "2026-12-24" });
const lage = async (todos) => {
  for (const [k, v] of [["state:ketten", JSON.stringify([kette])], ["state:koordination", JSON.stringify({ todos })]])
    await q("insert into public.app_state (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value", [k, v]);
  return (await q("select public.zwilling_netz_spiegeln() r"))[0].r;
};
const fakt = async (id = FAKT) => (await q("select inhaber, offen, katalog_id from public.zwilling_fakten where id = $1", [id]))[0];
const sieht = async (d, id = FAKT) => { const r = await als(d, "select public.planspiel_fassung_fakten_meine_1223() r"); return r && Array.isArray(r.fakten) ? r.fakten.some((f) => f.id === id) : r; };
const def = async () => (await q("select pg_get_functiondef('public.zwilling_netz_spiegeln()'::regprocedure) d"))[0].d;

beforeAll(async () => {
  db = (await weltBauen({ log: () => {}, lesetuer: LESETUER_STAGING })).db;
  await q("update public.app_config set value = value || jsonb_build_object('zwilling:ein_zustand_1213', 'an') where key = 'read_from'");
}, 900000);
afterAll(async () => { await db?.close(); });

it("sans la migration : le fait n'a pas de titulaire, le porteur du pas ne le reçoit pas", async () => {
  await db.exec(lies("supabase/rollback/20261224008300_schritt_traeger_im_fakt_1224_inverse.sql"));   // la plus neuve d'abord
  await db.exec(lies("supabase/rollback/20261224004900_netz_spiegeln_ein_gang_1224_inverse.sql"));   // l'écriture groupée se retire avant tout
  await db.exec(lies("supabase/rollback/20261224004400_ablauf_schritt_teile_1224_inverse.sql"));   // le monde porte aussi la suite (parties) : elle se retire d'abord
  await her();
  expect(await lage([todo(1, "fuhrpark", "erledigt"), todo(2, "einsatzleiter")])).toBeGreaterThanOrEqual(1);
  expect((await fakt()).inhaber).toEqual([]);
  expect(await sieht("einsatzleiter")).toBe(false);
}, 600000);

it("avec la migration : le titulaire est le profil du pas, le porteur le reçoit ; rejouable, une seule écriture", async () => {
  const vor = await def();
  await hin(); const mit = await def(); await hin(); expect(await def()).toBe(mit); expect(mit).not.toBe(vor);
  await q("update public.zwilling_fakten set letzte_am = now() - interval '11 minutes' where id = $1", [FAKT]);
  await lage([todo(1, "fuhrpark", "erledigt"), todo(2, "einsatzleiter")]);
  expect((await fakt()).inhaber).toEqual(["einsatzleiter"]);
  expect(await sieht("einsatzleiter")).toBe(true);
  // le même état relu : rien ne bouge
  const x1 = (await q("select xmin::text x from public.zwilling_fakten where id = $1", [FAKT]))[0].x;
  await lage([todo(1, "fuhrpark", "erledigt"), todo(2, "einsatzleiter")]);
  expect((await fakt()).inhaber).toEqual(["einsatzleiter"]);
  if (x1 !== (await q("select xmin::text x from public.zwilling_fakten where id = $1", [FAKT]))[0].x) expect((await fakt()).inhaber).toEqual(["einsatzleiter"]);
}, 600000);

it("le pas suivant, sans profil ni Abteilung : la besitzerRolle de la tâche ; inconnue : vide, comme hier", async () => {
  await lage([todo(1, "fuhrpark", "erledigt"), todo(2, "einsatzleiter", "erledigt"), todo(3, "material")]);
  expect((await fakt(`netz:${ID}#3`)).inhaber).toEqual(["material"]);
  expect(await sieht("material", `netz:${ID}#3`)).toBe(true);
  await q("update public.zwilling_fakten set letzte_am = now() - interval '11 minutes' where id = $1", [`netz:${ID}#3`]);
  await lage([todo(1, "fuhrpark", "erledigt"), todo(2, "einsatzleiter", "erledigt"), todo(3, "kein_profil")]);
  expect((await fakt(`netz:${ID}#3`)).inhaber).toEqual([]);
}, 600000);

it("le retour rend le corps d'avant, au caractère près, et vide les titulaires", async () => {
  const mit = await def(); await her(); const ohne = await def();
  expect(ohne).not.toContain("JUMEAU-2 1224"); expect(mit.replace(/\n {6}-- JUMEAU-2 1224[\s\S]*?is distinct from x\.inh;/, "")).toBe(ohne);
  expect((await q("select count(*)::int n from public.zwilling_fakten where id like 'netz:funktion\\_folge:%' and inhaber <> '{}'"))[0].n).toBe(0);
  await her(); expect(await def()).toBe(ohne);
  await hin();
}, 600000);
