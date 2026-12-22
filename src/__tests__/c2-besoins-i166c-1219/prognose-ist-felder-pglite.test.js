// ============================================================
//  C2 · I166c (compte 2, 19.12.2026, PROPOSITION) — 20261219506321_n3_prognose_ist_ist_felder.sql et son inverse.
//  Concept V2 §13.4 / §13.5 : l'Ist nommé à la sauvegarde (ist_art), la version de règle (regel_version), les données utilisées
//  (quellen) — trois colonnes NULLABLES de n3_prognose_ist.
//  ① la migration s'applique (monde complet) et se rejoue ; les lignes d'avant restent, colonnes à null ; contraintes posées ;
//  ② DROITS IDENTIQUES avant / après : privilèges de table, privilèges de colonne, RLS, policies, ACL et corps des quatre
//     fonctions n3_prognose_ist_* — mesurés après l'inverse (= avant) et après la repose ;
//  ③ le lecteur V2 prognoseEcht (clé concept:v2_prognose_echt_1219 + echte_daten AN, compte master) lit les colonnes à travers
//     la VRAIE RLS : remplies → « Ist festgelegt » ; nulles → « Ist-Definition: nicht gelesen » ; base sans colonnes (inverse
//     joué) → lecture d'origine, « ist_art, regel_version, quellen: nicht gelesen » ; le Mitarbeiter ne lit aucune ligne ;
//  ④ l'inverse refuse (55000) tant qu'une ligne porte une valeur ; sinon retire les trois colonnes, garde les lignes.
//  Monde = toutes les migrations + seed + droits de PRODUCTION (droits-fuites/_basis.js). DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll, afterEach } from "vitest";
import { basisAufbauen, KONTEN } from "../droits-fuites/_basis.js";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
// alsProfil (_rechte.js) n'est pas importé : son graphe atteint la paie (rechteKatalog → roles.js → lohnKontoProfile.js) ;
// inutile ici, fix:rollen_recht_1219 est AUS et la porte du lecteur juge sur sa liste PROFILE.
import { prognoseEchtLesen, V2_PROGNOSE_ECHT } from "../../modules/v2/ansicht/prognose134/prognoseEcht.js";

const MIG = path.join(process.cwd(), "supabase/migrations/20261219506321_n3_prognose_ist_ist_felder.sql");
const INVERSE = path.join(process.cwd(), "supabase/rollback/20261219506321_n3_prognose_ist_ist_felder_inverse.sql");
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
afterEach(() => { schalterLeserSetzen(null); });
afterAll(async () => { if (db) await db.close(); });

/** Un instant fixe : jeudi 17.12.2026 midi à Berlin. Les KW sont choisies autour. */
const JETZT = new Date("2026-12-17T11:00:00Z");
const ZEILEN = [
  // KW 50 (07.12) : deux photographies, échue au 17.12
  ["2026", 50, "abdeckung", "2026-11-30", "2026-12-07", { defizit: 4 }],
  ["2026", 50, "abdeckung", "2026-12-06", "2026-12-07", { defizit: 2 }],
  // KW 52 (21.12) : une photographie, encore ouverte
  ["2026", 52, "abdeckung", "2026-12-10", "2026-12-21", { defizit: 3 }],
];
async function zeilenSetzen() {
  await q("delete from public.n3_prognose_ist");
  for (const [j, kw, art, am, mo, w] of ZEILEN) {
    await q("insert into public.n3_prognose_ist (iso_jahr, kw, art, genommen_am, montag, werte) values ($1::int, $2, $3, $4::date, $5::date, $6::jsonb)", [j, kw, art, am, mo, JSON.stringify(w)]);
  }
}

/** Le client supabase de l'hôte, sur PGlite : SELECT sous le rôle authenticated et les claims du compte (la vraie RLS). */
function pgClient(wer) {
  return { from: (t) => ({ select: (sp) => ({ gte: (col, v) => ({ order: (oc) => ({ limit: async (n) => {
    if (!/^[a-z_,]+$/.test(sp) || !/^[a-z0-9_]+$/.test(t + col + oc)) return { data: null, error: { message: "nein" } };
    await db.exec("begin");
    try {
      await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: KONTEN[wer].sub, role: "authenticated" })]);
      await db.exec("set local role authenticated");
      const r = await db.query(`select ${sp} from public.${t} where ${col} >= $1 order by ${oc} limit ${Number(n)}`, [v]);
      return { data: r.rows.map((z) => ({ ...z, montag: String(z.montag instanceof Date ? z.montag.toISOString() : z.montag).slice(0, 10), genommen_am: String(z.genommen_am instanceof Date ? z.genommen_am.toISOString() : z.genommen_am).slice(0, 10) })), error: null };
    } catch (e) { return { data: null, error: { code: e.code, message: String(e.message || e) } }; }
    finally { await db.exec("rollback"); }
  } }) }) }) }) };
}
async function lesenAls(wer, profil) {
  schalterLeserSetzen(() => ({ [V2_PROGNOSE_ECHT]: "an", "concept:v2_echte_daten_1217": "an" }));
  return prognoseEchtLesen(pgClient(wer), { profil, jetzt: JETZT });
}
const textVon = (r) => [r.text, ...(r.horizonte || []), ...(r.zeilen || []).map((z) => z.text), ...Object.entries(r.quellen || {}).map(([k, v]) => `${k}: ${v}`)].join(" | ");

