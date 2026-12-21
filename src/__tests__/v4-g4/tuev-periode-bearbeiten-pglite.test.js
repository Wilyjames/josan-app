// ============================================================
//  M3 vague 4 · G4 point 5 (30.11.2026) · C36 — la modification d'une période EXISTANTE est jugée au TÜV par le serveur
//  comme au navigateur (20261130198400, fuhrpark_protokoll_pflicht) sous read_from["fuhrpark:tuev_periode_server_1130"].
//  Le navigateur est la VRAIE porte : fuhrpark/repository.js zuordnungPeriodeBearbeiten, sur un magasin en mémoire —
//  son verdict (refus TÜV ou non) et la valeur qu'il écrit. Le serveur doit rendre le même verdict, jamais plus strict.
//  PGlite, toutes les migrations ; un seul monde : SANS 198400 (le rouge), puis AVEC. G4_OHNE=1 : pas de pose.
//  DONNÉES INVENTÉES.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import fs from "node:fs";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { basisAufbauen, als } from "../droits-fuites/_basis.js";
import { spielen } from "../bugs947/l15/_pglite-dekor.js";

const MAGASIN = new Map();
vi.mock("../../lib/storage.js", async (orig) => ({ ...(await orig()),
  sGet: async (k, d) => (MAGASIN.has(k) ? structuredClone(MAGASIN.get(k)) : d),
  sSet: async (k, v) => { MAGASIN.set(k, structuredClone(v)); return true; } }));
const { fuhrparkRepository } = await import("../../modules/fuhrpark/repository.js");

