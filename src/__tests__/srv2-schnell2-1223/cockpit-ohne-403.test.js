// ============================================================
//  SRV2-SCHNELL (23.12.2026) — 20261223631000 : netz_cockpit_teil() ne rend plus 403 à un profil sans fonction.
//  Monde de toutes les migrations, droits de PRODUCTION, 15 profils du bureau et les autres comptes (inventés).
//   ① clé AUS : chaque compte reçoit EXACTEMENT ce qu'il recevait (code, message, réponse) ;
//   ② clé AN : refusé hier → {"darf": false} et rien d'autre ; servi hier → la même réponse, à l'octet ;
//   ③ clés du réseau éteintes : le 55000 remonte tel quel ; anon : toujours 42501 (aucun EXECUTE) ;
//   ④ rejouable ; droits d'exécution identiques ; l'inverse rend le corps d'avant (md5) ;
//   ⑤ l'app : { darf: false } est le même refus que 403 (rien à l'écran) ;
//   ⑥ tagesbericht_vertretungsplan : la règle de l'app (REGEL.LEITUNG) dit, pour chaque profil, ce que dit le serveur.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN, DROLES } from "../m2-s-droits/_welt.js";
import { cockpitAlleRepository, _bancCockpitAlleClientSetzen } from "../../modules/tagesbericht/cockpitAlle.js";
import { REGEL, vorabRpc, _refusVorabSetzen } from "../../lib/refusVorab1218.js";
import { liveRollen, rechteGeladen, setRechteZeilen } from "../../lib/rechteSpeicher.js";

