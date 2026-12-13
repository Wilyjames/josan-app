// ============================================================
//  N5 (Z1, 13.12.2026) · migration 20261213500100_n5_sicherung_schlank.
//  La sauvegarde quotidienne revient : sans le journal event_log, bornée, avec rotation des PHOTOS.
//    ① la photo du jour ne prend pas event_log (ausgelassen = {event_log}) ; sa place est mesurée et
//      bien plus petite que la photo d'avant (journal compris) ;
//    ② contenu : chaque table prise est la table du jour, ligne pour ligne ;
//    ③ budget : au-delà, une table est NOMMÉE (« budget »), jamais tronquée ; Monatsabschluss/Lohnfreigaben
//      toujours prises ;
//    ④ restauration d'une photo « schlank » : la saisie revient à l'état de la photo, event_log garde TOUT ;
//    ⑤ une photo vidée par la rotation est refusée (23514) avant de vider quoi que ce soit ;
//    ⑥ rotation : 7 jours + 1re du mois courant et du précédent restent pleines, les autres sont VIDÉES par
//      UPDATE ; manuelles, filets, quotidiennes d'avant et photos prouvées sur R2 intouchées ; aucune donnée métier ne bouge ;
//    ⑦ le job sicherung-taeglich (éteint comme en prod) se rallume ; l'inverse l'éteint et rend les corps
//      d'avant sans rien effacer ; rejouable ;
//    ⑧ droits et texte : fonctions neuves fermées à anon/authenticated ; aucun DELETE/DROP/TRUNCATE ajouté.
//  DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { welt } from "../lot-f-lesen-1111/_welt.js";