/** Les droits de la table et de ses portes : ce qui ne doit PAS bouger. */
async function rechte() {
  return {
    tabelle: await q(`select grantee, privilege_type from information_schema.table_privileges
                       where table_schema = 'public' and table_name = 'n3_prognose_ist' order by 1, 2`),
    spalten: await q(`select grantee, privilege_type, count(*)::int n from information_schema.column_privileges
                       where table_schema = 'public' and table_name = 'n3_prognose_ist'
                         and column_name not in ('ist_art', 'regel_version', 'quellen') group by 1, 2 order by 1, 2`),
    rls: await q(`select relrowsecurity, relforcerowsecurity from pg_class where oid = 'public.n3_prognose_ist'::regclass`),
    policies: await q(`select policyname, cmd, roles::text, qual from pg_policies where schemaname = 'public' and tablename = 'n3_prognose_ist' order by 1`),
    portes: await q(`select p.proname, p.proacl::text, md5(p.prosrc) src, p.prosecdef from pg_proc p join pg_namespace n on n.oid = p.pronamespace
                      where n.nspname = 'public' and p.proname like 'n3_prognose_ist%' order by 1`),
  };
}
const spalten = async () => (await q(`select column_name from information_schema.columns where table_schema = 'public'
  and table_name = 'n3_prognose_ist' and column_name in ('ist_art', 'regel_version', 'quellen') order by 1`)).map((z) => z.column_name);

beforeAll(async () => { db = await basisAufbauen(); }, 300000);

describe("I166c · ① la migration est posée dans le monde complet", () => {
  it("trois colonnes nullables, contraintes posées, rejouable ; les lignes gardent null", async () => {
    expect(fs.existsSync(MIG)).toBe(true);
    expect(await spalten()).toEqual(["ist_art", "quellen", "regel_version"]);
    const n = await q(`select column_name, is_nullable from information_schema.columns where table_schema = 'public' and table_name = 'n3_prognose_ist'
      and column_name in ('ist_art', 'regel_version', 'quellen') order by 1`);
    expect(n.every((z) => z.is_nullable === "YES")).toBe(true);
    await db.exec(fs.readFileSync(MIG, "utf8"));   // rejouable
    await zeilenSetzen();
    expect(await q("select count(*)::int n from public.n3_prognose_ist where ist_art is null and regel_version is null and quellen is null")).toEqual([{ n: 3 }]);
    const fehler = async (sql) => { try { await q(sql); return "ok"; } catch (e) { return e.code; } };
    expect(await fehler("update public.n3_prognose_ist set ist_art = 'gefuehl'")).toBe("23514");
    expect(await fehler("update public.n3_prognose_ist set quellen = '{\"a\":1}'::jsonb")).toBe("23514");
    expect(await fehler("update public.n3_prognose_ist set regel_version = ''")).toBe("23514");
  });
});

describe("I166c · ② droits identiques avant / après", () => {
  it("inverse (= avant) puis repose (= après) : GRANT, droits de colonne, RLS, policies, ACL et corps des portes inchangés", async () => {
    await q("update public.n3_prognose_ist set ist_art = null, regel_version = null, quellen = null");
    const nachher = await rechte();
    await db.exec(fs.readFileSync(INVERSE, "utf8"));
    expect(await spalten()).toEqual([]);
    const vorher = await rechte();
    await db.exec(fs.readFileSync(MIG, "utf8"));
    expect(await spalten()).toEqual(["ist_art", "quellen", "regel_version"]);
    expect(await rechte()).toEqual(vorher);
    expect(nachher).toEqual(vorher);
    // Le monde porte les droits de table de PRODUCTION (supabaseTischrechte) : authenticated y a plus que SELECT ; seule la RLS
    // (une policy, SELECT) ferme l'écriture directe. Constat rapporté au LISEZ-MOI ; la proposition n'y change RIEN (égalité ci-dessus).
    expect(vorher.tabelle.filter((z) => z.grantee === "authenticated").map((z) => z.privilege_type)).toContain("SELECT");
    expect(vorher.tabelle.filter((z) => z.grantee === "anon")).toEqual([]);
    expect(vorher.rls).toEqual([{ relrowsecurity: true, relforcerowsecurity: false }]);
    expect(vorher.policies.map((p) => [p.policyname, p.cmd])).toEqual([["n3_prognose_ist_lesen", "SELECT"]]);
    expect(vorher.portes.map((p) => p.proname)).toEqual(["n3_prognose_ist_an", "n3_prognose_ist_darf", "n3_prognose_ist_lesen", "n3_prognose_ist_merken"]);
    const sql = fs.readFileSync(MIG, "utf8").replace(/--.*$/gm, "");
    expect(sql).not.toMatch(/\b(grant|revoke|create (or replace )?function|policy|security definer)\b/i);
  });
});

