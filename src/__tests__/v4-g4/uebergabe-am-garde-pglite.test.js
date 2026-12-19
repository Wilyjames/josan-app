// ============================================================
//  M3 vague 4 · G4 point 4 (b) (30.11.2026) · C43 — uebergabeAm gardé au serveur (20261130198300, dans
//  app_state_gf03_zuweisen, trg_18) sous read_from["koordination:uebergabe_am_garde_1130"] = "an".
//  La garde accepte EXACTEMENT ce que l'app écrit : la VRAIE porte todoSpeichern (koordination/repository.js) fabrique
//  les valeurs écrites (porteur changé → uebergabeAm, sinon recopié), qui passent ; les formes forgées sont refusées.
//  PGlite, toutes les migrations ; un seul monde : SANS 198300 (rouge : tout passe), puis AVEC.
//  G4_OHNE=1 : la migration n'est pas posée. DONNÉES INVENTÉES.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import fs from "node:fs";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { setzen, lesen, U } from "../w4/_ma-schreiben.js";
import { r32Base } from "../w4/_r32.js";
import { spielen } from "../bugs947/l15/_pglite-dekor.js";

// la vraie porte de l'app, sur un magasin en mémoire : elle dit ce que l'app ÉCRIT
const MAGASIN = new Map();
vi.mock("../../lib/storage.js", async (orig) => ({ ...(await orig()),
  sGet: async (k, d) => (MAGASIN.has(k) ? structuredClone(MAGASIN.get(k)) : d),
  sSet: async (k, v) => { MAGASIN.set(k, structuredClone(v)); return true; } }));
const { koordinationRepository } = await import("../../modules/koordination/repository.js");

const MIG = "20261130198300_g4_uebergabe_am_garde.sql";
const KK = "state:koordination";
const SCH = "koordination:uebergabe_am_garde_1130";
const PROD_MD5 = "4344a03843a694dc54edd5275af34b8a";
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const iso = (ms) => new Date(Date.now() + ms).toISOString();
const todo = (id, x) => ({ id, titel: "G4 Aufgabe " + id, prioritaet: "wichtig", status: "zugewiesen", quelle: "zugewiesen",
  besitzerRolle: "material", gesetztVon: "chefin", zugewiesenVon: "chefin", createdAt: iso(-48 * 3600e3), ...x });
