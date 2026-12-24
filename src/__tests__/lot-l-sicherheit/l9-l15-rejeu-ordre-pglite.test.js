// ============================================================
//  LOT L, RELECTURE (M1.lot-l2, 11.11.2026) — les neuf migrations
//  20261111111800 … 20261111111970 : rejouables (deux fois de suite, l'état de
//  la base ne bouge pas d'un octet), tous leurs interrupteurs absents après la
//  pose (AUS), et l'ORDRE qui compte est écrit ici :
//    · 1900 avant 1940 (toutes deux posent app_state_datei_gesundheit ; 1940
//      porte 1900 + la condition « nom unique ») ;
//    · 1950 et 1960 posent la même fonction, octet pour octet (banc l14b).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { weltAufbauen } from "../team-t2k/_welt.js";

const DIR = path.join(process.cwd(), "supabase/migrations");
const NEUF = fs.readdirSync(DIR).filter((f) => /^2026111111(18|19)\d\d_lot_l_/.test(f)).sort();
const SCHALTER = ["glocke_fremde_fest", "personalakte_datei_folgt", "stammdaten_ma_fremd_ohne", "verlauf_richtigstellung_recht",
  "datei_name_eindeutig", "stunden_ohne_plan_write", "antraege_daten_nur_ansicht"];
let db;
const spiel = (f) => db.exec(fs.readFileSync(path.join(DIR, f), "utf8"));
/** L'empreinte de tout ce qu'une migration de ce lot peut poser : fonctions (corps, droits), déclencheurs, contraintes, index. */
const bild = async () => (await db.query(`select md5(string_agg(x, '|' order by x)) m, count(*)::int n from (
  select 'f:' || p.oid::regprocedure::text || md5(pg_get_functiondef(p.oid)) || coalesce(p.proacl::text, '') x
    from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.prokind = 'f'
  union all select 't:' || c.relname || t.tgname || pg_get_triggerdef(t.oid) from pg_trigger t join pg_class c on c.oid = t.tgrelid where not t.tgisinternal
  union all select 'c:' || conrelid::regclass::text || conname || pg_get_constraintdef(oid) from pg_constraint where connamespace = 'public'::regnamespace
  union all select 'i:' || indexdef from pg_indexes where schemaname = 'public') s`)).rows[0];
const md5fn = async (sig) => (await db.query("select md5(pg_get_functiondef($1::regprocedure)) m", [sig])).rows[0].m;

beforeAll(async () => { db = await weltAufbauen(); }, 600000);
afterAll(async () => { await db?.close(); });