const M = "20261130198400_g4_tuev_periode_bearbeiten.sql";
const START_MD5 = "0a2f0c127f31c7ad2968454a1069ee5c";   // 198100
const K = "state:fuhrpark", KV = "state:verwaltung";
const SCH = "fuhrpark:tuev_periode_server_1130", TUEV = "fuhrpark:tuev_sperre_server_1130";
const FZ = [
  { id: "FV", kennzeichen: "X-V 1", tuevBis: "2099-12-31", mitarbeiterId: null },
  { id: "FX", kennzeichen: "X-X 1", tuevBis: "2020-06-01", mitarbeiterId: null },
  { id: "FB", kennzeichen: "X-B 1", tuevBis: "2020-06-01", mitarbeiterId: "ma-b" },   // déjà tenu par ma-b
  { id: "FH", kennzeichen: "X-H 1", tuevBis: "2030-06-01", mitarbeiterId: null },
  { id: "FI", kennzeichen: "X-I 1", tuevBis: "bald", mitarbeiterId: null },
];
const FS = { "ma-b": { nummer: "B1", klassen: ["B"], gueltigBis: "2099-12-31", ausgestelltAm: "2010-01-01" } };
const welt = (zuordnungen, fahrzeuge = FZ) => ({ fahrzeuge, protokolle: [], fuehrerscheine: FS, zuordnungen });
const Z = (fahrzeugId, von, bis) => ({ id: "z-" + fahrzeugId, fahrzeugId, mitarbeiterId: "ma-b", mitarbeiterName: "Be Te", von, bis });
// [période d'avant, geste du navigateur (von / bis)]
const FAELLE = {
  "rouverte, TÜV échu, véhicule déjà tenu par le même homme": [Z("FB", "2020-01-01T08:00:00.000Z", "2020-03-01T16:00:00.000Z"), { bis: "" }],
  "rouverte, TÜV échu, véhicule libre (déjà jugé par 196200 : changement de main)": [Z("FX", "2020-01-01T08:00:00.000Z", "2020-03-01T16:00:00.000Z"), { bis: "" }],
  "rouverte, TÜV valable": [Z("FV", "2026-01-01T08:00:00.000Z", "2026-03-01T16:00:00.000Z"), { bis: "" }],
  "von avancé avant l'échéance (TÜV valable alors)": [Z("FX", "2020-03-01T08:00:00.000Z", "2020-05-01T16:00:00.000Z"), { von: "2020-02-01T08:00:00.000Z" }],
  "von avancé après l'échéance (TÜV échu au nouveau von)": [Z("FX", "2020-09-01T08:00:00.000Z", "2020-09-10T16:00:00.000Z"), { von: "2020-08-01T08:00:00.000Z" }],
  "bis reculé au-delà de l'échéance": [Z("FH", "2030-05-01T08:00:00.000Z", "2030-05-20T16:00:00.000Z"), { bis: "2030-07-01T16:00:00.000Z" }],
  "bis reculé avant l'échéance": [Z("FH", "2030-05-01T08:00:00.000Z", "2030-05-20T16:00:00.000Z"), { bis: "2030-05-25T16:00:00.000Z" }],
  "bis avancé (raccourcir), TÜV échu": [Z("FX", "2020-09-01T08:00:00.000Z", "2020-09-20T16:00:00.000Z"), { bis: "2020-09-10T16:00:00.000Z" }],
  "von reculé (raccourcir), TÜV échu": [Z("FX", "2020-09-01T08:00:00.000Z", "2020-09-20T16:00:00.000Z"), { von: "2020-09-05T08:00:00.000Z" }],
  "période ouverte close (rendre la voiture), TÜV échu": [Z("FB", "2020-01-01T08:00:00.000Z", null), { bis: "2026-11-01T16:00:00.000Z" }],
  "bis reculé, TÜV illisible": [Z("FI", "2030-05-01T08:00:00.000Z", "2030-05-20T16:00:00.000Z"), { bis: "2030-07-01T16:00:00.000Z" }],
};
const TUEV_RE = /^TÜV abgelaufen — Fahrzeug darf nicht genutzt\/zugeordnet werden/;
/** la vraie porte du navigateur : son verdict, et la valeur qu'il écrirait (calculée, pour un refus, sur un TÜV valable) */
async function navigateur(z, geste) {
  const lauf = async (fahrzeuge) => {
    MAGASIN.clear(); MAGASIN.set(K, welt([z], fahrzeuge)); MAGASIN.set(KV, { maDokumente: [] });
    try { await fuhrparkRepository.zuordnungPeriodeBearbeiten({ id: z.id, ...geste }); return { verdict: "ok", nach: MAGASIN.get(K) }; }
    catch (e) { if (MAGASIN.get(K).zuordnungen[0] !== z && JSON.stringify(MAGASIN.get(K).zuordnungen[0]) !== JSON.stringify(z)) return { verdict: "ok", nach: MAGASIN.get(K) };   // les suites après l'écriture (Verlauf) : hors réseau au banc
      return { verdict: TUEV_RE.test(String(e.message)) ? "tuev" : "autre: " + e.message, nach: null }; }
  };
  const r = await lauf(FZ);
  if (r.verdict === "ok") return r;
  const g = await lauf(FZ.map((f) => (f.id === z.fahrzeugId ? { ...f, tuevBis: "2099-12-31" } : f)));
  return { verdict: r.verdict, nach: { ...g.nach, fahrzeuge: g.nach.fahrzeuge.map((f) => (f.id === z.fahrzeugId ? { ...f, tuevBis: FZ.find((x) => x.id === f.id).tuevBis } : f)) } };
}
let db, NAV, rot, aus, md5Rot, attrRot;
const schalter = (k, an) => db.exec(an
  ? `insert into public.app_config (key, value) values ('read_from', '{"${k}": "an"}'::jsonb) on conflict (key) do update set value = public.app_config.value || '{"${k}": "an"}'::jsonb`
  : `update public.app_config set value = value - '${k}' where key = 'read_from'`);
async function schreibe(vorher, nachher) {
  await db.exec("begin");
  try {
    await db.query("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = 1", [K, JSON.stringify(vorher)]);
    await db.query("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = 1", [KV, JSON.stringify({ maDokumente: [] })]);
    return await als(db, "fuhrpark", async () => {
      await db.exec("savepoint s");
      try {
        const r = await db.query("update public.app_state set value = $1, version = 2 where key = $2 and version = 1", [JSON.stringify(nachher), K]);
        return r.affectedRows === 0 ? "0 Zeilen" : "ok";
      } catch (e) { await db.exec("rollback to savepoint s"); return e.code === "42501" && TUEV_RE.test(e.message) ? "tuev" : e.code + " " + e.message; }
    });
  } finally { await db.exec("rollback"); }
}
async function matrix() { const o = {}; for (const [k, [z]] of Object.entries(FAELLE)) o[k] = await schreibe(welt([z]), NAV[k].nach); return o; }
const md5 = async () => (await db.query("select md5(prosrc) m from pg_proc where proname = 'fuhrpark_protokoll_pflicht'")).rows[0].m;
const attr = async () => (await db.query("select prosecdef, proconfig::text cfg, proacl::text acl from pg_proc where proname = 'fuhrpark_protokoll_pflicht'")).rows[0];