const S = (todos) => ({ todos, ziele: [], berichte: [] });
async function als(fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: U.chefin, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
/** écrit `nach` sur `vor` en session chefin : "ok" ou le refus. upsert : le chemin insert … on conflict. */
async function schreibe(vor, nach, upsert = false) {
  await setzen(db, KK, S(vor));
  const v = Number((await q("select version from public.app_state where key = $1", [KK]))[0].version);
  try {
    await als(() => (upsert
      ? q("insert into public.app_state (key, value, version) values ($1, $2, $3 + 1) on conflict (key) do update set value = excluded.value, version = excluded.version", [KK, JSON.stringify(S(nach)), v])
      : q("update public.app_state set value = $2, version = $3 + 1 where key = $1 and version = $3", [KK, JSON.stringify(S(nach)), v])));
    return "ok";
  } catch (e) { return e.code === "42501" && /uebergabe_am_verweigert/.test(e.message) ? "refus" : e.code + " " + e.message; }
}
const schalter = (an) => db.exec(an
  ? `insert into public.app_config (key, value) values ('read_from', '{"${SCH}": "an"}'::jsonb) on conflict (key) do update set value = public.app_config.value || '{"${SCH}": "an"}'::jsonb`
  : `update public.app_config set value = value - '${SCH}' where key = 'read_from'`);

// ce que l'APP écrit (todoSpeichern) : porteur changé → uebergabeAm frais ; édition → recopié
async function appSchreibt(vor, aenderung) {
  MAGASIN.clear(); MAGASIN.set(KK, S(vor));
  try { await koordinationRepository.todoSpeichern(aenderung); } catch { /* les suites (Verlauf, cloche) après l'écriture : sans réseau au banc */ }
  return MAGASIN.get(KK).todos;
}
let FAELLE;
async function faelleBauen() {
  const t0 = todo("t1");
  const umgehaengt = await appSchreibt([t0], { id: "t1", besitzerRolle: "lohn" });               // A → B : uebergabeAm neu
  const zurueck = await appSchreibt(umgehaengt, { id: "t1", besitzerRolle: "material" });          // B → A : plus récent
  const editiert = await appSchreibt(umgehaengt, { id: "t1", titel: "G4 korrigiert" });           // édition : recopié
  const person = await appSchreibt([todo("t2", { besitzerRolle: "", besitzerId: "konto-1" })], { id: "t2", besitzerId: "konto-2" });
  return {
    // [vor, nach, attendu AVEC sous AN]
    "app · réattribution A → B (todoSpeichern)": [[t0], umgehaengt, "ok"],
    "app · retour B → A (todoSpeichern)": [umgehaengt, zurueck, "ok"],
    "app · édition sans changement de porteur (valeur recopiée)": [umgehaengt, editiert, "ok"],
    "app · réattribution d'une personne à une autre (besitzerId)": [[todo("t2", { besitzerRolle: "", besitzerId: "konto-1" })], person, "ok"],
    "app · tâche neuve (pas d'uebergabeAm)": [[], [todo("t3")], "ok"],
    "restauration d'une tâche supprimée qui porte son uebergabeAm": [[], [todo("t4", { besitzerRolle: "", uebergabeAm: iso(-3600e3) })], "ok"],
    "valeur plus ancienne ou retirée": [umgehaengt, [{ ...umgehaengt[0], uebergabeAm: iso(-90 * 3600e3) }], "ok"],
    "valeur mise à null": [umgehaengt, [{ ...umgehaengt[0], uebergabeAm: null }], "ok"],
    "FORGÉ · une date dans dix ans": [[t0], [{ ...t0, besitzerRolle: "lohn", uebergabeAm: "2036-11-30T10:00:00.000Z" }], "refus"],
    "FORGÉ · remise à maintenant sans changer de porteur": [umgehaengt, [{ ...umgehaengt[0], uebergabeAm: iso(0) }], "refus"],
    "FORGÉ · posée sur une tâche existante sans changement de porteur": [[t0], [{ ...t0, uebergabeAm: iso(0) }], "refus"],
    "FORGÉ · forme sans millisecondes": [[t0], [{ ...t0, besitzerRolle: "lohn", uebergabeAm: iso(0).slice(0, 19) + "Z" }], "refus"],
    "FORGÉ · nombre (ms)": [[t0], [{ ...t0, besitzerRolle: "lohn", uebergabeAm: Date.now() }], "refus"],
    "FORGÉ · date allemande": [[t0], [{ ...t0, besitzerRolle: "lohn", uebergabeAm: "30.11.2026" }], "refus"],
    "FORGÉ · date impossible": [[t0], [{ ...t0, besitzerRolle: "lohn", uebergabeAm: "2026-02-30T10:00:00.000Z" }], "refus"],
    "FORGÉ · dans 10 minutes (horloge en avance)": [[t0], [{ ...t0, besitzerRolle: "lohn", uebergabeAm: iso(10 * 60e3) }], "refus"],
    "tolérance · dans 2 minutes": [[t0], [{ ...t0, besitzerRolle: "lohn", uebergabeAm: iso(2 * 60e3) }], "ok"],
  };
}
async function matrix(upsert = false) { const o = {}; for (const [k, [v, n]] of Object.entries(FAELLE)) o[k] = await schreibe(v, n, upsert); return o; }
const md5 = async () => (await q("select md5(prosrc) m from pg_proc where proname = 'app_state_gf03_zuweisen'"))[0].m;
const attr = async () => (await q("select prosecdef, proconfig::text cfg, proacl::text acl from pg_proc where proname = 'app_state_gf03_zuweisen'"))[0];
let rot, md5Rot, attrRot, aus;

beforeAll(async () => {
  db = await r32Base({ ohne: [MIG, "20261130198700_g4fix_uebergabe_am_neutralisieren.sql"] });   // G4-fix : 198700 repart de ce corps (banc v4-g4-fix) — hors de ce monde
  FAELLE = await faelleBauen();
  md5Rot = await md5(); attrRot = await attr();
  await schalter(true);
  rot = await matrix();
  if (process.env.G4_OHNE !== "1") { await spielen(db, MIG); await spielen(db, MIG); }   // rejouable
  await schalter(false);
  aus = await matrix();
  await schalter(true);
}, 600000);
afterAll(async () => { await db?.close(); });

describe("G4 · 4b — uebergabeAm n'entre que tel que l'app l'écrit (koordination:uebergabe_am_garde_1130)", () => {
  it("la vraie porte todoSpeichern date la réattribution (toISOString) et recopie à l'édition", () => {
    const [, umg] = FAELLE["app · réattribution A → B (todoSpeichern)"];
    expect(umg[0].uebergabeAm).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);
    expect(FAELLE["app · édition sans changement de porteur (valeur recopiée)"][1][0].uebergabeAm).toBe(umg[0].uebergabeAm);
    expect(FAELLE["app · tâche neuve (pas d'uebergabeAm)"][1][0].uebergabeAm).toBeUndefined();
  });
  it("le monde SANS porte le corps de production (md5 4344a038…) et laisse tout passer (rouge mesuré)", () => {
    expect(md5Rot).toBe(PROD_MD5);
    expect(Object.values(rot).every((v) => v === "ok")).toBe(true);
  });
  it("AVEC, AN : ce que l'app écrit passe, le forgé est refusé (42501), chemin update", async () => {
    expect(await matrix()).toEqual(Object.fromEntries(Object.entries(FAELLE).map(([k, [, , e]]) => [k, e])));
  });
  it("AVEC, AN : même verdict par le chemin upsert (la ligne en place est le vrai OLD)", async () => {
    expect(await matrix(true)).toEqual(Object.fromEntries(Object.entries(FAELLE).map(([k, [, , e]]) => [k, e])));
  });
  it("AVEC, AUS : rien n'est jugé — tout passe, comme avant", () => {
    expect(aus).toEqual(rot);
  });
  it("le service (sans session) n'est pas jugé", async () => {
    await setzen(db, KK, S([todo("s1")]));
    await q("update public.app_state set value = $2 where key = $1", [KK, JSON.stringify(S([{ ...todo("s1"), uebergabeAm: "2036-01-01T00:00:00.000Z" }]))]);
    expect((await lesen(db, KK)).value.todos[0].uebergabeAm).toBe("2036-01-01T00:00:00.000Z");
  });
  it("droits identiques ; md5 du fichier ; l'inverse rend le corps de production", async () => {
    expect(await attr()).toEqual(attrRot);
    const m = await md5();
    expect(m).not.toBe(PROD_MD5);
    expect(fs.readFileSync("supabase/migrations/" + MIG, "utf8")).toContain(m);
    await db.exec(__anwenden(() => fs.readFileSync("supabase/rollback/20261130198300_g4_uebergabe_am_garde_inverse.sql", "utf8")));
    expect(await md5()).toBe(PROD_MD5);
    expect(await attr()).toEqual(attrRot);
  });
});