describe("I166c · ③ le lecteur V2 lit les colonnes à travers la vraie RLS", () => {
  it("remplies → « Ist festgelegt » ; nulles → « Ist-Definition: nicht gelesen »", async () => {
    await zeilenSetzen();
    await q(`update public.n3_prognose_ist set ist_art = 'plan', regel_version = 'bedarfsprognose 2026-12', quellen = '["weekEinsaetze","stammdaten"]'::jsonb where kw = 50`);
    const r = await lesenAls("master", "master");
    const t = textVon(r);
    expect(r.gelesen).toBe(true);
    expect(t).toMatch(/KW 50\/2026 \(07\.12\.2026–13\.12\.2026\) · Abdeckung: 2 Prognosen, ausgegeben vom 30\.11\.2026 \(Horizont 7 Tage\) bis 06\.12\.2026 \(Horizont 1 Tag\) · Defizit 4 → 2 Schichten \(Revision −2 Schichten\) · Ergebnis unvollständig: Ist nicht gelesen · Ist festgelegt: Plan nach der Woche \(Regel bedarfsprognose 2026-12, Quellen: weekEinsaetze, stammdaten\)/);
    expect(t).toMatch(/KW 52\/2026 \(21\.12\.2026–27\.12\.2026\) · Abdeckung: 1 Prognose, ausgegeben am 10\.12\.2026 \(Horizont 11 Tage\) · erster Vergleich möglich am 28\.12\.2026 · Ist-Definition: nicht gelesen/);
    expect(t).toMatch(/auswertbar: 0 von 2 \(Ist im Voraus festgelegt: 2 von 3; Ist-Wert: nicht gelesen\)/);
    expect(t).not.toMatch(/ist_art, regel_version, quellen: nicht gelesen/);
  });
  it("le Mitarbeiter (direct, RLS) ne lit aucune ligne, ni n'écrit ; le lecteur ne l'interroge même pas", async () => {
    let code = null;
    await db.exec("begin");
    try {
      await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: KONTEN.master.sub, role: "authenticated" })]);
      await db.exec("set local role authenticated");
      const u = await db.query("update public.n3_prognose_ist set ist_art = 'plan'");
      code = `rows:${u.affectedRows ?? 0}`;
    } catch (e) { code = e.code; } finally { await db.exec("rollback"); }
    expect(["rows:0", "42501"]).toContain(code);   // même le bureau n'écrit pas en direct : aucune policy d'écriture
    const direkt = await pgClient("ma").from("n3_prognose_ist").select("iso_jahr,ist_art").gte("montag", "2020-01-01").order("montag").limit(10);
    expect(direkt.error, JSON.stringify(direkt.error)).toBe(null);
    expect(direkt.data).toEqual([]);
    const r = await lesenAls("ma", "mitarbeiter");
    expect(r.recht).toBe(false);
  });
  it("base sans les colonnes (inverse joué) → lecture d'origine, même valeur réelle, colonnes « nicht gelesen »", async () => {
    await q("update public.n3_prognose_ist set ist_art = null, regel_version = null, quellen = null");
    await db.exec(fs.readFileSync(INVERSE, "utf8"));
    const r = await lesenAls("master", "master");
    const t = textVon(r);
    expect(r.gelesen).toBe(true);
    expect(t).toMatch(/Prognosen gespeichert: 3 für 2 KW \(Abdeckung 3\) · fällig: 2 · auswertbar: 0 von 2 \(Ist nicht im Voraus festgelegt: nicht gemessen\)/);
    try { expect(t).toMatch(/ist_art, regel_version, quellen: nicht gelesen/); } finally { await db.exec(fs.readFileSync(MIG, "utf8")); }
  });
});

describe("I166c · ④ l'inverse garde les données", () => {
  it("une valeur présente → 55000, colonnes et lignes intactes ; toutes nulles → colonnes retirées, lignes gardées", async () => {
    await q("update public.n3_prognose_ist set ist_art = 'ausfuehrung' where kw = 52");
    let code = null;
    try { await db.exec(fs.readFileSync(INVERSE, "utf8")); } catch (e) { code = e.code; }
    expect(code).toBe("55000");
    expect(await spalten()).toEqual(["ist_art", "quellen", "regel_version"]);
    expect(await q("select count(*)::int n from public.n3_prognose_ist where ist_art = 'ausfuehrung'")).toEqual([{ n: 1 }]);
    await q("update public.n3_prognose_ist set ist_art = null");
    await db.exec(fs.readFileSync(INVERSE, "utf8"));
    expect(await spalten()).toEqual([]);
    expect(await q("select count(*)::int n from public.n3_prognose_ist")).toEqual([{ n: 3 }]);
  });
});