describe("lot L, relecture · rejeu et ordre des neuf migrations 1800 … 1970", () => {
  it("le décor : les neuf fichiers sont là", () => {
    expect(NEUF.map((f) => f.slice(10, 14))).toEqual(["1800", "1900", "1910", "1920", "1930", "1940", "1950", "1960", "1970"]);
  });

  it("① après la pose, aucun interrupteur du lot n'est mis : AUS partout (aucune migration n'écrit app_config)", async () => {
    const v = (await db.query("select value from public.app_config where key = 'read_from'")).rows[0]?.value || {};
    for (const s of SCHALTER) expect(v[s], s).toBeUndefined();
    for (const f of NEUF) expect(/app_config\s*(\(|set)|insert\s+into\s+public\.app_config|update\s+public\.app_config/i.test(fs.readFileSync(path.join(DIR, f), "utf8")), f).toBe(false);
  });

  it("② rejouées deux fois dans l'ordre : l'état de la base est le même, octet pour octet", async () => {
    const vor = await bild();
    // train 32b (A.mig) : 20261111421980 (s-chantier-3) GREFFE un préfiltre sur les corps de 1900/1940 ; rejouer lot L seul
    // rend ces corps sans la greffe (même jugement, lecture plus lente). L'ordre réel rejoue donc lot L PUIS la greffe.
    // zéro EIN (M2.chef-serveur-2, 11.11) : 428500/428510 reprennent les corps de 1970 (app_state_spec_recht, les deux juges « ohne ») + leur correctif : elles suivent 1970.
    const GREFFEN = fs.readdirSync(DIR).filter((f) => ["20261224005000_edge_grenzen_1224.sql", "20261111421980_s_chantier_datei_richter_vorfilter_greffe.sql",
      "20261111428500_lot_l_antraege_zeitbefund_liste_ganz.sql", "20261111428510_lot_l_antraege_kurz_mit_archiv.sql", "20261112431180_antraege_eigene_ohne_ansicht.sql", "20261112402160_t23_edge_drossel_admin_konfig.sql", "20261113432250_fix_arbeitsunfall_01_foto_nur_verbandbuch.sql", "20261113433720_a20_file_a1_claims.sql", "20261113433740_a21_teamchat_id_und_drossel.sql", "20261128260000_srv_stammdaten_austritte_ma_ohne_satz.sql"].includes(f)).sort();   // SRV 28.11 : 260000 reprend le corps de app_state_ma_stammdaten_fremd_ohne (1920) + le registre des sortis : elle suit   // 431180 (Anträge eigene, 12.11) reprend le corps de app_state_spec_recht de 428500 : elle suit aussi   // T23 12.11 : 402160 redéfinit edge_drossel_zaehlen de 1800 (même cas que 428500/428510)   // 432250 (FIX-AU-01) greffe aussi app_state_datei_gesundheit
    // T42 16.11 (A.mig ; M4 evn7, décision du propriétaire) : 433720 (A20) GREFFE app_state_ma_datei (corps 111940 + 421980,
    // marqueur « 433720 A20 ») ; rejouer 1940 + 421980 rend le corps sans la greffe : elle suit (même cas que 421980/432250).
    // T42 16.11 : 433740 (A21) GREFFE edge_drossel_zaehlen (corps 1800 + 402160, marqueur « 433740 A21 ») et élargit
    // edge_drossel_bereich_check à 'teamchat' ; rejouer 1800 rend l'ancien état : elle suit (même cas que 402160).
    // Toutes deux rejouables seules (deux fois → empreinte identique) ; l'empreinte reste exigée identique à l'octet.
    for (let k = 0; k < 2; k++) for (const f of [...NEUF, ...GREFFEN]) await spiel(f);
    expect(await bild()).toEqual(vor);
  });

  it("③ aucune ne supprime ni ne réécrit une donnée (pas de delete / truncate / update hors corps de fonction)", () => {
    for (const f of NEUF) {
      const sql = fs.readFileSync(path.join(DIR, f), "utf8").replace(/\$fn\$[\s\S]*?\$fn\$/g, "").replace(/--.*$/gm, "");
      expect(/\b(delete\s+from|truncate|update\s+public\.|drop\s+table|drop\s+column)\b/i.test(sql), f).toBe(false);
    }
  });

  it("④ l'ordre écrit : 1900 rejouée seule APRÈS 1940 défait la condition « nom unique » de la pièce AU — 1940 la remet", async () => {
    const sig = "public.app_state_datei_gesundheit(text)";
    const gut = await md5fn(sig);
    await spiel(NEUF.find((f) => f.includes("1111111900")));
    expect(await md5fn(sig), "1900 seule n'est PAS l'état final : toujours rejouer 1940 derrière").not.toBe(gut);
    await spiel(NEUF.find((f) => f.includes("1111111940")));
    for (const f of fs.readdirSync(DIR).filter((x) => x === "20261111421980_s_chantier_datei_richter_vorfilter_greffe.sql" || x === "20261113432250_fix_arbeitsunfall_01_foto_nur_verbandbuch.sql").sort()) await spiel(f);   // train 32b (A.mig) : la greffe de 421980 suit 1940, comme en pose
    expect(await md5fn(sig)).toBe(gut);
  });

  it("⑤ 1950 et 1960 dans n'importe quel ordre : la même fonction", async () => {
    const sig = "public.app_state_dispo_schreib_urteil(text)";
    const gut = await md5fn(sig);
    await spiel(NEUF.find((f) => f.includes("1111111950")));
    expect(await md5fn(sig)).toBe(gut);
    await spiel(NEUF.find((f) => f.includes("1111111960")));
    expect(await md5fn(sig)).toBe(gut);
  });

  it("⑥ chaque fonction neuve ou reprise garde un search_path fixé ; les aides neuves ne sont pas appelables par le client", async () => {
    const z = (await db.query(`select p.proname, p.prosecdef, p.proconfig::text cfg,
        has_function_privilege('authenticated', p.oid, 'execute') auth, has_function_privilege('anon', p.oid, 'execute') anon
      from pg_proc p join pg_namespace n on n.oid = p.pronamespace
     where n.nspname = 'public' and p.proname = any($1)`, [[
      "notification_fremder_absender_fest", "edge_drossel_zaehlen", "app_state_datei_gesundheit", "dokumente_ablauf_pruefen",
      "app_state_ma_stammdaten_fremd_ohne", "app_state_ma_stammdaten_sicht", "event_log_richtigstellung_recht", "app_state_ma_name_eindeutig",
      "app_state_ma_datei", "app_state_ma_lese_datei", "app_state_dispo_schreib_urteil", "app_state_spec_recht", "app_state_eigen_lesen_ohne", "app_state_eigen_ohne"]])).rows;
    expect(new Set(z.map((f) => f.proname)).size, "les quatorze noms (une surcharge ancienne peut en doubler un)").toBe(14);
    for (const f of z) {
      expect(f.cfg || "", f.proname).toMatch(/search_path=/);
      expect(f.anon, f.proname + " anon").toBe(false);
    }
    const neu = ["notification_fremder_absender_fest", "app_state_ma_stammdaten_fremd_ohne", "event_log_richtigstellung_recht", "app_state_ma_name_eindeutig", "app_state_spec_recht", "edge_drossel_zaehlen", "dokumente_ablauf_pruefen"];
    for (const f of z.filter((x) => neu.includes(x.proname))) expect(f.auth, f.proname + " authenticated").toBe(false);
  });
});
