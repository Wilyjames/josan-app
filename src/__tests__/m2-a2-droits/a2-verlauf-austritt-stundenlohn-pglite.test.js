// ============================================================
//  Lot M1 05:22Z (M2.a2-droits) — le taux horaire d'un Mitarbeiter RETIRÉ dans le Verlauf.
//  `mitarbeiter_entfernt` (StammdatenSchirm.jsx) recopie `details.stundenlohn`. Le client le tait
//  sous verlauf:lohnsatz_maske (FAUTE-lohn-03) ; le SERVEUR le rendait en clair à TL et QM, par
//  verlauf_seite et par la lecture directe. Interrupteur À LUI (M1 …2x7a) : verlauf:austritt_satz_maske. Avant :
//  verlauf_seite et par la lecture directe d'event_log.
//  ① AUS (interrupteur absent ou ≠ « an ») : octet pour octet comme avant, pour tous les profils ;
//  ② EIN : TL et QM lisent la ligne sans le taux (« — ») ; elle sort de la lecture directe ;
//     Lohn et Administrator lisent tout ; une ligne sans taux ne bouge pas ;
//  ③ forme : rejouable, anon → 42501 sur la fonction neuve, masque interne, role_permissions intact.
//  Rouge sur ee18deeb2c : la migration n'y est pas (② : le TL lit 17,50 en clair, voir le témoin).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { r32Base } from "../w4/_r32.js";
import { ROLLE_ZU_DROLE } from "../../lib/rechteSpeicher.js";