beforeAll(async () => {
  NAV = {};
  for (const [k, [z, g]] of Object.entries(FAELLE)) NAV[k] = await navigateur(z, g);
  db = await basisAufbauen({ ohne: [M] });
  md5Rot = await md5(); attrRot = await attr();
  await schalter(TUEV, true); await schalter(SCH, true);
  rot = await matrix();
  if (process.env.G4_OHNE !== "1") { await spielen(db, M); await spielen(db, M); }   // rejouable
  await schalter(SCH, false);
  aus = await matrix();
  await schalter(SCH, true);
}, 600000);
afterAll(async () => { await db?.close(); });

describe("G4 · 5 — la modification d'une période existante est jugée au TÜV comme au navigateur (C36)", () => {
  it("la vraie porte du navigateur : refus TÜV sur la réouverture, le von avancé et le bis reculé ; le reste passe", () => {
    expect(Object.fromEntries(Object.entries(NAV).map(([k, v]) => [k, v.verdict]))).toEqual({
      "rouverte, TÜV échu, véhicule déjà tenu par le même homme": "tuev",
      "rouverte, TÜV échu, véhicule libre (déjà jugé par 196200 : changement de main)": "tuev",
      "rouverte, TÜV valable": "ok",
      "von avancé avant l'échéance (TÜV valable alors)": "ok",
      "von avancé après l'échéance (TÜV échu au nouveau von)": "tuev",
      "bis reculé au-delà de l'échéance": "tuev",
      "bis reculé avant l'échéance": "ok",
      "bis avancé (raccourcir), TÜV échu": "ok",
      "von reculé (raccourcir), TÜV échu": "ok",
      "période ouverte close (rendre la voiture), TÜV échu": "ok",
      "bis reculé, TÜV illisible": "ok",
    });
  });
  it("le monde SANS part du corps de 198100 (md5 0a2f0c12…) ; il laisse passer ce que le navigateur refuse (rouge mesuré)", () => {
    expect(md5Rot).toBe(START_MD5);
    expect(rot["von avancé après l'échéance (TÜV échu au nouveau von)"]).toBe("ok");
    expect(rot["bis reculé au-delà de l'échéance"]).toBe("ok");
    expect(rot["rouverte, TÜV échu, véhicule déjà tenu par le même homme"]).toBe("ok");
  });
  it("AVEC, les deux clés AN : le serveur rend le verdict du navigateur, cas par cas (jamais plus strict)", async () => {
    expect(await matrix()).toEqual(Object.fromEntries(Object.entries(NAV).map(([k, v]) => [k, v.verdict])));
  });
  it("AVEC, clé neuve AUS : exactement le verdict d'avant (196200 + 198100)", () => {
    expect(aus).toEqual(rot);
  });
  it("droits identiques ; md5 du fichier ; l'inverse rend le corps de 198100 et retire _fz_zeitpunkt", async () => {
    expect(await attr()).toEqual(attrRot);
    const m = await md5();
    expect(m).not.toBe(START_MD5);
    expect(fs.readFileSync("supabase/migrations/" + M, "utf8")).toContain(m);
    expect((await db.query("select proacl::text a from pg_proc where proname = '_fz_zeitpunkt'")).rows[0].a).not.toMatch(/authenticated|anon/);
    await db.exec(__anwenden(() => fs.readFileSync("supabase/rollback/20261130198400_g4_tuev_periode_bearbeiten_inverse.sql", "utf8")));
    expect(await md5()).toBe(START_MD5);
    expect(await attr()).toEqual(attrRot);
    expect((await db.query("select count(*)::int n from pg_proc where proname = '_fz_zeitpunkt'")).rows[0].n).toBe(0);
  });
});