const MIG = fs.readFileSync(path.join(process.cwd(), "supabase/migrations/20261213500100_n5_sicherung_schlank.sql"), "utf8");
const INV = fs.readFileSync(path.join(process.cwd(), "supabase/rollback/20261213500100_n5_sicherung_schlank_inverse.sql"), "utf8");
const ADMIN = "00000000-0000-4000-8000-0000000e5101";
let W, db;
const q = (s, p) => W.q(s, p);
const eins = async (s, p) => (await q(s, p))[0];
const n = (x) => Number(x);
async function alsAdmin(fn) {
  await db.exec("begin");
  try {
    await q("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: ADMIN, role: "authenticated" })]);
    await db.exec("set local role authenticated");
    const r = await fn();
    await db.exec("commit");
    return r;
  } catch (e) { await db.exec("rollback"); throw e; }
}
const code = async (p) => { try { await p; return null; } catch (e) { return String(e.code || e.message); } };
const budget = (b) => q("select set_config('josan.sicherung_schlank_budget', $1, false)", [b == null ? "" : String(b)]);
const journal = async (von, bis) => {
  for (let i = von; i <= bis; i++)
    await q("insert into public.event_log (typ, tabelle, payload) values ('banc.n5', 'banc_n5', $1::jsonb)", [JSON.stringify({ i, text: "j".repeat(1500) })]);
};
const erinnerungen = async (von, bis) => {
  for (let i = von; i <= bis; i++)
    await q("insert into public.erinnerungen (typ, ref_tabelle, ref_id, naechste_am, stufe, eskalation_rolle) values ('dokument_ablauf', 'banc_n5', gen_random_uuid(), now() + make_interval(days => $1), 1, 'teamleiter')", [i]);
};
const md5Tabelle = async (t) => (await eins(`select count(*) n, md5(coalesce(string_agg(x, chr(10) order by x), '')) m from (select to_jsonb(t)::text x from public.${t} t) s`));
const fotoMd5 = async (id, t) => (await eins(`select count(*) n, md5(coalesce(string_agg(e::text, chr(10) order by e::text), '')) m
  from jsonb_array_elements(coalesce(public.sicherung_tabelle_zeilen($1, $2), '[]'::jsonb)) e`, [id, t]));
const sid = async (tag) => (await eins("select id from public.sicherungen where source_key = 'taeglich|' || $1", [tag]))?.id;

beforeAll(async () => {
  W = await welt(); db = W.db;
  await q("insert into auth.users (id, email) values ($1, 'admin@n5.test')", [ADMIN]);
  await q("insert into public.profiles (id, email, role, drole) values ($1, 'admin@n5.test', 'dispo', 'master')", [ADMIN]);
  await journal(1, 600);
  await erinnerungen(1, 40);
  await q("insert into public.buero_monatsabschluss (monat) values ('2026-10') on conflict do nothing");
}, 900000);
afterAll(async () => { await db?.close(); });

describe("① ② la photo « schlank » du jour", () => {
  let id, voll;
  beforeAll(async () => {
    await budget(null);
    // la photo d'avant, journal compris (433820), pour comparer la place
    const s = await eins("insert into public.sicherungen (art, quelle, grund, inhalt) values ('manuell', 'banc', 'n5 voll', '{}') returning id");
    await alsAdmin(() => q("select public.sicherung_tabellen_schreiben($1)", [s.id]));
    voll = n((await eins(`select coalesce(sum(pg_column_size(zeilen)),0) + coalesce((select sum(pg_column_size(zeilen)) from public.sicherung_tabellen_teile where sicherung_id = $1),0) b
      from public.sicherung_tabellen where sicherung_id = $1`, [s.id])).b);
    const r = (await eins("select public.sicherung_taeglich('2026-12-01'::date) r")).r;
    expect(r.tabellen).toBeGreaterThan(0);
    id = await sid("2026-12-01");
  }, 300000);

  it("① event_log n'est pas pris ; place mesurée, bien sous la photo d'avant", async () => {
    const s = await eins("select ausgelassen, ausgelassen_grund, gewicht_bytes from public.sicherungen where id = $1", [id]);
    expect(s.ausgelassen).toEqual(["event_log"]);
    expect(s.ausgelassen_grund).toEqual({ event_log: "journal" });
    expect(n((await eins("select count(*) n from public.sicherung_tabellen where sicherung_id = $1 and tabelle = 'event_log'", [id])).n)).toBe(0);
    expect(n((await eins("select count(*) n from public.sicherung_tabellen_teile where sicherung_id = $1 and tabelle = 'event_log'", [id])).n)).toBe(0);
    const echt = n((await eins("select coalesce(sum(pg_column_size(zeilen)),0) b from public.sicherung_tabellen where sicherung_id = $1", [id])).b);
    expect(n(s.gewicht_bytes)).toBe(echt);
    expect(n(s.gewicht_bytes)).toBeGreaterThan(0);
    expect(n(s.gewicht_bytes) * 5, `schlank ${s.gewicht_bytes} o contre ${voll} o avec le journal`).toBeLessThan(voll);
    fs.appendFileSync(process.env.N5_MESURES || "/dev/null", `photo schlank ${s.gewicht_bytes} o ; photo d'avant (journal compris) ${voll} o\n`);
  });

  it("② chaque table prise est la table du jour, ligne pour ligne (erinnerungen, Monatsabschluss, toutes)", async () => {
    for (const t of ["erinnerungen", "buero_monatsabschluss"]) expect(await fotoMd5(id, t), t).toEqual(await md5Tabelle(t));
    const tabs = await q("select tabelle, anzahl from public.sicherung_tabellen where sicherung_id = $1", [id]);
    expect(tabs.length).toBeGreaterThan(2);
    for (const t of tabs) expect(t.anzahl, t.tabelle).toBe(n((await eins(`select count(*) n from public.${t.tabelle}`)).n));
  });

  it("le même jour ne double rien", async () => {
    const r = (await eins("select public.sicherung_taeglich('2026-12-01'::date) r")).r;
    expect(r.uebersprungen).toBe("schon_vorhanden");
  });
});

describe("③ le budget", () => {
  it("au-delà du budget une table est nommée, jamais tronquée ; Monatsabschluss toujours prise", async () => {
    await budget(1);
    try {
      await q("select public.sicherung_taeglich('2026-11-02'::date)");
      const id = await sid("2026-11-02");
      const s = await eins("select ausgelassen, ausgelassen_grund from public.sicherungen where id = $1", [id]);
      expect(s.ausgelassen_grund.erinnerungen).toBe("budget");
      expect(s.ausgelassen_grund.event_log).toBe("journal");
      expect(s.ausgelassen).toContain("erinnerungen");
      expect(await fotoMd5(id, "buero_monatsabschluss")).toEqual(await md5Tabelle("buero_monatsabschluss"));
      for (const t of await q("select tabelle, anzahl from public.sicherung_tabellen where sicherung_id = $1", [id]))
        expect(t.anzahl, t.tabelle).toBe(n((await eins(`select count(*) n from public.${t.tabelle}`)).n));
    } finally { await budget(null); }
  }, 120000);
});

describe("④ ⑤ restauration", () => {
  it("④ une photo « schlank » remet la saisie ; event_log garde tout son passé et ses nouveautés", async () => {
    const id = await sid("2026-12-01");
    const er = await md5Tabelle("erinnerungen");
    await erinnerungen(41, 45);
    await journal(601, 610);
    const ev = await md5Tabelle("event_log");
    const r = (await alsAdmin(() => q("select public.wiederherstellung_tabellen($1, true) r", [id])))[0].r;
    expect(r.tabellen).toBeGreaterThan(0);
    expect(await md5Tabelle("erinnerungen")).toEqual(er);
    const evNach = await eins("select count(*) n, count(*) filter (where tabelle = 'banc_n5') b from public.event_log");
    expect(n(evNach.b)).toBe(610);
    expect(n(evNach.n)).toBeGreaterThanOrEqual(n(ev.n));
  }, 300000);

  it("⑤ une photo vidée est refusée (23514) avant de vider quoi que ce soit", async () => {
    const id = await sid("2026-12-01");
    const vorher = await md5Tabelle("erinnerungen");
    await q("update public.sicherungen set geleert_am = now() where id = $1", [id]);
    try {
      expect(await code(alsAdmin(() => q("select public.wiederherstellung_tabellen($1, true)", [id])))).toBe("23514");
      expect(await md5Tabelle("erinnerungen")).toEqual(vorher);
    } finally { await q("update public.sicherungen set geleert_am = null where id = $1", [id]); }
  }, 120000);
});

describe("⑥ la rotation des photos", () => {
  it("7 jours + 1re du mois et du mois précédent pleines ; les autres vidées ; rien d'autre ne bouge", async () => {
    await budget(4096);   // photos petites : le banc reste rapide
    const tage = [];
    for (let d = new Date("2026-10-25T00:00:00Z"); d <= new Date("2026-12-10T00:00:00Z"); d.setUTCDate(d.getUTCDate() + 1)) tage.push(d.toISOString().slice(0, 10));
    // une quotidienne d'AVANT (ausgelassen NULL) et un filet : jamais touchés
    await q("insert into public.sicherungen (art, welt, wer, quelle, grund, inhalt, source_key) values ('taeglich', 'real', 'cron', 'cron', 'alt', '{}', 'taeglich|2026-10-20') ");
    const altId = await sid("2026-10-20");
    await q("insert into public.sicherung_tabellen (sicherung_id, tabelle, zeilen, anzahl) values ($1, 'erinnerungen', '[{\"x\":1}]', 1)", [altId]);
    const filet = await eins("insert into public.sicherungen (art, quelle, grund, inhalt) values ('admin_reset', 'banc', 'filet', '{}') returning id");
    await q("insert into public.sicherung_tabellen (sicherung_id, tabelle, zeilen, anzahl) values ($1, 'erinnerungen', '[{\"x\":2}]', 1)", [filet.id]);
    const metier = async () => ({ er: await md5Tabelle("erinnerungen"), ab: await md5Tabelle("buero_monatsabschluss"), ev: (await eins("select count(*) n from public.event_log where tabelle = 'banc_n5'")).n });
    const vorher = await metier();
    try {
      // une « schlank » PROUVÉE sur R2 : elle suit la règle R2 du 12.11 (archivage 433830, vidage après preuve), pas la rotation
      await q("select public.sicherung_taeglich('2026-10-26'::date)");
      await q("update public.sicherungen set r2_pruefsumme = repeat('b', 64), r2_geprueft_am = now() where source_key = 'taeglich|2026-10-26'");
      for (const t of tage) await q("select public.sicherung_taeglich($1::date)", [t]);
    } finally { await budget(null); }
    const zustand = await q(`select split_part(source_key, '|', 2) tag, geleert_am is not null leer,
        (select coalesce(sum(anzahl), 0) from public.sicherung_tabellen st where st.sicherung_id = s.id) zeilen
      from public.sicherungen s where art::text = 'taeglich' and ausgelassen is not null order by 1`);
    const voll = zustand.filter((z) => !z.leer).map((z) => z.tag);
    expect(voll).toEqual(["2026-10-26", "2026-11-01", "2026-12-01", "2026-12-04", "2026-12-05", "2026-12-06", "2026-12-07", "2026-12-08", "2026-12-09", "2026-12-10"]);
    for (const z of zustand.filter((x) => x.leer)) expect(n(z.zeilen), z.tag).toBe(0);
    expect(zustand.filter((x) => x.leer).length).toBe(zustand.length - 10);
    // les lignes restent (aucune disparition)
    expect(zustand.length).toBe(tage.length);   // une photo par jour, aucune ligne disparue
    expect((await eins("select anzahl, zeilen from public.sicherung_tabellen where sicherung_id = $1", [altId]))).toEqual({ anzahl: 1, zeilen: [{ x: 1 }] });
    expect((await eins("select geleert_am from public.sicherungen where id = $1", [altId])).geleert_am).toBeNull();
    expect((await eins("select anzahl, zeilen from public.sicherung_tabellen where sicherung_id = $1", [filet.id]))).toEqual({ anzahl: 1, zeilen: [{ x: 2 }] });
    expect(await metier()).toEqual(vorher);
    // une seconde passe ne vide rien de plus
    expect(n((await eins("select public.sicherung_schlank_rotieren('2026-12-10'::date) n")).n)).toBe(0);
    expect(await code(q("select public.sicherung_schlank_rotieren('2026-12-10'::date, 0, 2)"))).toBe("22023");
  }, 600000);
});

describe("⑦ le job, l'inverse, la pose rejouable", () => {
  const job = async () => (await eins("select active, schedule, command from cron.job where jobname = 'sicherung-taeglich'"));
  const md5 = async (sig) => (await eins("select md5(replace(prosrc, E'\\r', '')) m from pg_proc where oid = to_regprocedure($1)", [sig])).m;
  it("éteint comme en prod → la pose le rallume ; l'inverse l'éteint et rend les corps d'avant ; re-pose", async () => {
    await q("update cron.job set active = false where jobname = 'sicherung-taeglich'");
    await db.exec(MIG);
    expect(await job()).toEqual({ active: true, schedule: "17 1 * * *", command: "select public.sicherung_taeglich()" });
    const neu = { t: await md5("public.sicherung_taeglich(date)"), w: await md5("public.wiederherstellung_tabellen(uuid,boolean)") };
    const photos = n((await eins("select count(*) n from public.sicherungen")).n);
    await db.exec(INV);
    expect((await job()).active).toBe(false);
    expect(await md5("public.sicherung_taeglich(date)")).toBe("89cfbd41beb6c1dff7994d4785fce72c");
    expect(await md5("public.wiederherstellung_tabellen(uuid,boolean)")).toBe("8c008e1870b4cda6d4c50d33efba6fab");
    expect(n((await eins("select count(*) n from public.sicherungen")).n)).toBe(photos);
    expect((await eins("select count(*) n from information_schema.columns where table_name = 'sicherungen' and column_name in ('ausgelassen','ausgelassen_grund')")).n).toBe(2);
    await db.exec(MIG); await db.exec(MIG);
    expect((await job()).active).toBe(true);
    expect(await md5("public.sicherung_taeglich(date)")).toBe(neu.t);
    expect(await md5("public.wiederherstellung_tabellen(uuid,boolean)")).toBe(neu.w);
    // job absent : recréé
    await q("delete from cron.job where jobname = 'sicherung-taeglich'");
    await db.exec(MIG);
    expect(await job()).toEqual({ active: true, schedule: "17 1 * * *", command: "select public.sicherung_taeglich()" });
  }, 300000);
});

describe("⑧ droits et texte", () => {
  it("fonctions neuves : service_role seul ; wiederherstellung : authenticated (garde config.write)", async () => {
    const r = await q(`select p.proname, has_function_privilege('anon', p.oid, 'execute') anon, has_function_privilege('authenticated', p.oid, 'execute') auth,
      has_function_privilege('service_role', p.oid, 'execute') srv, p.prosecdef, p.proconfig::text cfg
      from pg_proc p where p.proname in ('sicherung_tabellen_schreiben_schlank','sicherung_schlank_rotieren','sicherung_taeglich','wiederherstellung_tabellen') order by 1`);
    expect(r.map((x) => [x.proname, x.anon, x.auth, x.srv, x.prosecdef])).toEqual([
      ["sicherung_schlank_rotieren", false, false, true, true],
      ["sicherung_tabellen_schreiben_schlank", false, false, true, true],
      ["sicherung_taeglich", false, false, true, true],
      ["wiederherstellung_tabellen", false, true, true, true],
    ]);
    for (const x of r) expect(x.cfg).toMatch(/search_path=public, pg_temp/);
  });
  it("aucun DELETE ajouté (le seul est celui de la restauration recopiée), ni DROP ni TRUNCATE", () => {
    const sql = MIG.replace(/--[^\n]*/g, "");
    expect(sql.match(/\bdelete\s+from\b/gi)).toEqual(["delete from"]);
    expect(sql).toMatch(/execute format\('delete from public\.%I', k\.tabelle\)/);
    expect(sql).not.toMatch(/\bdrop\s|\btruncate\b/i);
    const inv = INV.replace(/--[^\n]*/g, "");
    expect(inv.match(/\bdelete\s+from\b/gi)).toEqual(["delete from"]);
    expect(inv).not.toMatch(/\bdrop\s|\btruncate\b/i);
  });
});