const DIR = path.resolve(process.cwd(), "supabase/migrations");
const MIG = fs.readdirSync(DIR).filter((f) => /_a2_verlauf_austritt_stundenlohn\.sql$/.test(f));
const ROLLEN = ["teamleiter", "qualitaetsmanagement", "lohn", "administrator"];
const uid = (i) => `00000000-0000-4000-8000-0000000a2e${String(i).padStart(2, "0")}`;
const SUB = Object.fromEntries(ROLLEN.map((r, i) => [r, uid(i)]));

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(rolle, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)",
    [JSON.stringify({ sub: SUB[rolle], user_role: rolle, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
const schalter = async (wert) => {
  await q(`insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing`);
  await q(wert == null
    ? `update public.app_config set value = value - 'verlauf:austritt_satz_maske' where key = 'read_from'`
    : `update public.app_config set value = value || jsonb_build_object('verlauf:austritt_satz_maske', $1::text) where key = 'read_from'`,
  wert == null ? [] : [wert]);
};
const DETAILS = { id: "ma-a2", name: "Test Austritt", austritt: "2026-11-13", unbestaetigt: 2, stundenlohn: 17.5 };
const ZEILEN = [
  ["a2e-satz", "mitarbeiter_entfernt", "Test Austritt", { details: DETAILS }],
  ["a2e-ohne", "mitarbeiter_entfernt", "Test Ohne", { details: { ...DETAILS, id: "ma-a3", stundenlohn: null } }],
  ["a2e-plan", "schicht_bestaetigt", "offen", { details: { maId: "ma-a2", stundenlohn: 12 } }],
];
const lies = (r) => als(r, async () => ({
  seite: await q(`select ref, aktion, vorher, nachher, details from public.verlauf_seite(p_domaene => 'stammdaten', p_limit => 500) where ref like 'a2e-%' order by ref`),
  direkt: await q(`select ref_text as ref, vorher, payload from public.event_log where quelle_key = 'verlauf' and ref_text like 'a2e-%' order by ref_text`),
}));
const nachRef = (z) => Object.fromEntries(z.map((x) => [x.ref, x]));

let VOR, TEMOIN, rpVor, FORM_VOR;
const FUNKS = ["public.verlauf_details_maske(text, jsonb, boolean)", "public.verlauf_direkt_verdeckt(text, jsonb)"];   // 432360 : l'interrupteur verlauf:austritt_satz_maske (M1 …2x7a)
const form = () => q(`select p.oid::regprocedure::text f, p.prosecdef, p.provolatile, p.proconfig::text c, pg_get_function_result(p.oid) r,
                              coalesce(p.proacl::text, '') acl from pg_proc p where p.oid = any($1::regprocedure[]) order by 1`, [FUNKS]);
beforeAll(async () => {
  expect(MIG.length, "la migration du lot est dans la chaîne").toBe(1);
  db = await r32Base({ ohne: [...MIG, "20261223520400_verlauf_lohnsaetze_1223.sql"] });   // 520400 (A3 23.12) baut auf MIG auf ;   // la chaîne d'aujourd'hui (prod 36) : l'instantané VOR
  for (const [i, r] of ROLLEN.entries()) {
    await q("insert into auth.users (id, email) values ($1, $2) on conflict do nothing", [uid(i), `${r}.a2e@test`]);
    await q("insert into public.profiles (id, email, role, drole) values ($1, $2, 'disposition', $3) on conflict (id) do nothing",
      [uid(i), `${r}.a2e@test`, ROLLE_ZU_DROLE[r]]);
  }
  for (const [ref, aktion, vorher, payload] of ZEILEN) {
    await q(`insert into public.event_log (am, typ, domaene, aktion, akteur, akteur_name, rolle, ref_text, vorher, nachher, payload, demo, quelle_key)
             values (now(), 'stammdaten.a2e', 'stammdaten', $1, $2, 'Test', 'verwaltung', $3, $4, null, $5::jsonb, false, 'verlauf')`,
    [aktion, SUB.administrator, ref, vorher, JSON.stringify(payload)]);
  }
  rpVor = (await q("select count(*)::int n, md5(string_agg(rolle::text || permission, ',' order by rolle::text, permission)) h from public.role_permissions"))[0];
  await schalter(null);
  VOR = {};
  for (const r of ROLLEN) VOR[r] = await lies(r);
  await schalter("an");
  TEMOIN = await lies("teamleiter");   // la faute : interrupteur posé, sans la migration
  await schalter(null);
  FORM_VOR = await form();
  for (const f of MIG) await db.exec(fs.readFileSync(path.join(DIR, f), "utf8"));
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("① AUS : octet pour octet comme avant", () => {
  it("interrupteur absent, puis toute autre valeur que « an » : RPC et lecture directe inchangées", async () => {
    await schalter(null);
    for (const r of ROLLEN) expect(await lies(r), r).toEqual(VOR[r]);
    await schalter("ein");
    for (const r of ROLLEN) expect(await lies(r), r).toEqual(VOR[r]);
    await schalter(null);
  }, 120000);
  it("le témoin (la faute, avant la migration) : interrupteur posé, le TL lit 17,5 par la RPC et en direct", () => {
    expect(nachRef(TEMOIN.seite)["a2e-satz"].details.stundenlohn).toBe(17.5);
    expect(nachRef(TEMOIN.direkt)["a2e-satz"].payload.details.stundenlohn).toBe(17.5);
  });
});

describe("② EIN", () => {
  it("TL et QM : la ligne reste, le taux devient « — » ; la lecture directe ne la rend plus", async () => {
    await schalter("an");
    for (const r of ["teamleiter", "qualitaetsmanagement"]) {
      const t = await lies(r);
      const z = nachRef(t.seite), vor = nachRef(VOR[r].seite);
      expect(z["a2e-satz"].details, r).toEqual({ ...DETAILS, stundenlohn: "—" });
      expect(z["a2e-satz"].vorher, r).toBe(vor["a2e-satz"].vorher);
      expect(z["a2e-ohne"], r).toEqual(vor["a2e-ohne"]);   // sans taux : rien ne bouge
      expect(z["a2e-plan"], r).toEqual(vor["a2e-plan"]);   // une autre action : rien ne bouge
      const d = nachRef(t.direkt);
      expect(d["a2e-satz"], r).toBeUndefined();
      expect(d["a2e-ohne"], r).toBeTruthy();
      expect(d["a2e-plan"], r).toBeTruthy();
    }
    await schalter(null);
  }, 120000);
  it("Lohn et Administrator : tout comme avant, interrupteur posé", async () => {
    await schalter("an");
    for (const r of ["lohn", "administrator"]) expect(await lies(r), r).toEqual(VOR[r]);
    await schalter(null);
  }, 120000);
});

describe("②bis l'autre interrupteur n'y touche pas", () => {
  const lohnsatz = (an) => q(an ? `update public.app_config set value = value || '{"verlauf:lohnsatz_maske":"an"}'::jsonb where key = 'read_from'`
    : `update public.app_config set value = value - 'verlauf:lohnsatz_maske' where key = 'read_from'`);
  it("verlauf:lohnsatz_maske « an » (allumé en prod) et la clé neuve absente : ces lignes comme avant", async () => {
    await schalter(null); await lohnsatz(true);
    for (const r of ROLLEN) expect(await lies(r), r).toEqual(VOR[r]);
    await lohnsatz(false);
  }, 120000);
  it("les deux « an » : le taux est tu, le reste du n° 26 reste celui de lohnsatz", async () => {
    await schalter("an"); await lohnsatz(true);
    const z = nachRef((await lies("teamleiter")).seite);
    expect(z["a2e-satz"].details.stundenlohn).toBe("—");
    await lohnsatz(false); await schalter(null);
  }, 120000);
});

describe("③ forme", () => {
  it("rejouable, même résultat", async () => {
    await schalter("an");
    const vor = await lies("teamleiter");
    for (const f of MIG) await db.exec(fs.readFileSync(path.join(DIR, f), "utf8"));
    expect(await lies("teamleiter")).toEqual(vor);
    await schalter(null);
  }, 300000);
  it("anon → 42501 sur la fonction neuve ; le masque reste interne ; role_permissions intact", async () => {
    await db.exec("set role anon");
    let code = null;
    try { await db.query("select public.verlauf_austritt_satz_zeile('mitarbeiter_entfernt', '{}'::jsonb)"); } catch (e) { code = e.code; }
    let code2 = null;
    try { await db.query("select public.verlauf_austritt_satz_maske_an()"); } catch (e) { code2 = e.code; }
    expect(code2).toBe("42501");
    await db.exec("reset role");
    expect(code).toBe("42501");
    expect((await q(`select has_function_privilege('authenticated', 'public.verlauf_details_maske(text, jsonb, boolean)', 'execute') x`))[0].x).toBe(false);
    const rp = (await q("select count(*)::int n, md5(string_agg(rolle::text || permission, ',' order by rolle::text, permission)) h from public.role_permissions"))[0];
    expect(rp).toEqual(rpVor);
  }, 120000);
  it("les deux fonctions redéfinies : signature, SECURITY, volatilité, search_path, retour et ACL identiques (avant = après)", async () => {
    expect(FORM_VOR.length).toBe(2);
    expect(await form()).toEqual(FORM_VOR);
  }, 120000);
});
