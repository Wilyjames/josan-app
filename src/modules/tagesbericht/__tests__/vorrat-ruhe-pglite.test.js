// ============================================================
//  TAGESBERICHT · C4 — « moins de cloches » (20261126110000) sous un vrai Postgres (PGlite, toutes les migrations ;
//  le module, D1 et C1-a joués à part, comme vorrat-pglite). Données INVENTÉES. Jour fixé : mercredi 25.11.2026.
//   ⓪ se joue après C1-a et D1, et se rejoue ; sans elles (monde des autres bancs) : un avis, rien ne casse
//   ① clé tagesbericht:vorrat_ruhe AUS (absente, « aus », autre valeur) ou vorrat AUS ou module AUS → 42501
//   ② anon, Mitarbeiter, bureau inactif → 42501 ; un compte bureau et la GF lisent (aucune donnée de personne)
//   ③ AN : la famille dont la fonction a un TITULAIRE AFFECTÉ aujourd'hui (table validée ou ligne de la GF) ;
//     k97p R1 : la présence n'entre pas (titulaire absent → même verdict : un compte bureau n'en déduit rien) ;
//     k97p R2 : beleg_fehlt (fait d'ensemble) jamais ; k97p N1 : samedi, dimanche, férié de RP → [] ;
//     titulaire inactif, affectation pas encore en vigueur → rien ; ligne de la GF éteinte → rien ; fonction archivée → rien ;
//     hors liste fermée → jamais ; un code de paie posé en base → jamais
//   ④ jumelle : tagesbericht_vorrat_ruhe_familien() = RUHE_FAMILIEN ; droits : EXECUTE, SECURITY DEFINER (les 3, k97p N2),
//     search_path '' ; internes service_role ; role_permissions, event_log, app_state intacts ; texte sans DELETE/DROP/GRANT de droit
//   ⑤ aller → retour (les 3 fonctions parties, rien d'autre) → re-aller
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, code } from "../../../__tests__/team-t2k/_welt.js";
import { migrationsListe, spielen, ohneSupabaseExtension } from "../../../__tests__/bugs947/l15/_pglite-dekor.js";
import { RUHE_FAMILIEN } from "../vorratRuhe.js";

const MIG = "20261126110000_tagesbericht_vorrat_ruhe.sql";
const C1A = "20261125210000_tagesbericht_vorrat.sql";
const D1 = "20261125200000_tagesbericht_vertretung.sql";
const INVERSE = path.join(process.cwd(), "supabase", "rollback", "20261126110000_tagesbericht_vorrat_ruhe_inverse.sql");
const DAVOR = ["20261124210000_tagesbericht_basis.sql", "20261124220000_tagesbericht_import.sql",
  "20261124230000_tagesbericht_erinnerung.sql", "20261125000000_tagesbericht_thema_garde.sql",
  "20261125100000_tagesbericht_datenschutz.sql", "20261125110000_tagesbericht_aufbewahrung.sql",
  "20261125120000_tagesbericht_kein_40001.sql"];
const TB = migrationsListe().filter((f) => /^2026112[45678]\d{6}_tagesbericht_/.test(f));   // M3 légende : 20261127100000 (schulung erfasst) exige Kompakt, hors du monde aussi ; M3 anhang : 20261127120000 (anhang), hors du monde aussi ; intégration M9 : les migrations du 26.11 (100000, 120000, 200000, 210000) exigent celles des 24–25.11, hors du monde comme elles
const FUNK = ["tagesbericht_vorrat_ruhe()", "tagesbericht_vorrat_ruhe_an()", "tagesbericht_vorrat_ruhe_familien()"];

const uid = (i) => `00000000-0000-4000-8000-0000112611${String(i).padStart(2, "0")}`;
const K = Object.freeze({
  gf:   { sub: uid(1), email: "gf@tbr.test",   role: "disposition", drole: "chefin",     name: "Demo GF",      aktiv: true },
  bea:  { sub: uid(2), email: "bea@tbr.test",  role: "disposition", drole: "kraftstoff", name: "Demo Tank",    aktiv: true },
  carl: { sub: uid(3), email: "carl@tbr.test", role: "disposition", drole: "fuhrpark",   name: "Demo Fuhrpark", aktiv: true },
  mia:  { sub: uid(4), email: "mia@tbr.test",  role: "mitarbeiter", maId: "mia-tbr",     name: "Demo MA",      aktiv: true },
  ina:  { sub: uid(5), email: "ina@tbr.test",  role: "disposition", drole: "material",   name: "Demo Inaktiv", aktiv: false },
});
let db, rechteVorher, zaehlerVorher, schemaVorher;
// « cmp » du schéma : chaque fonction et chaque table de public (définition complète, droits) — avant l'aller = après le retour
const SCHEMA = `select p.oid::regprocedure::text || '|' || md5(pg_get_functiondef(p.oid)) || '|' || coalesce(p.proacl::text, '') x
  from pg_proc p where p.pronamespace = 'public'::regnamespace and p.prokind = 'f'
  union all select 't|' || tablename || '|' || coalesce((select relacl::text from pg_class where oid = ('public.' || quote_ident(tablename))::regclass), '') from pg_tables where schemaname = 'public' order by 1`;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
