// ============================================================
//  M2.s-droits · S-DROITS-01 (11.11.2026) — compte DÉSACTIVÉ / SANS PROFIL : plus rien au serveur.
//  Migrations 20261111424000 (policy restrictive konto_gueltig_sperre) et 20261111424100
//  (pre-request PostgREST konto_vor_anfrage), porte e42_40 de app_state_c15_schalter, AUS.
//  Trois mondes, chacun mesuré case par case (tables × lire/insérer/modifier/supprimer, clés KV,
//  bucket kv-dateien) :
//    AVANT  (sans les deux fichiers)  : le compte désactivé et le compte sans profil lisent des
//           tables, des clés KV et des pièces ; le compte sans profil écrit → ROUGE de la fuite.
//    AUS    (fichiers posés, porte AUS) : la matrice est IDENTIQUE à AVANT, case par case.
//    EIN    (porte EIN) : ces deux comptes n'ont plus rien (tables, KV, storage, et la porte des
//           RPC refuse 42501) ; les 15 profils actifs et le Mitarbeiter : IDENTIQUES à AVANT.
//  Coût : la matrice des tables est mesurée pour les comptes fermés et un ÉCHANTILLON de comptes
//  actifs (Admin, Einsatzleitung, Lohn, MA) ; pour TOUS les comptes actifs, konto_gueltig() = vrai
//  porte EIN (la policy restrictive est un ET avec vrai : rien ne change) et le KV est mesuré entier.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN, SPALTEN } from "./_welt.js";
import { katalog, saeen, matriceTabellen, kvSchluessel, matriceKv, matriceStorage } from "./_matrice.js";

const NEU = ["20261111424000_m2_droits_konto_gueltig.sql", "20261111424010_m2_droits_konto_sperre_erst_bei_ein.sql", "20261111424100_m2_droits_konto_vor_anfrage.sql"];
// 24.12.2026 : posée le 22.12., elle appelle konto_gueltig() ; le monde AVANT ne peut pas la porter, le monde comparé non plus.
const DANACH = ["20261222150000_rechte_je_baustelle_1222.sql"];
const GESPERRT = ["inaktiv", "ohne"];
const AKTIV = SPALTEN.filter((s) => !GESPERRT.includes(s) && s !== "anon");
const PROBE = ["master", "einsatzleiter", "lohn", "ma", "anon"];
const TSPALTEN = [...GESPERRT, ...PROBE];
const M = {};

async function messen(db) {
  await db.exec("set max_stack_depth = '400MB'");
  const kat = await katalog(db);
  await saeen(db, kat);
  const keys = await kvSchluessel(db);
  return { t: await matriceTabellen(db, kat, TSPALTEN), kv: await matriceKv(db, keys), st: await matriceStorage(db) };
}
const offen = (zelle) => zelle.split("/").some((c) => /(^|→)(T|P|E)/.test(c));