const MIG = "20261223631000_netz_cockpit_teil_ohne_403_1223.sql";
// ROLLEN16 (h97b) a corrigé le même défaut, plus tôt dans l'ordre et sans clé : hors du monde d'avant, et rejouée à part (⑦).
const FRUEHER = "20261223145000_cockpit_teil_ohne_funktion_leer_1223.sql";
const lies = (d, f) => fs.readFileSync(path.join(process.cwd(), "supabase", d, f), "utf8");
const ALLE = [...DROLES, "ma", "inaktiv", "ohne", "anon"];
let db;
const q = async (s, p) => (await db.query(s, p)).rows;
const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value`, [JSON.stringify(o)]);
async function ruf(k, sql) {
  await db.exec("begin");
  try {
    await q("select set_config('request.jwt.claims', $1, true)", [JSON.stringify(k === "anon" ? { role: "anon" } : { sub: KONTEN[k].sub, role: "authenticated" })]);
    await db.exec(`set local role ${k === "anon" ? "anon" : "authenticated"}`);
    return (await q(sql))[0].r;
  } catch (e) { return `${e.code} ${e.message}`; } finally { await db.exec("rollback"); }
}
const teil = (k) => ruf(k, "select public.netz_cockpit_teil()::text r");
const alleTeile = async () => { const o = {}; for (const k of ALLE) o[k] = await teil(k); return o; };
const corps = async () => (await q("select md5(prosrc) h, proacl::text a, proconfig::text c, prosecdef s, provolatile v from pg_proc where oid = 'public.netz_cockpit_teil()'::regprocedure"))[0];
let vorher; let corpsVorher; let aus;

beforeAll(async () => {
  db = await weltAufbauen({ ohne: [MIG, FRUEHER] });
  await q("insert into public.tagesbericht_funktionen (id, name, position) values ('disposition_el', 'Disposition', 1), ('fuhrpark_pruefen', 'Fuhrpark', 2)");
  await q("insert into public.tagesbericht_funktion_abteilungen (funktion_id, rolle) values ('disposition_el', 'einsatzleiter'), ('fuhrpark_pruefen', 'fuhrpark')");
  await schalter({ "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:netz": "an", "netz:leitstand_1201": "an", "netz:cockpit_alle_1204": "an" });
  vorher = await alleTeile(); corpsVorher = await corps();
  await db.exec(lies("migrations", MIG));
  aus = await alleTeile();
}, 1_800_000);
afterAll(async () => { await db?.close(); });

describe("20261223631000 · le cockpit en lecture sans 403", () => {
  it("le défaut existe : QM et LN-Manager sont refusés 42501, d'autres sont servis", () => {
    for (const k of ["qm", "lnb"]) expect(vorher[k], k).toMatch(/^42501 /);
    for (const k of ["chefin", "einsatzleiter", "fuhrpark"]) expect(vorher[k], k).toMatch(/^\{/);
  });
  it("① clé AUS : tout pareil", () => { expect(aus).toEqual(vorher); });
  it("② clé AN : refusé → {darf:false}, servi → la même réponse", async () => {
    await schalter({ "fix:403_cockpit_1223": "an" });
    const an = await alleTeile();
    for (const k of ALLE) {
      if (k !== "anon" && vorher[k].startsWith("42501")) expect(an[k], k).toBe('{"darf": false}');
      else expect(an[k], k).toBe(vorher[k]);
    }
    for (const w of ["AN", "aus", "true"]) { await schalter({ "fix:403_cockpit_1223": w }); expect(await teil("qm"), w).toBe(vorher.qm); }
  });
  it("③ clés du réseau éteintes : 55000 tel quel", async () => {
    await schalter({ "fix:403_cockpit_1223": "an", "netz:leitstand_1201": "aus" });
    for (const k of ["qm", "einsatzleiter"]) expect(await teil(k), k).toMatch(/^55000 /);
    await schalter({ "netz:leitstand_1201": "an", "netz:cockpit_alle_1204": "aus" });
    expect(await teil("qm")).toMatch(/^55000 /);
    await schalter({ "netz:cockpit_alle_1204": "an" });
  });
  it("④ rejouable, mêmes droits, l'inverse rend le corps d'avant", async () => {
    const neu = await corps(); expect({ ...neu, h: 0 }).toEqual({ ...corpsVorher, h: 0 }); expect(neu.h).not.toBe(corpsVorher.h);
    await db.exec(lies("migrations", MIG)); expect(await corps()).toEqual(neu);
    const inv = lies("rollback", MIG.replace(".sql", "_inverse.sql"));
    await db.exec(inv); expect(await corps()).toEqual(corpsVorher);
    await db.exec(inv); expect(await corps()).toEqual(corpsVorher);
    expect(await alleTeile()).toEqual(vorher);
  });
  it("⑤ l'app lit { darf: false } comme le refus d'hier", async () => {
    const mit = async (antwort) => { _bancCockpitAlleClientSetzen({ rpc: async () => antwort }); try { return await cockpitAlleRepository.teil(); } finally { _bancCockpitAlleClientSetzen(null); } };
    expect((await mit({ data: { darf: false }, error: null })).code).toBe("42501");
    expect((await mit({ data: null, error: { code: "42501", message: "x" } })).code).toBe("42501");
    const gut = { laeufe: [], profil: "x" }; expect(await mit({ data: gut, error: null })).toBe(gut);
  });
  it("⑥ Vertretungsplan : pour chaque profil, l'app sait le refus du serveur avant d'appeler", async () => {
    await schalter({ "tagesbericht:vertretung": "an" });
    const rufe = { ja: [], nein: [] };
    setRechteZeilen(await q("select rolle::text rolle, permission::text permission from public.role_permissions"));
    try {
      for (const k of DROLES) {
        const sql = "select public.tagesbericht_vertretungsplan(current_date, current_date)::text r", server = await ruf(k, sql);
        _refusVorabSetzen({ an: () => true, geladen: rechteGeladen, rollen: liveRollen, akteur: () => ({ drole: k, droles: [], email: `${k}@probe.test` }), karte: () => ({}) });
        let gefragt = false;
        const antwort = await vorabRpc("tagesbericht_vertretungsplan", REGEL.LEITUNG, async () => { gefragt = true; return { data: 1, error: null }; }, { warten: true });
        expect(gefragt, `${k} ${String(server).slice(0, 80)}`).toBe(!String(server).startsWith("42501"));
        if (!gefragt) expect(antwort.error.code).toBe("42501");
        rufe[gefragt ? "ja" : "nein"].push(k);
      }
      expect(rufe.ja).toEqual(["master", "chefin"]); expect(rufe.nein).toContain("einsatzleiter");
    } finally { _refusVorabSetzen(null); setRechteZeilen([]); }
  });
  it("⑦ avec la correction de ROLLEN16 déjà posée : 631000 laisse le corps tel quel, la réponse est { fehler, code 42501 }, clé ou pas", async () => {
    await db.exec(lies("migrations", FRUEHER)); const vor = await corps(); expect(vor.h).not.toBe(corpsVorher.h);
    await db.exec(lies("migrations", MIG)); expect(await corps()).toEqual(vor);
    for (const w of ["aus", "an"]) {
      await schalter({ "fix:403_cockpit_1223": w });
      for (const k of ["qm", "lnb"]) expect(JSON.parse(await teil(k)), k).toMatchObject({ code: "42501" });
      for (const k of ["chefin", "einsatzleiter", "fuhrpark"]) expect(await teil(k), k).toBe(vorher[k]);
    }
  });
});
