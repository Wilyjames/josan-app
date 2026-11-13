// ============================================================
//  TÂCHE 429930 — QUI LIT state:smart-bilanz ? Migration 20261111429930,
//  interrupteur read_from["smart.bilanz_lesen_recht"] = 'ein'
//  (docs/schalter/smart-bilanz-lesen-recht.md).
//
//  Le monde : toutes les migrations, droits de PRODUCTION
//  (rollenrechte-produktion.json), 15 profils Dispo + MA + compte désactivé
//  + compte sans profil + anon (m2-s-droits/_welt.js).
//  Chemins de lecture : REST app_state (clé et sa jumelle demo:), miroir
//  planung_kv_eintraege (REST), signal realtime app_state_signal (REST),
//  RPC kv_tabellen_lesen, kv_zeilen_lesen, app_state_eigen_lesen,
//  app_state_praefix_lesen. (PGlite n'a pas realtime.messages : le canal
//  realtime de la clé est app_state_signal, ext04.)
//
//  ⓪ MESURE (prod, AVANT la migration) : les 15 profils Dispo lisent ; MA,
//     compte désactivé, compte sans profil : non ; anon : 42501 ;
//  ① AUS : chaque chemin, chaque compte, octet pour octet comme avant ;
//  ② EIN : seuls master, chefin, teamleiter, qm lisent, par tous les chemins ;
//  ③ témoins : les quatre écrivent toujours, les autres restent refusés comme
//     avant ; les autres clés (dont state:dokumentation_regeln, même mécanisme A11)
//     inchangées ;
//  ④ forme : rejouable, marque unique, SECURITY/search_path, pas de déclencheur
//     ajouté, role_permissions intact, ROLLBACK. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { weltAufbauen, als, probe, SPALTEN } from "../m2-s-droits/_welt.js";

const MIG = "20261111429930_smart_bilanz_lesen_recht.sql";
const SQL = fs.readFileSync(path.resolve(process.cwd(), "supabase/migrations", MIG), "utf8");
const KEY = "state:smart-bilanz";
const DEMO = "demo:state:smart-bilanz";
const VIER = ["chefin", "master", "qm", "teamleiter"];
const DISPO15 = ["master", "chefin", "teamleiter", "einsatzleiter", "unterkunft", "fahrgemeinschaft", "statistiker",
  "projektmanager", "lohn", "kraftstoff", "fuhrpark", "verwaltung", "material", "lnb", "qm"];
const WERT = JSON.stringify({ v: 1, wochen: [{ woche: "2026-W45", am: "2026-11-02T08:00:00.000Z", wer: "Erika Beispiel", file: [{ id: "auf-1" }] }] });
// Témoins : des clés lues par la branche générale, une clé A11 voisine, une clé Lohn.
const ANDERE = ["state:dokumentation_regeln", "state:sentinelle", "state:ketten", "state:lohnsaetze", "state:conf"];

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const versuch = async (fn) => { try { return await fn(); } catch (e) { return { fehler: e.code || String(e.message) }; } };
const schalter = async (wert) => {
  await q(`insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing`);
  await q(wert == null ? `update public.app_config set value = value - 'smart.bilanz_lesen_recht' where key = 'read_from'`
    : `update public.app_config set value = value || jsonb_build_object('smart.bilanz_lesen_recht', $1::text) where key = 'read_from'`,
  wert == null ? [] : [wert]);
};

const lies = (konto) => als(db, konto, async () => ({
  rest: await versuch(() => q(`select key, value from public.app_state where key = any($1) order by key`, [[KEY, DEMO]])),
  spiegel: await versuch(() => q(`select eintrag_id, daten from public.planung_kv_eintraege where quelle = $1 order by eintrag_id`, [KEY])),
  signal: await versuch(async () => (await q(`select count(*)::int n from public.app_state_signal where key = any($1)`, [[KEY, DEMO]]))[0].n),
  tabellen: await versuch(() => q(`select key, value, da, quelle from public.kv_tabellen_lesen($1::text[])`, [[KEY]])),
  zeilen: await versuch(() => q(`select key, value, da, grund from public.kv_zeilen_lesen($1::text[])`, [[KEY]])),
  eigen: await versuch(async () => (await q(`select public.app_state_eigen_lesen($1) ->> 'value' v`, [KEY]))[0].v),
  praefix: await versuch(() => q(`select key, value from public.app_state_praefix_lesen('state:smart-bilanz')`)),
  andere: await versuch(() => q(`select key, md5(value) h from public.app_state where key = any($1) order by key`, [ANDERE])),
}));
const alleLesen = async () => { const o = {}; for (const k of SPALTEN) o[k] = await lies(k); return o; };
const liestBilanz = (r) => Array.isArray(r.rest) && r.rest.some((x) => x.key === KEY);
const leser = (stand) => Object.keys(stand).filter((k) => liestBilanz(stand[k])).sort();
/** Le chemin rend-il l'instantané (le texte de la semaine inventée) ? */
const PFADE = ["rest", "spiegel", "signal", "tabellen", "zeilen", "eigen", "praefix"];
const offen = (r, p) => (p === "signal" ? typeof r.signal === "number" && r.signal > 0 : /2026-W45/.test(JSON.stringify(r[p])));
const offenePfade = (stand) => Object.fromEntries(Object.entries(stand).map(([k, r]) => [k, PFADE.filter((p) => offen(r, p))]).filter(([, l]) => l.length));