beforeAll(async () => {
  const vor = await weltAufbauen({ ohne: [...NEU, ...DANACH] });
  M.vor = await messen(vor);
  M.vorKatalog = (await vor.query("select schemaname, tablename, policyname, permissive, cmd, qual, with_check from pg_policies order by 1, 2, 3")).rows;
  await vor.close();
  const db = await weltAufbauen({ ohne: DANACH });
  M.aus = await messen(db);
  // 424010 (train 32) : à AUS, AUCUNE policy konto_gueltig_sperre ; le catalogue des policies = AVANT.
  M.policiesAus = (await db.query("select count(*)::int n from pg_policies where policyname = 'konto_gueltig_sperre'")).rows[0].n;
  M.katalogAus = (await db.query("select schemaname, tablename, policyname, permissive, cmd, qual, with_check from pg_policies order by 1, 2, 3")).rows;
  M.katalogVor = M.vorKatalog;
  // passage à EIN, comme la fiche : la policy d'abord, puis la porte
  M.gesetzt = (await db.query("select public.konto_gueltig_sperre_setzen(true) n")).rows[0].n;
  M.policies = (await db.query("select count(*)::int n from pg_policies where policyname = 'konto_gueltig_sperre'")).rows[0].n;
  M.ohnePolicy = (await db.query(`select c.relname t from pg_class c where c.relnamespace = 'public'::regnamespace and c.relkind in ('r','p')
      and c.relname <> 'profiles' and (has_table_privilege('authenticated', c.oid, 'select, insert, update, delete') or has_any_column_privilege('authenticated', c.oid, 'select, insert, update'))
      and not exists (select 1 from pg_policies p where p.schemaname = 'public' and p.tablename = c.relname and p.policyname = 'konto_gueltig_sperre')`)).rows.map((r) => r.t);
  await db.exec("update public.app_state_c15_schalter set scharf = true where tuer = 'e42_40'");
  M.ein = await messen(db);
  // KV par la TABLE (la mesure KV juge les fonctions lesbar/schreibbar, que la policy restrictive ne
  // change pas) : toutes les clés posées, puis lire / modifier / créer par app_state.
  const keys = Object.keys(M.ein.kv);
  M.kvTabelle = {};
  for (const sp of GESPERRT) {
    await db.exec("begin");
    for (const k of keys) await db.query("insert into public.app_state (key, value, version, updated_at) values ($1, '{}', 1, now()) on conflict (key) do nothing", [k]);
    await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: KONTEN[sp].sub, role: "authenticated" })]);
    await db.exec("set local role authenticated");
    const lesen = (await db.query("select count(*)::int n from public.app_state")).rows[0].n;
    const aendern = (await db.query("update public.app_state set version = version")).affectedRows;
    await db.exec("savepoint s");
    const anlegen = await db.query("insert into public.app_state (key, value, version, updated_at) values ('state:m2_neu', '{}', 1, now())").then(() => "ok", (e) => e.code);
    await db.exec("rollback");
    M.kvTabelle[sp] = { lesen, aendern, anlegen };
  }
  M.gueltig = {};
  for (const sp of [...GESPERRT, ...AKTIV]) {
    await db.exec("begin");
    await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: KONTEN[sp].sub, role: "authenticated" })]);
    await db.exec("set local role authenticated");
    M.gueltig[sp] = (await db.query("select public.konto_gueltig() g")).rows[0].g;
    await db.exec("rollback");
  }
  M.vorAnfrage = {};
  for (const sp of [...GESPERRT, ...AKTIV]) {
    await db.exec("begin");
    await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: KONTEN[sp].sub, role: "authenticated" })]);
    await db.query("select set_config('request.path', '/rpc/plan_woche_lesen', true)");
    await db.exec("set local role authenticated");
    M.vorAnfrage[sp] = await db.query("select public.konto_vor_anfrage()").then(() => "ok", (e) => e.code);
    await db.exec("rollback");
  }
  await db.exec("begin");
  await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: KONTEN.inaktiv.sub, role: "authenticated" })]);
  await db.query("select set_config('request.path', '/profiles', true)");
  await db.query("select set_config('request.method', 'GET', true)");
  await db.exec("set local role authenticated");
  M.eigenesProfil = await db.query("select public.konto_vor_anfrage()").then(() => "ok", (e) => e.code);
  M.eigenesProfilZeilen = (await db.query("select count(*)::int n from public.profiles")).rows[0].n;
  await db.exec("rollback");
  await db.close();
}, 1200000);

describe("S-DROITS-01 · AVANT : la fuite (rouge)", () => {
  it("le compte désactivé et le compte sans profil lisent / écrivent au serveur", () => {
    for (const sp of GESPERRT) {
      expect(Object.keys(M.vor.t).filter((t) => offen(M.vor.t[t][sp])).length, `${sp} tables`).toBeGreaterThan(0);
      expect(Object.keys(M.vor.kv).filter((k) => M.vor.kv[k][sp].startsWith("L")).length, `${sp} KV`).toBeGreaterThan(0);
    }
    expect(Object.keys(M.vor.kv).filter((k) => M.vor.kv[k].ohne.endsWith("E")).length, "ohne écrit des clés").toBeGreaterThan(0);
  });
});