async function als(wer, fn) {
  const claims = wer ? { sub: K[wer].sub, role: "authenticated" } : { role: "anon" };
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify(claims)]);
  await db.exec(wer ? "set role authenticated" : "set role anon");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
const rpc = (wer, sql, p) => als(wer, () => q(sql, p)).then((r) => r[0].r);
const ruhe = (wer) => rpc(wer, "select public.tagesbericht_vorrat_ruhe() r");
const stamm = (wer, ops) => rpc(wer, "select public.tagesbericht_stamm_schreiben($1::jsonb) r", [JSON.stringify(ops)]);
const schreiben = (wer, datum, t) => rpc(wer, "select public.tagesbericht_tag_schreiben($1, $2::jsonb, $3) r", [datum, JSON.stringify(t), null]);
const schalter = (werte) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = (coalesce(public.app_config.value, '{}'::jsonb) - 'tagesbericht:modul' - 'tagesbericht:vorrat'
    - 'tagesbericht:vorrat_ruhe' - 'tagesbericht:vertretung') || excluded.value`, [JSON.stringify(werte)]);
const AN = { "tagesbericht:modul": "an", "tagesbericht:vorrat": "an", "tagesbericht:vorrat_ruhe": "an" };
const heute = (d) => q("select set_config('tb.heute', $1, false)", [d]);
const RECHTE = "select permission || '|' || rolle::text x from public.role_permissions order by 1";
const zaehler = async () => ({ ev: (await eins("select count(*)::int n from public.event_log where tabelle is distinct from 'app_config'")).n,
  st: (await eins("select count(*)::int n from public.app_state")).n });
const da = async (f) => (await eins(`select to_regprocedure('public.${f}')::text p`)).p !== null;

beforeAll(async () => {
  db = await weltAufbauen({ ohne: ["20261223638000_dossier_lohn_einmal_1223.sql", "20261223668000_vertretungsplan_ein_gang_1224.sql", ...TB, MIG] });
  for (const f of DAVOR) await spielen(db, f);
  for (const k of Object.values(K)) {
    await db.query("insert into auth.users (id, email) values ($1, $2)", [k.sub, k.email]);
    await db.query("insert into public.profiles (id, email, role, drole, mitarbeiter_id, name, aktiv) values ($1, $2, $3, $4, $5, $6, $7)",
      [k.sub, k.email, k.role, k.drole || null, k.maId || null, k.name, k.aktiv]);
  }
  await db.exec(`create or replace function public.tagesbericht_heute() returns date language sql stable set search_path = ''
    as $$ select coalesce(nullif(current_setting('tb.heute', true), ''), ((now() at time zone 'Europe/Berlin')::date)::text)::date $$;`);
  await heute("2026-11-25");
}, 600_000);
afterAll(async () => { await db?.close(); });

describe("Tagesbericht · C4 · tagesbericht_vorrat_ruhe", () => {
  it("⓪ sans C1-a ni D1 : un avis, les fonctions existent, la lecture lève (rien ne casse dans le monde des autres bancs)", async () => {
    await spielen(db, MIG);
    for (const f of FUNK) expect(await da(f), f).toBe(true);
    await schalter(AN);
    expect(await code(ruhe("gf"))).not.toBe("ok");
    await db.exec(ohneSupabaseExtension(fs.readFileSync(INVERSE, "utf8")));
  });

  it("⓪ après D1 et C1-a : se joue, se rejoue", async () => {
    await spielen(db, D1); await spielen(db, C1A);
    schemaVorher = await q(SCHEMA);
    await spielen(db, MIG); await spielen(db, MIG);
    for (const f of FUNK) expect(await da(f), f).toBe(true);
    await schalter({ "tagesbericht:modul": "an", "tagesbericht:vorrat": "an" });
    await stamm("gf", [
      { art: "funktion", id: "tank", name: "Tank", position: 1 },
      { art: "funktion", id: "fuhrpark", name: "Fuhrpark", position: 2 },
      { art: "funktion", id: "material", name: "Material", position: 3 },
      { art: "zuordnung", id: uid(21), profil_id: K.bea.sub, funktion_id: "tank", rolle: "haupt", gueltig_ab: "2026-01-01" },
      { art: "zuordnung", id: uid(22), profil_id: K.carl.sub, funktion_id: "fuhrpark", rolle: "haupt", gueltig_ab: "2026-01-01" },
      { art: "zuordnung", id: uid(23), profil_id: K.carl.sub, funktion_id: "tank", rolle: "vertretung", gueltig_ab: "2026-01-01" },
    ]);
    // le titulaire de « fuhrpark » absent jeudi (posé d'avance par lui)
    await schreiben("carl", "2026-11-26", { status: "urlaub" });
    rechteVorher = await q(RECHTE);
    zaehlerVorher = await zaehler();
  });

  it("① clé AUS (absente, « aus », autre valeur), vorrat AUS, module AUS → 42501", async () => {
    for (const w of [{ "tagesbericht:modul": "an", "tagesbericht:vorrat": "an" }, { ...AN, "tagesbericht:vorrat_ruhe": "aus" },
      { ...AN, "tagesbericht:vorrat_ruhe": "ja" }, { ...AN, "tagesbericht:vorrat": "aus" }, { ...AN, "tagesbericht:modul": "aus" }]) {
      await schalter(w);
      for (const wer of ["gf", "bea"]) expect(await code(ruhe(wer)), JSON.stringify(w) + wer).toBe("42501");
    }
  });

  it("② anon, Mitarbeiter, bureau inactif → 42501 ; la GF et un compte bureau lisent des codes, rien d'autre", async () => {
    await schalter(AN);
    for (const wer of [null, "mia", "ina"]) expect(await code(ruhe(wer)), String(wer)).toBe("42501");
    const r = await ruhe("bea");
    expect(r).toEqual(await ruhe("gf"));
    expect(JSON.stringify(r)).not.toMatch(/[0-9a-f]{8}-[0-9a-f]{4}-|Demo|urlaub|haupt/);
  });

  it("③ AN : les familles dont la fonction a un titulaire affecté aujourd'hui (table validée) ; jamais beleg_fehlt (R2)", async () => {
    await schalter(AN);
    expect(await ruhe("bea")).toEqual(["fahrzeug_tuev_laeuft_ab"]);   // tank a sa titulaire, mais beleg_fehlt n'est pas une famille ; material : aucun titulaire
    expect(await ruhe("bea")).not.toContain("beleg_fehlt");
  });

  it("③ k97p R1 : la présence n'entre pas — titulaire absent, remplaçant, clé de D : même verdict", async () => {
    await schalter(AN);
    const mercredi = await ruhe("bea");
    await heute("2026-11-26");   // jeudi : le titulaire de « fuhrpark » est absent
    expect(await ruhe("bea")).toEqual(mercredi);
    await schalter({ ...AN, "tagesbericht:vertretung": "an" });
    expect(await ruhe("bea")).toEqual(mercredi);
    await heute("2026-11-25");
    await schalter(AN);
  });

  it("③ k97p N1 : samedi, dimanche, férié de RP → aucune cloche ne se tait", async () => {
    await schalter(AN);
    for (const d of ["2026-11-28", "2026-11-29", "2026-12-25", "2026-12-24"]) {
      await heute(d);
      expect(await ruhe("gf"), d).toEqual(d === "2026-12-24" ? ["fahrzeug_tuev_laeuft_ab"] : []);   // 24.12 (jeudi) : jour ouvré
    }
    await heute("2026-11-25");
  });

  it("③ titulaire inactif → rien ; affectation pas encore en vigueur → rien, puis oui", async () => {
    await schalter(AN);
    await q(`insert into public.tagesbericht_zuordnungen (id, profil_id, funktion_id, art, gueltig_ab) values
      ($1, $2, 'material', 'haupt', '2026-01-01'), ($3, $4, 'material', 'haupt', '2026-11-27')`, [uid(31), K.ina.sub, uid(32), K.bea.sub]);   // banc seulement
    expect(await ruhe("gf")).toEqual(["fahrzeug_tuev_laeuft_ab"]);
    await heute("2026-11-27");
    expect(await ruhe("gf")).toEqual(["fahrzeug_tuev_laeuft_ab", "material_rueckgabe_ueberfaellig"]);
    await heute("2026-11-25");
  });

  it("③ ligne de la GF : réaffectée → suit ; éteinte → la table ne s'applique plus ; fonction archivée → rien", async () => {
    await schalter(AN);
    await stamm("gf", [{ art: "signal", typ: "fahrzeug_tuev_laeuft_ab", funktion_id: "tank", thema_id: null }]);
    expect(await ruhe("gf")).toEqual(["fahrzeug_tuev_laeuft_ab"]);   // tank a sa titulaire
    await stamm("gf", [{ art: "signal", typ: "fahrzeug_tuev_laeuft_ab", funktion_id: "material", thema_id: null }]);
    expect(await ruhe("gf")).toEqual([]);   // material : pas de titulaire actif aujourd'hui
    await stamm("gf", [{ art: "signal", typ: "fahrzeug_tuev_laeuft_ab", funktion_id: "fuhrpark", thema_id: null, aktiv: false }]);
    expect(await ruhe("gf")).toEqual([]);
    await stamm("gf", [{ art: "signal", typ: "fahrzeug_tuev_laeuft_ab", funktion_id: "fuhrpark", thema_id: null }]);
    expect(await ruhe("gf")).toEqual(["fahrzeug_tuev_laeuft_ab"]);
    for (const typ of ["schicht_problem", "beleg_fehlt"]) await stamm("gf", [{ art: "signal", typ, funktion_id: "tank", thema_id: null }]);   // hors liste fermée
    expect(await ruhe("gf")).toEqual(["fahrzeug_tuev_laeuft_ab"]);
    await stamm("gf", [{ art: "funktion", id: "fuhrpark", name: "Fuhrpark", position: 2, archiviert: true }]);
    expect(await ruhe("gf")).toEqual([]);
    await stamm("gf", [{ art: "funktion", id: "fuhrpark", name: "Fuhrpark", position: 2, archiviert: false }]);
  });

  it("③ paie : même posé en base, un code de paie n'est jamais rendu", async () => {
    await schalter(AN);
    await q("insert into public.tagesbericht_signale (typ, funktion_id, aktiv) values ('lohn_ist_abweichung', 'tank', true) on conflict (typ) do nothing");
    expect(await ruhe("gf")).not.toContain("lohn_ist_abweichung");
    await q("delete from public.tagesbericht_signale where typ = 'lohn_ist_abweichung'");   // banc seulement
  });

  it("④ jumelle, droits, rien écrit", async () => {
    expect((await eins("select public.tagesbericht_vorrat_ruhe_familien() f")).f).toEqual([...RUHE_FAMILIEN]);
    for (const f of FUNK) {
      const p = await eins(`select prosecdef d, proconfig c from pg_proc where oid = 'public.${f}'::regprocedure`);
      expect(p.d, f).toBe(true);   // k97p N2 : les trois
      expect(String(p.c), f).toContain("search_path=");
    }
    const darf = async (rolle, f) => (await eins(`select has_function_privilege($1, 'public.${f}', 'execute') x`, [rolle])).x;
    expect(await darf("authenticated", "tagesbericht_vorrat_ruhe()")).toBe(true);
    expect(await darf("anon", "tagesbericht_vorrat_ruhe()")).toBe(false);
    for (const f of FUNK.slice(1)) { expect(await darf("authenticated", f), f).toBe(false); expect(await darf("anon", f), f).toBe(false); }
    expect(await q(RECHTE)).toEqual(rechteVorher);
    expect(await zaehler()).toEqual(zaehlerVorher);
    const t = fs.readFileSync(path.join(process.cwd(), "supabase", "migrations", MIG), "utf8").replace(/--.*$/gm, "");
    expect(t).not.toMatch(/\bdelete\b|\bdrop\b|\binsert\b|\bupdate\b|role_permissions|lohn_|urlaub|zeitbefund|stundenzettel/i);
  });

  it("⑤ aller → retour (les 3 fonctions parties, rien d'autre) → re-aller", async () => {
    const tabellen = await q("select count(*)::int n from pg_tables where schemaname = 'public'");
    await db.exec(ohneSupabaseExtension(fs.readFileSync(INVERSE, "utf8")));
    for (const f of FUNK) expect(await da(f), f).toBe(false);
    expect(await da("tagesbericht_vorrat_lesen()")).toBe(true);
    expect(await da("tagesbericht_traeger_am(text,date)")).toBe(true);
    expect(await q("select count(*)::int n from pg_tables where schemaname = 'public'")).toEqual(tabellen);
    expect(await q(RECHTE)).toEqual(rechteVorher);
    expect(await q(SCHEMA)).toEqual(schemaVorher);   // cmp : le retour rend le schéma d'avant l'aller, octet pour octet
    await spielen(db, MIG);
    await schalter(AN);
    expect(await ruhe("gf")).toEqual(["fahrzeug_tuev_laeuft_ab"]);
  });
});