/** Écriture : le code d'un upsert REST de la clé, transaction annulée. */
const schreibt = (konto) => probe(db, () => als(db, konto, async () => {
  await db.exec("savepoint schreibt");
  try {
    await q(`insert into public.app_state (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value`,
      [KEY, JSON.stringify({ v: 1, wochen: [{ woche: "2026-W46", am: "2026-11-09T08:00:00.000Z", wer: "Erika Beispiel", file: [] }] })]);
    return (await q(`select value from public.app_state where key = $1`, [KEY]))[0]?.value?.includes("2026-W46") ? "ok" : "still";
  } catch (e) { await db.exec("rollback to savepoint schreibt"); return e.code || String(e.message); }
}));
const alleSchreiben = async () => { const o = {}; for (const k of SPALTEN) o[k] = await schreibt(k); return o; };

let VOR, SCHREIB_VOR, rpVor, trgVor;
beforeAll(async () => {
  db = await weltAufbauen({ ohne: [MIG] });   // la PROD d'aujourd'hui : toute la chaîne sans 20261111429930
  for (const [k, v] of [[KEY, WERT], [DEMO, WERT], ["state:ketten", '{"ketten":[]}'], ["state:conf", '{"x":1}'],
    ["state:dokumentation_regeln", '{"schwelle":3}'], ["state:sentinelle", '{"konstate":[]}'], ["state:lohnsaetze", '{"saetze":[]}']])
    await q(`insert into public.app_state (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value`, [k, v]);
  // le miroir de la Bilanz (KV4, planung_kv_eintraege) : éteint dans ce monde, posé à la main comme il le serait allumé
  await q(`insert into public.planung_kv_eintraege (quelle, teil, eintrag_id, daten) values ($1, 'wochen', '2026-W45', $2::jsonb)`,
    [KEY, JSON.stringify(JSON.parse(WERT).wochen[0])]);
  rpVor = (await q("select count(*)::int n, md5(string_agg(rolle::text || permission, ',' order by rolle::text, permission)) h from public.role_permissions"))[0];
  trgVor = (await q("select count(*)::int n from pg_trigger where not tgisinternal"))[0].n;
  VOR = await alleLesen();
  SCHREIB_VOR = await alleSchreiben();
  await db.exec(SQL);
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("429930 · ⓪ la mesure sur la prod (avant la migration)", () => {
  it("le droit sonder.josan_bilanz est celui de la prod : les quatre profils", async () => {
    const mit = [];
    for (const k of DISPO15) if (await als(db, k, async () => (await q("select public.authorize('sonder.josan_bilanz') r"))[0].r)) mit.push(k);
    expect(mit.sort()).toEqual(VIER);
  });
  it("aujourd'hui : les 15 profils Dispo lisent l'instantané ; MA, désactivé, sans profil : non ; anon : 42501", () => {
    expect(leser(VOR)).toEqual([...DISPO15].sort());
    expect(offenePfade(VOR)).toEqual(Object.fromEntries(DISPO15.map((k) => [k, ["rest", "spiegel", "signal", "tabellen", "praefix"]])));
    for (const k of ["ma", "inaktiv", "ohne"]) {
      expect(VOR[k].rest, k).toEqual([]);
      expect(VOR[k].tabellen, k).toEqual([{ key: KEY, value: null, da: false, quelle: "verweigert" }]);
    }
    expect(VOR.anon.rest).toEqual({ fehler: "42501" });
    // kv_zeilen_lesen : lies_zeile.smart_bilanz éteint en prod — rien ne sort par là ; app_state_eigen_lesen : pas de part
    for (const k of SPALTEN.filter((x) => x !== "anon")) { expect(VOR[k].zeilen[0].da, k).toBe(false); expect(VOR[k].eigen, k).toBeNull(); }
  });
  it("aujourd'hui : seuls les quatre écrivent (A11, trg_16)", () => {
    expect(Object.keys(SCHREIB_VOR).filter((k) => SCHREIB_VOR[k] === "ok").sort()).toEqual(VIER);
  });
});

describe("429930 · ① AUS = octet pour octet", () => {
  it("clé absente, puis toute autre valeur que 'ein' : chaque chemin, chaque compte, comme avant", async () => {
    await schalter(null);
    expect(await alleLesen()).toEqual(VOR);
    await schalter("an");
    expect(await alleLesen()).toEqual(VOR);
    await schalter("EIN");
    expect(await alleLesen()).toEqual(VOR);
    await schalter(null);
  }, 300000);
});

describe("429930 · ② EIN", () => {
  it("seuls master, chefin, teamleiter, qm lisent — par tous les chemins ; les onze autres perdent la lecture", async () => {
    await schalter("ein");
    const nach = await alleLesen();
    expect(leser(nach)).toEqual(VIER);
    expect(offenePfade(nach)).toEqual(Object.fromEntries(VIER.map((k) => [k, ["rest", "spiegel", "signal", "tabellen", "praefix"]])));
    for (const k of VIER) expect(nach[k], k).toEqual(VOR[k]);
    for (const k of DISPO15.filter((x) => !VIER.includes(x))) {
      expect(nach[k].rest, k).toEqual([]);
      expect(nach[k].spiegel, k).toEqual([]);
      expect(nach[k].signal, k).toBe(0);
      expect(nach[k].tabellen, k).toEqual([{ key: KEY, value: null, da: false, quelle: "verweigert" }]);
      expect(nach[k].praefix, k).toEqual([]);
    }
    for (const k of ["ma", "inaktiv", "ohne", "anon"]) expect(nach[k], k).toEqual(VOR[k]);
    await schalter(null);
  }, 300000);
});

describe("429930 · ③ témoins", () => {
  it("EIN : les quatre écrivent toujours ; les autres restent refusés comme avant", async () => {
    await schalter("ein");
    const nach = await alleSchreiben();
    for (const k of VIER) expect(nach[k], k).toBe("ok");
    for (const k of SPALTEN.filter((x) => !VIER.includes(x))) expect(nach[k], k).not.toBe("ok");
    await schalter(null);
  }, 300000);
  it("EIN : les autres clés, chez tous, inchangées", async () => {
    await schalter("ein");
    for (const k of SPALTEN) expect((await lies(k)).andere, k).toEqual(VOR[k].andere);
    await schalter(null);
  }, 300000);
});

// Les requêtes de comptage de la fiche (docs/schalter/smart-bilanz-lesen-recht.md), LECTURE SEULE, jouées ici telles quelles.
const ZAEHL_KONTEN = `select p.drole, count(*) filter (where p.aktiv) as aktiv, count(*) as gesamt
  from public.profiles p
 where p.role = 'disposition'
   and not exists (select 1 from public.role_permissions rp
                    where rp.rolle = public.rolle_aus_drole(p.role, p.drole) and rp.permission = 'sonder.josan_bilanz')
 group by p.drole order by p.drole`;
const ZAEHL_FOTOS = `select e.rolle, count(*)::int as n, max(e.am) as zuletzt
  from public.event_log e
 where e.aktion = 'bilanz_momentaufnahme_angelegt' and e.am > now() - interval '30 days'
 group by e.rolle order by e.rolle`;

describe("429930 · comptage (fiche)", () => {
  it("la requête des comptes qui perdent la lecture rend les onze profils (un compte chacun ici) ; celle des photos se joue", async () => {
    await db.exec("begin read only");
    try {
      const r = await q(ZAEHL_KONTEN);
      expect(r.map((x) => x.drole)).toEqual(DISPO15.filter((x) => !VIER.includes(x)).sort());
      expect(await q(ZAEHL_FOTOS)).toEqual([]);
    } finally { await db.exec("rollback"); }
  });
});

describe("429930 · ④ forme", () => {
  it("rejouable ; la greffe porte sa marque une seule fois, et tolère la greffe G10 (429910) avant ou après", async () => {
    await schalter("ein");
    const vor = await alleLesen();
    await db.exec(SQL);
    expect(await alleLesen()).toEqual(vor);
    await schalter(null);
    const def = (await q(`select pg_get_functiondef('public.app_state_lesbar(text)'::regprocedure) d`))[0].d;
    expect(def.split("/* 20261111429930 */").length - 1).toBe(1);
    // le motif de G10 (« else coalesce(public.app_state_ma_lese_urteil(p_key), ») reste intact et unique
    expect(def.split("              else coalesce(public.app_state_ma_lese_urteil(p_key),").length - 1).toBe(1);
  }, 300000);
  it("SECURITY et search_path ; anon n'appelle pas l'interrupteur ; aucun déclencheur ajouté ; role_permissions intact", async () => {
    const r = (await q(`select p.proconfig, p.prosecdef, has_function_privilege('anon', p.oid, 'execute') a from pg_proc p where p.oid = 'public.smart_bilanz_lesen_recht_an()'::regprocedure`))[0];
    expect(String(r.proconfig)).toMatch(/search_path=public, pg_temp/);
    expect(r.prosecdef).toBe(true);
    expect(r.a).toBe(false);
    expect((await q(`select prosecdef from pg_proc where oid = 'public.app_state_lesbar(text)'::regprocedure`))[0].prosecdef).toBe(true);
    expect((await q("select count(*)::int n from pg_trigger where not tgisinternal"))[0].n).toBe(trgVor);
    expect((await q("select count(*)::int n, md5(string_agg(rolle::text || permission, ',' order by rolle::text, permission)) h from public.role_permissions"))[0]).toEqual(rpVor);
  });
  it("ROLLBACK : la clé retirée, tout est comme avant (lecture et écriture)", async () => {
    await schalter("ein"); await schalter(null);
    expect(await alleLesen()).toEqual(VOR);
    expect(await alleSchreiben()).toEqual(SCHREIB_VOR);
  }, 300000);
});