describe("S-DROITS-01 · porte AUS : rien ne change", () => {
  it("chaque case (tables, KV, storage, tous les comptes) = AVANT", () => {
    expect(M.aus.t).toEqual(M.vor.t);
    expect(M.aus.kv).toEqual(M.vor.kv);
    expect(M.aus.st).toEqual(M.vor.st);
  });
  it("424010 : à AUS, aucune policy konto_gueltig_sperre ; le catalogue des policies est celui d'AVANT, à l'identique", () => {
    expect(M.policiesAus).toBe(0);
    expect(M.katalogAus).toEqual(M.katalogVor);
  });
  it("passage à EIN (fiche) : konto_gueltig_sperre_setzen(true) couvre toutes les tables atteignables (hors profiles) et storage.objects", () => {
    expect(M.gesetzt).toBe(M.policies);
    expect(M.ohnePolicy).toEqual([]);
    expect(M.policies).toBeGreaterThan(200);
  });
});

describe("S-DROITS-01 · porte EIN : fermé pour eux, rien ne bouge pour les autres", () => {
  it("compte désactivé / sans profil : aucune table, aucune clé, aucune pièce", () => {
    for (const sp of GESPERRT) {
      // profiles : sa PROPRE ligne reste lisible (« self read »), rien d'autre — l'écran dit « deaktiviert »
      expect(M.ein.t.profiles[sp], `${sp} profiles`).toBe(sp === "ohne" ? "0/0/0/0" : "P/0/0/0");
      expect(Object.keys(M.ein.t).filter((t) => t !== "profiles" && offen(M.ein.t[t][sp])).map((t) => `${t}=${M.ein.t[t][sp]}`), sp).toEqual([]);
      expect(M.kvTabelle[sp], `${sp} KV par la table`).toEqual({ lesen: 0, aendern: 0, anlegen: "42501" });
      expect(Object.keys(M.ein.st).filter((k) => offen(M.ein.st[k][sp])), sp).toEqual([]);
    }
  });
  it("les 15 profils actifs et le Mitarbeiter : konto_gueltig() reste vrai (la policy restrictive est neutre)", () => {
    for (const sp of AKTIV) expect(M.gueltig[sp], sp).toBe(true);
    for (const sp of GESPERRT) expect(M.gueltig[sp], sp).toBe(false);
  });
  it("profils actifs (échantillon pour les tables, tous pour KV et storage) et anon : chaque case = AVANT", () => {
    for (const sp of PROBE) for (const t of Object.keys(M.vor.t)) expect(M.ein.t[t][sp], `${t} × ${sp}`).toBe(M.vor.t[t][sp]);
    for (const sp of [...AKTIV, "anon"]) {
      for (const k of Object.keys(M.vor.kv)) expect(M.ein.kv[k][sp], `${k} × ${sp}`).toBe(M.vor.kv[k][sp]);
      for (const k of Object.keys(M.vor.st)) expect(M.ein.st[k][sp], `${k} × ${sp}`).toBe(M.vor.st[k][sp]);
    }
  });
  it("la porte des RPC (pre-request) : 42501 pour eux, ok pour les actifs ; sa propre ligne profiles reste lisible", () => {
    for (const sp of GESPERRT) expect(M.vorAnfrage[sp], sp).toBe("42501");
    for (const sp of AKTIV) expect(M.vorAnfrage[sp], sp).toBe("ok");
    expect(M.eigenesProfil).toBe("ok");
    expect(M.eigenesProfilZeilen).toBe(1);
  });
});
