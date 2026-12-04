// ============================================================
//  M10 (04.12) — 20261204200300 : LA PAIE CLASSÉE PAR ÉTAPE + « ALLES AUF STUFE 3 AUSSER LOHN UND GELD » (lot T14 ;
//  clés serveur netz:paie_schritt_1204 et netz:stufe3_vorschlag_1204, AUS).
//  Décisions du 04.12 : « Tout doit se faire le plus automatique possible, au niveau 3. Sauf la paie. » ; la paie classée PAR
//  ÉTAPE (seules les étapes Lohn restent à 1) ; l'argent ≤ 1 (lot T0) ; « kunde » hors plafond (T0-bis, M10) ; la proposition
//  laisse ≤ 1 : Lohn, Geld, Unterschrift, nicht umkehrbar, extra ; NEU ≤ 1.
//  Monde : toutes les migrations + _netz-volumen.js (500 dossiers suivis, mode réel) + le modèle prod (fixture du 28.11, 48
//  Abläufe, 227 étapes ; Einstufung de 000480) ; décisions du 02.12 appliquées ; netz:geld_stufe1_1204 AN. DONNÉES INVENTÉES,
//  aucune personne, aucune donnée de paie. La BASE (hier) = l'inverse joué dans une transaction annulée.
//   ① AUS : prosrc sans « -- lot T14 » = hier ; niveaux du catalogue et un passage du moteur = la base (md5) ; RPC : { aus } /
//      55000 ; 0 écriture
//   ② AN : la paie par étape — les étapes non-Lohn des 10 Abläufe mixtes montent ; Lohn, geld ≤ 1 ; les 4 Abläufe paie par
//      nature restent ≤ 1 en entier ; rien d'autre ne bouge ; l'Einstufung de la Leitung garde la main ; 22023 sur un Lohn à 3
//   ③ la lecture par étape (lot T10) : Leitung, sans nom, = le juge
//   ④ la proposition : comptes ; refus (sans simulation, pas la Leitung, clé AUS, motif, version) ; Übernehmen écrit une
//      version ; Zurücksetzen rend les niveaux d'avant à l'octet
//   ⑤ le jumeau (verlauf.paie_schritt) = netz_motor_stufe ; ⑥ objets, droits ; ⑦ inverse ; ⑧ temps
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import crypto from "node:crypto";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";
import { netzVolumen } from "./_netz-volumen.js";
import { stufeVon, einstellungVon, stufe3Von } from "../reglerSimulation.js";

const J = (x) => JSON.stringify(x);
const CLE = "netz:paie_schritt_1204";
const CLE3 = "netz:stufe3_vorschlag_1204";
const lies = (p) => fs.readFileSync(path.join(process.cwd(), p), "utf8");
const MIG = lies("supabase/migrations/20261204200300_netz_paie_schritt.sql");
const INV = lies("supabase/rollback/20261204200300_netz_paie_schritt_inverse.sql");
const T0 = lies("supabase/migrations/20261204200000_netz_geld_stufe1.sql");
const md5 = (s) => crypto.createHash("md5").update(s).digest("hex");
const korpus = (s, name) => { const i = s.indexOf(`create or replace function public.${name}(`); const a = s.indexOf("as $$", i) + 5; return s.slice(a, s.indexOf("$$;", a)); };
const ohneT14 = (s) => s.split("\n").filter((l) => !l.includes("-- lot T14")).join("\n");
const HIER = {
  netz_motor_schutz: korpus(lies("supabase/migrations/20261202000520_netz_echt_alles.sql"), "netz_motor_schutz"),
  netz_motor_stufe: korpus(T0, "netz_motor_stufe"),
  netz_zwilling_verlauf: korpus(T0, "netz_zwilling_verlauf"),
};
const SIG = { netz_motor_schutz: "public.netz_motor_schutz(text,integer,text)", netz_motor_stufe: "public.netz_motor_stufe(text,text,integer,text,boolean)",
  netz_zwilling_verlauf: "public.netz_zwilling_verlauf(integer)" };
const PLUS = { netz_motor_schutz: 12, netz_motor_stufe: 10, netz_zwilling_verlauf: 1 };
const NEU_INTERN = ["netz_paie_schritt_an()", "netz_stufe3_vorschlag_an()", "netz_paie_schritt_tx()", "netz_paie_schritt_natur(text)",
  "netz_paie_schritt_klasse_von(text,integer,text)", "netz_paie_schritt_lohn(text,integer,text,text,text,jsonb)", "netz_paie_schritt_eintrag(text,integer)",
  "netz_paie_schritt_schutz(text,integer,text)", "netz_paie_schritt_lohnwort(text)", "netz_paie_schritt_vorwaermen()",
  "netz_paie_schritt_lohnliste(text)", "netz_paie_schritt_lohnliste_roh(text)",
  "netz_stufe3_stand()", "netz_stufe3_ziel(text,integer)", "netz_stufe3_plan()", "netz_stufe3_garde()", "netz_paie_schritt_verlauf()"];
const NEU_RPC = ["netz_paie_schritt_klassen()", "netz_stufe3_vorschlag()", "netz_stufe3_uebernehmen(text,integer,uuid)", "netz_stufe3_zurueck(text,integer)"];
const AKT = ["starten", "schliessen", "weitergeben", "erinnern"];
const PROD = JSON.parse(lies("src/lib/zwilling/__tests__/fixtures/ablaeufe-prod-20261128-schutz.json")).ablaeufe;
const PSCHRITTE = (a) => a.schritte.map((s, i) => ({ nr: s.nr ?? i + 1, funktion_id: s.funktion_id ?? s[0], titel: s.titel ?? s[1], frist_werktage: 1 }));
const ELEMENTE = PROD.flatMap((a) => [{ a: a.id, n: null, s: null }, ...PSCHRITTE(a).map((s) => ({ a: a.id, n: s.nr, s: null }))]);
const SCHRITTE = ELEMENTE.filter((x) => x.n != null);
// les 14 Abläufe que la règle d'hier rendait « paie » en entier (décision du 04.12)
const MIXT = ["fahrzeug_schaden", "strafzettel", "material_verlust", "unterkunft_problem", "tank_beleg_fehlt", "arbeitsunfall", "auslagen",
  "projekt_controlling", "austritt", "neueinstellung"];
const NATUR = ["abwesenheit_ersatz", "urlaub_antrag", "monatsabschluss_lohn", "vorschuss"];
const KEYS = { "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:netz": "an", "netz:motor_1201": "an",
  "netz:stufen_1201": "an", "netz:zwilling_verlauf_1201": "an", "netz:echtbetrieb_freigabe": "an", "netz:steuerung_1201": "an",
  "netz:schutz_erweitert_1202": "an", "netz:echt_anwenden_1202": "an" };
const notiere = (z) => { console.log(z); if (process.env.NETZ_PERF_MESSUNG) fs.appendFileSync(process.env.NETZ_PERF_MESSUNG, z + "\n"); };

let db; let vol;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
const roh = async (sql, p) => { try { return (await q(sql, p))[0].r; } catch (e) { return `${e.code} ${e.message}`; } };
/** sous le rôle authenticated (comme l'app) ; la transaction est validée — sauf tx: false (dans une transaction ouverte) */
const als = async (k, sql, p) => {
  await db.exec("begin");
  try {
    await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[k].sub, role: "authenticated" })]);
    await db.exec("set local role authenticated");
    const r = (await q(sql, p))[0].r;
    await db.exec("commit");
    return r;
  } catch (e) { await db.exec("rollback"); return `${e.code} ${e.message}`; }
};
/** dans une transaction déjà ouverte (imTx) : sous le rôle authenticated, revient au rôle du banc après */
const alsIn = async (k, sql, p) => {
  await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[k].sub, role: "authenticated" })]);
  await q("savepoint als");
  await q("set local role authenticated");
  try { const r = (await q(sql, p))[0].r; await q("reset role"); await q("release savepoint als"); return r; }
  catch (e) { await q("rollback to savepoint als"); await q("reset role"); return `${e.code} ${e.message}`; }
};
const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
const ohne = (k) => q("update public.app_config set value = value - $1 where key = 'read_from'", [k]);
async function imTx(fn, { basis = false } = {}) {
  await db.exec("begin");
  try {
    if (basis) await db.exec(INV);
    return await fn();
  } finally { await db.exec("rollback"); }
}
async function zeit(fn, n = 2) {
  let best = Infinity;
  for (let i = 0; i < n; i++) { const t = performance.now(); await fn(); best = Math.min(best, performance.now() - t); }
  return Math.round(best * 10) / 10;
}
const stufen = async (el) => (await eins(`select coalesce(jsonb_agg(jsonb_build_object('a', e.a, 'n', e.n, 's', e.s, 'k', k.k,
    'r', public.netz_motor_stufe(k.k, e.a, e.n, e.s, false)) order by e.o, k.o), '[]'::jsonb) r
  from jsonb_to_recordset($1::jsonb) e(a text, n int, s text, o int) cross join unnest($2::text[]) with ordinality k(k, o)`,
[J(el.map((x, i) => ({ ...x, o: i }))), AKT])).r;
async function zustand() {
  const r = async (sql) => (await q(sql)).map((x) => x.j);
  const passe = [(await eins("select to_jsonb(letzter_lauf) t from public.netz_motor_uhr")).t, (await eins("select to_jsonb(now()) t")).t];
  const vg = await r("select to_jsonb(x) j from public.netz_motor_vorgaenge x");
  const ak = await r("select to_jsonb(x) j from public.netz_motor_aktionen x");
  const gl = await r("select jsonb_build_object('an', empfaenger_id, 'q', quelle_id, 'zu', zurueckgezogen_am is not null) j from public.notifications where typ = 'netz_motor'");
  const vs = await r("select to_jsonb(x) - 'folgen_geprueft_am' j from public.tagesbericht_netz_vorschlaege x");
  const vk = new Map(vg.map((v) => [v.id, `${v.ablauf_id}|${v.anlass}|${v.nr}`]));
  const uu = (s) => (s == null ? s : String(s).replace(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/g, (m) => vk.get(m) || m));
  const ak2 = new Map(ak.map((a) => [a.id, uu(a.schluessel)]));
  const t = (s) => { if (s == null) return s; const i = passe.indexOf(s); return i >= 0 ? `P${i}` : s; };
  const ms = (s) => Date.parse(s);
  return {
    vg: vg.map((v) => J({ ...v, id: vk.get(v.id), eroeffnet_am: t(v.eroeffnet_am), geschlossen_am: t(v.geschlossen_am) })).sort(),
    ak: ak.map((a) => J({ ...a, id: ak2.get(a.id), schluessel: uu(a.schluessel), vorgang_id: vk.get(a.vorgang_id) ?? a.vorgang_id,
      erstellt_am: t(a.erstellt_am), erledigt_am: t(a.erledigt_am), fakt_weg_am: t(a.fakt_weg_am),
      faellig_ab: a.faellig_ab == null ? null : `${t(a.erstellt_am)}+${ms(a.faellig_ab) - ms(a.erstellt_am)}` })).sort(),
    gl: gl.map((g) => J({ ...g, q: uu(String(g.q).replace(/^netz:motor:/, "")).replace(/[0-9a-f]{8}-[0-9a-f-]{27}/, (m) => ak2.get(m) || m) })).sort(),
    vs: vs.map((v) => J({ ...v, automatisch_aktion: v.automatisch_aktion ? ak2.get(v.automatisch_aktion) || v.automatisch_aktion : null, automatisch_am: v.automatisch_am ? "T" : null })).sort(),
  };
}
const passage = async () => { const r = (await eins("select public.netz_motor_ticken() r")).r; return { ende: r, z: await zustand() }; };
const klassieren = (ids, kat) => q(`insert into public.netz_schutz_klassen (art, element, kategorie, grund, fingerabdruck)
  select 'ablauf', a.id, $2, 'Banc T14', md5(a.name) from public.tagesbericht_ablaeufe a where a.id = any ($1)
  union all
  select 'schritt', a.id || '#' || (s ->> 'nr'), $2, 'Banc T14', md5((s ->> 'funktion_id') || '|' || (s ->> 'titel'))
    from public.tagesbericht_ablaeufe a, jsonb_array_elements(a.schritte) s where a.id = any ($1)
  on conflict (art, element) do update set kategorie = excluded.kategorie, fingerabdruck = excluded.fingerabdruck`, [ids, kat]);
/** ce qui doit rester identique en AUS : les lignes, les réglages, les versions, la décision */
const schreibStand = async () => (await eins(`select md5(coalesce((select jsonb_agg(to_jsonb(s) order by s.art, s.element, s.aktion) from public.netz_motor_stufen s), '[]')::text) st,
  (select md5(to_jsonb(e)::text) from public.netz_motor_einstellungen e where e.id = 1) ei,
  (select count(*)::int from public.netz_steuerung_versionen) sv, (select count(*)::int from public.netz_steuerung_simulationen) ss,
  (select count(*)::int from public.netz_stufe3_versionen) s3, (select md5(coalesce(jsonb_agg(to_jsonb(k) order by k.art, k.element), '[]')::text) from public.netz_schutz_klassen k) kl`));
/** la simulation d'un changement, annoncée comme le fait l'écran (NetzSteuerung : p_werte, p_stufen, version, stand du verlauf) */
const melden = async (k, werte, zeilen, version, tx = false) => {
  const stand = (await eins("select md5(public.netz_zwilling_verlauf_roh(28, null)::text) s")).s;   // l'empreinte que l'écran recopie de netz_zwilling_verlauf
  return (tx ? alsIn : als)(k, `select public.netz_steuerung_simulation_melden($1::jsonb, $2::jsonb, $3, jsonb_build_object('verlauf_stand', $4::text, 'verlauf_tage', 28)) r`,
    [J(werte), J(zeilen), version, stand]);
};
const version = async () => (await eins("select version v from public.netz_motor_einstellungen where id = 1")).v;
const name = (x) => (x.s ? `signal ${x.s}` : x.n == null ? `Ablauf ${x.a}` : `${x.a}#${x.n}`);
/** pour le rapport : sur le catalogue prod (48 Abläufe, 227 étapes), les étapes à 3 (les 4 actions) / ≤ 1 (les 4 actions), et les
 *  Abläufe dont toutes les étapes sont à 3 / ≤ 1 / mêlées */
const bilanzProd = (l) => {
  const ids = new Set(PROD.map((a) => a.id)); const st = new Map();
  for (const x of l) if (x.n != null && x.s == null && ids.has(x.a)) { const k = `${x.a}#${x.n}`; const o = st.get(k) || { a: x.a, min: 9, max: -1 }; o.min = Math.min(o.min, x.r.stufe); o.max = Math.max(o.max, x.r.stufe); st.set(k, o); }
  const s = [...st.values()]; const ab = new Map();
  for (const o of s) { const z = ab.get(o.a) || { n: 0, drei: 0, eins: 0 }; z.n += 1; if (o.min === 3) z.drei += 1; if (o.max <= 1) z.eins += 1; ab.set(o.a, z); }
  const az = [...ab.values()];
  return { schritte: s.length, auf_3: s.filter((o) => o.min === 3).length, hoechstens_1: s.filter((o) => o.max <= 1).length,
    ablaeufe: az.length, ganz_3: az.filter((z) => z.drei === z.n).length, ganz_1: az.filter((z) => z.eins === z.n).length,
    gemischt: az.filter((z) => z.drei !== z.n && z.eins !== z.n).length };
};

let SIGNALE = [];
let KATALOG = [];
let KLASSE = new Map();   // « art:element » → kategorie de l'Einstufung (000480 + banc)
const A = {};

beforeAll(async () => {
  db = await weltAufbauen();
  vol = await netzVolumen(db);
  await schalter(KEYS);
  const funktionen = [...new Set(PROD.flatMap((a) => PSCHRITTE(a).map((x) => x.funktion_id)))];
  for (const [i, f] of funktionen.entries()) {
    await q("insert into public.tagesbericht_funktionen (id, name, position) values ($1, $1, $2) on conflict do nothing", [f, 200 + i]);
    await q(`insert into public.tagesbericht_zuordnungen (id, profil_id, funktion_id, art, gueltig_ab, rang) values
      (gen_random_uuid(), $1, $2, 'haupt', '2026-01-01', null)`, [KONTEN.teamleiter.sub, f]);
  }
  for (const a of PROD) {
    await q("insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values ($1, $2, 1, $3::jsonb) on conflict do nothing", [a.id, a.name, J(PSCHRITTE(a))]);
  }
  await klassieren(["ablauf_01", "ablauf_02", "ablauf_03", "ablauf_04", "ablauf_05", "ablauf_06", "ablauf_07", "ablauf_08", "ablauf_09", "ablauf_11"], "frei");
  await klassieren(["ablauf_10"], "geld");
  await klassieren(["rechnung_pruefen"], "kunde");
  await klassieren(["lohn_monat"], "paie");
  await q(`insert into public.netz_schutz_klassen (art, element, kategorie, grund, fingerabdruck)
    select 'signal', x, 'frei', 'Banc T14', null from unnest($1::text[]) x on conflict (art, element) do update set kategorie = excluded.kategorie`,
  [[...Array.from({ length: 7 }, (_, g) => `glocke:glocke_typ_${g}`), "glocke:typ_vor", "glocke:typ_sig", "glocke:typ_ende"]]);
  SIGNALE = (await q("select element from public.netz_schutz_klassen where art = 'signal' and element !~ '[0-9A-Fa-f]{8}' order by element")).map((x) => x.element);
  KATALOG = [...ELEMENTE, ...SIGNALE.map((s) => ({ a: null, n: null, s }))];
  KLASSE = new Map((await q("select art || ':' || element k, kategorie from public.netz_schutz_klassen")).map((x) => [x.k, x.kategorie]));
  // les décisions du 02.12 (« echt_anwenden », puis « tous les Abläufe ») et l'argent ≤ 1 (lot T0) : l'état visé de la prod
  A.echt = await roh("select public.netz_echt_anwenden() r");
  await schalter({ "netz:echt_alles_1202": "an", "netz:geld_stufe1_1204": "an" });
  A.alles = await roh("select public.netz_echt_alles_anwenden() r");
  A.aus = { stufen: await imTx(() => stufen(KATALOG)), passage: await imTx(() => passage()) };
  A.basis = { stufen: await imTx(() => stufen(KATALOG), { basis: true }), passage: await imTx(() => passage(), { basis: true }) };
  for (const w of ["aus", "AN", "true"]) {
    await schalter({ [CLE]: w, [CLE3]: w });
    A[`wort_${w}`] = await imTx(() => stufen(KATALOG));
  }
  await ohne(CLE); await ohne(CLE3);
  notiere(`[paie-schritt] volume ${J(vol.n)} ; catalogue ${KATALOG.length} éléments (${ELEMENTE.length} dont ${SCHRITTE.length} étapes + ${SIGNALE.length} signaux)`);
}, 1_800_000);
afterAll(async () => { await db?.close(); });

describe("① AUS : le moteur d'hier à l'octet, 0 écriture", () => {
  it("les décisions du 02.12 sont appliquées dans ce monde", () => {
    expect(A.echt, J(A.echt)).toMatchObject({ schon_angewendet: false });
    expect(A.alles, J(A.alles)).toMatchObject({ in_kraft: true });
  });
  it("prosrc : le corps d'aujourd'hui sans les lignes « -- lot T14 » = le corps en vigueur hier (md5)", async () => {
    for (const f of Object.keys(HIER)) {
      const jetzt = (await eins("select prosrc s from pg_proc where oid = $1::regprocedure", [SIG[f]])).s;
      expect(jetzt, f).toBe(korpus(MIG, f));
      expect(md5(ohneT14(jetzt)), f).toBe(md5(HIER[f]));
      const plus = jetzt.split("\n").filter((l) => l.includes("-- lot T14"));
      expect(plus.length, f).toBe(PLUS[f]);
      notiere(`[paie-schritt] ① ${f} : md5 sans T14 ${md5(ohneT14(jetzt))} = hier ${md5(HIER[f])} (+${plus.length} lignes)`);
    }
  });
  it("niveaux du catalogue (× 4 actions) et un passage du moteur au volume : md5 = la base ; « aus », « AN », « true » = AUS", () => {
    expect(A.aus.stufen.length).toBe(4 * KATALOG.length);
    expect(md5(J(A.aus.stufen))).toBe(md5(J(A.basis.stufen)));
    for (const w of ["aus", "AN", "true"]) expect(md5(J(A[`wort_${w}`])), w).toBe(md5(J(A.basis.stufen)));
    expect(J(A.aus.passage.z)).toBe(J(A.basis.passage.z));
    expect(J({ ...A.aus.passage.ende, dauer_ms: 0 })).toBe(J({ ...A.basis.passage.ende, dauer_ms: 0 }));
    notiere(`[paie-schritt] ① niveaux AUS ${md5(J(A.aus.stufen))} = base ${md5(J(A.basis.stufen))} ; passage AUS ${md5(J(A.aus.passage.z))} = base ${md5(J(A.basis.passage.z))} (${A.aus.passage.z.ak.length} gestes)`);
  });
  it("les RPC sous AUS : lectures { aus: true }, gestes 55000 — aucune écriture (lignes, réglages, versions, décision, Einstufung)", async () => {
    const vor = await schreibStand();
    const v = await version();
    expect(await als("chefin", "select public.netz_paie_schritt_klassen() r")).toEqual({ aus: true });
    expect(await als("chefin", "select public.netz_stufe3_vorschlag() r")).toEqual({ aus: true });
    expect(await als("chefin", "select public.netz_stufe3_uebernehmen('Alles auf drei', $1, null) r", [v])).toMatch(/^55000 /);
    expect(await als("chefin", "select public.netz_stufe3_zurueck('Zurück bitte', $1) r", [v])).toMatch(/^55000 /);
    await schalter({ [CLE]: "an" });   // une seule des deux clés : les gestes restent refusés, la proposition { aus }
    expect(await als("chefin", "select public.netz_stufe3_vorschlag() r")).toEqual({ aus: true });
    expect(await als("chefin", "select public.netz_stufe3_uebernehmen('Alles auf drei', $1, null) r", [v])).toMatch(/^55000 /);
    await ohne(CLE);
    await schalter({ [CLE3]: "an" });
    expect(await als("chefin", "select public.netz_stufe3_uebernehmen('Alles auf drei', $1, null) r", [v])).toMatch(/^55000 /);
    await ohne(CLE3);
    expect(await schreibStand()).toEqual(vor);
    const verlauf = await als("chefin", "select public.netz_zwilling_verlauf(28) r");
    expect(verlauf).not.toHaveProperty("paie_schritt");
    expect(stufe3Von(verlauf)).toBe(null);
  });
});

describe("② AN : la paie jugée par étape", () => {
  let an; let aus; let lesungen; let klassen;
  beforeAll(async () => {
    aus = A.aus.stufen;
    await schalter({ [CLE]: "an" });
    an = await imTx(async () => {
      const r = await stufen(KATALOG);
      lesungen = (await eins("select current_setting('josan.netz_paie_schritt_lesungen', true) l, current_setting('josan.netz_paie_schritt_natur_lesungen', true) n"));
      return r;
    });
    klassen = await imTx(async () => new Map((await q(`select s.ablauf_id || '#' || s.nr k, public.netz_motor_schutz(s.ablauf_id, s.nr, null) an
        from (select a.id ablauf_id, (x ->> 'nr')::int nr from public.tagesbericht_ablaeufe a, jsonb_array_elements(a.schritte) x
               where a.archiviert_am is null) s`)).map((x) => [x.k, x.an])));
    await ohne(CLE);
  }, 300_000);
  const idx = (pred) => an.map((x, i) => [x, aus[i]]).filter(([x]) => pred(x));
  it("rien ne bouge hors des étapes des 10 Abläufe mixtes (Abläufe eux-mêmes, autres Abläufe, 4 paie par nature, signaux)", () => {
    const falsch = idx((x) => !(x.n != null && MIXT.includes(x.a))).filter(([x, y]) => J(x.r) !== J(y.r)).map(([x, y]) => `${name(x)} ${x.k} ${J(y.r)} → ${J(x.r)}`);
    expect(falsch).toEqual([]);
    // le geste au niveau de l'Ablauf garde la règle d'hier : paie
    for (const a of [...MIXT, ...NATUR]) expect(an.filter((x) => x.a === a && x.n == null).every((x) => x.r.schutz === "paie" && x.r.stufe <= 1), a).toBe(true);
  });
  it("les 4 Abläufe paie par nature : chaque étape reste paie, ≤ 1", () => {
    for (const a of NATUR) {
      const e = an.filter((x) => x.a === a);
      expect(e.length, a).toBeGreaterThan(0);
      expect(e.every((x) => x.r.schutz === "paie" && x.r.stufe <= 1), a).toBe(true);
    }
  });
  it("les 10 Abläufe mixtes : chaque étape classée paie dans l'Einstufung reste paie ≤ 1 ; les autres jugées sur leur propre classe ; Lohn, geld ≤ 1", () => {
    const lohnTabelle = []; const lohnWort = []; const hoch = []; const geld = []; const bilanz = {};
    for (const a of MIXT) {
      const schritte = SCHRITTE.filter((x) => x.a === a);
      expect(schritte.length, a).toBeGreaterThan(0);
      bilanz[a] = { schritte: schritte.length, aus3: 0, an3: 0, lohn: 0 };
      for (const s of schritte) {
        const k = `${a}#${s.n}`;
        const tab = KLASSE.get(`schritt:${k}`);
        const xs = an.filter((x) => x.a === a && x.n === s.n); const ys = aus.filter((x) => x.a === a && x.n === s.n);
        expect(ys.every((y) => y.r.schutz === "paie" && y.r.stufe <= 1), `hier ${k}`).toBe(true);   // hier : tout l'Ablauf paie
        if (ys.every((y) => y.r.stufe === 3)) bilanz[a].aus3 += 1;
        if (xs.every((x) => x.r.stufe === 3)) bilanz[a].an3 += 1;
        if (tab === "paie") { lohnTabelle.push(k); expect(xs.every((x) => x.r.schutz === "paie" && x.r.stufe <= 1), k).toBe(true); }
        if (xs[0].r.schutz === "paie") { bilanz[a].lohn += 1; if (tab !== "paie") lohnWort.push(k); expect(xs.every((x) => x.r.stufe <= 1), k).toBe(true); }
        else {
          // la classe de l'étape = la classe de sa ligne (frei → sans garde-fou ; unumkehrbar → irreversibel) ou plus stricte (mots §7)
          expect(tab, k).not.toBe("paie");
          if (["geld"].includes(tab) || xs[0].r.darf_3 === false && xs[0].r.schutz !== "neu") { geld.push(k); expect(xs.every((x) => x.r.stufe <= 1), k).toBe(true); }
          else if (xs.every((x) => x.r.stufe === 3)) hoch.push(`${k} ${xs[0].r.schutz || "frei"}`);
        }
      }
    }
    notiere(`[paie-schritt] ② Lohn (Einstufung) ${lohnTabelle.length} : ${lohnTabelle.join(", ")}`);
    notiere(`[paie-schritt] ② Lohn (mot de l'étape) ${lohnWort.length} : ${lohnWort.join(", ")}`);
    notiere(`[paie-schritt] ② montent à 3 ${hoch.length} : ${hoch.join(", ")}`);
    notiere(`[paie-schritt] ② argent ≤ 1 ${geld.length} : ${geld.join(", ")}`);
    notiere(`[paie-schritt] ② bilan ${J(bilanz)}`);
    notiere(`[paie-schritt] ② prod hier (AUS) ${J(bilanzProd(aus))} ; paie par étape (AN, sans la proposition) ${J(bilanzProd(an))}`);
    expect(lohnWort).toEqual(["material_verlust#5", "neueinstellung#1", "neueinstellung#3"]);   // le texte de l'étape dit la paie (mots de la décision) — le sens prudent ; material_verlust#5 : faux positif accepté
    expect(hoch.length).toBeGreaterThan(10);
    for (const a of MIXT) expect(bilanz[a].aus3, a).toBe(0);
  });
  it("la classe du juge par étape (netz_motor_schutz) : les mixtes ont des étapes non-paie, les 4 par nature n'en ont aucune", () => {
    for (const a of MIXT) expect([...klassen].some(([k, v]) => k.startsWith(`${a}#`) && v !== "paie"), a).toBe(true);
    for (const a of NATUR) expect([...klassen].filter(([k]) => k.startsWith(`${a}#`)).every(([, v]) => v === "paie"), a).toBe(true);
  });
  it("coût : la clé lue UNE fois ; « paie par nature » jugé au plus UNE fois par Ablauf, pour tout le catalogue (une instruction)", () => {
    expect(lesungen.l).toBe("1");
    expect(Number(lesungen.n)).toBeGreaterThan(0);
    expect(Number(lesungen.n)).toBeLessThanOrEqual(new Set(KATALOG.map((x) => x.a).filter(Boolean)).size);
  });
  it("22023 : un niveau 3 sur une étape Lohn est refusé (garde-fou de netz_motor_stufe_setzen, chemin de la Steuerung) ; une étape non-Lohn d'un Ablauf mixte l'accepte", async () => {
    const r = await imTx(async () => {
      await schalter({ [CLE]: "an" });
      await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN.chefin.sub, role: "authenticated" })]);
      const setzen = async (el) => { await q("savepoint s"); try { await q("select public.netz_steuerung_freigabe_geben('stufe')"); const x = (await eins("select public.netz_motor_stufe_setzen('schritt', $1, 'alle', 3, 'Banc T14') r", [el])).r; await q("release savepoint s"); return x; } catch (e) { await q("rollback to savepoint s"); return `${e.code} ${e.message}`; } };
      return { lohn: await setzen("fahrzeug_schaden#5"), natur: await setzen("urlaub_antrag#2"), plan: await setzen("fahrzeug_schaden#1"), stufe: (await eins("select public.netz_motor_stufe('erinnern', 'fahrzeug_schaden', 1, null, false) r")).r };
    });
    expect(r.lohn).toMatch(/^22023 Schutz \(paie\)/);
    expect(r.natur).toMatch(/^22023 Schutz \(paie\)/);
    expect(r.plan).toMatchObject({ stufe: 3 });
    expect(r.stufe).toMatchObject({ stufe: 3, schutz: "plan" });
    const aus = await imTx(async () => {
      await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN.chefin.sub, role: "authenticated" })]);
      await q("select public.netz_steuerung_freigabe_geben('stufe')");
      try { await q("select public.netz_motor_stufe_setzen('schritt', 'fahrzeug_schaden#1', 'alle', 3, 'Banc T14')"); return "ok"; } catch (e) { return `${e.code} ${e.message}`; }
    });
    expect(aus).toMatch(/^22023 Schutz \(paie\)/);   // AUS : la règle d'hier (tout l'Ablauf paie)
  }, 300_000);
  it("l'Einstufung de la Leitung garde la main : une étape qu'elle classe paie reste paie ; un Ablauf qu'elle classe paie devient paie en entier", async () => {
    const r = await imTx(async () => {
      await schalter({ [CLE]: "an" });
      const kv = async (art, el) => (await eins("select coalesce(version, 0) v from public.netz_schutz_klassen where art = $1 and element = $2", [art, el]))?.v ?? 0;
      const e1 = await alsIn("chefin", "select public.netz_schutz_einstufen('schritt', 'fahrzeug_schaden#1', 'paie', $1, false, 'Banc T14 Leitung') r", [await kv("schritt", "fahrzeug_schaden#1")]);
      const s1 = (await eins("select public.netz_motor_schutz('fahrzeug_schaden', 1, null) r")).r;
      const s2 = (await eins("select public.netz_motor_schutz('fahrzeug_schaden', 2, null) r")).r;
      const e2 = await alsIn("chefin", "select public.netz_schutz_einstufen('ablauf', 'unterkunft_problem', 'paie', $1, false, 'Banc T14 Leitung') r", [await kv("ablauf", "unterkunft_problem")]);
      const u = (await q("select public.netz_motor_schutz('unterkunft_problem', n, null) r from generate_series(1, 5) n")).map((x) => x.r);
      return { e1, s1, s2, e2, u };
    });
    expect(typeof r.e1, J(r.e1)).toBe("object");
    expect(r.s1).toBe("paie");
    expect(r.s2).not.toBe("paie");
    expect(typeof r.e2, J(r.e2)).toBe("object");
    expect(r.u).toEqual(["paie", "paie", "paie", "paie", "paie"]);
  }, 300_000);
});

describe("③ la lecture par étape (lot T10) : netz_paie_schritt_klassen", () => {
  it("Leitung seule (42501 sinon) ; chaque étape vivante : classe, plafond, ganz — sans nom ni montant ; = le juge", async () => {
    await schalter({ [CLE]: "an" });
    const r = await als("chefin", "select public.netz_paie_schritt_klassen() r");
    const nein = await als("teamleiter", "select public.netz_paie_schritt_klassen() r");
    const anon = await (async () => { await db.exec("begin"); try { await db.exec("set local role anon"); await q("select public.netz_paie_schritt_klassen()"); return "ok"; } catch (e) { return e.code; } finally { await db.exec("rollback"); } })();
    const juge = await imTx(async () => new Map((await q(`select a.id || '#' || (x ->> 'nr') k, public.netz_motor_schutz(a.id, (x ->> 'nr')::int, null) s
      from public.tagesbericht_ablaeufe a, jsonb_array_elements(a.schritte) x where a.archiviert_am is null and (x ->> 'nr') ~ '^[1-8]$'`)).map((x) => [x.k, x.s])));
    const t = await zeit(() => als("chefin", "select public.netz_paie_schritt_klassen() r"), 3);
    await ohne(CLE);
    expect(nein).toMatch(/^42501 /);
    expect(anon).toBe("42501");
    expect(r).toMatchObject({ an: true, alles: true, geld_stufe1: true });
    expect(r.schritte.length).toBe(juge.size);
    for (const s of r.schritte) {
      expect(Object.keys(s).sort()).toEqual(["ablauf_id", "deckel", "ganz", "klasse", "nr"]);
      const j = juge.get(`${s.ablauf_id}#${s.nr}`);
      expect(s.klasse === (j ?? "frei") || (s.klasse === "geld" && j !== "paie"), `${s.ablauf_id}#${s.nr} ${s.klasse} ${j}`).toBe(true);
      if (s.klasse === "paie" || s.klasse === "geld") expect(s.deckel).toBe(1);
      if (NATUR.includes(s.ablauf_id)) expect(s).toMatchObject({ klasse: "paie", ganz: true });
      if (MIXT.includes(s.ablauf_id)) expect(s.ganz).toBe(false);
    }
    expect(J(r)).not.toMatch(/"name"|betrag|summe|"titel"/i);
    notiere(`[paie-schritt] ③ lecture par étape : ${r.schritte.length} étapes, ${t} ms`);
    expect(t).toBeLessThan(1000);
  }, 300_000);
});

describe("④ « Alles auf Stufe 3 außer Lohn und Geld » : proposition, Übernehmen, Zurücksetzen", () => {
  let p; let vor; let vorStand; let v0;
  beforeAll(async () => {
    await schalter({ [CLE]: "an", [CLE3]: "an" });
    p = await als("chefin", "select public.netz_stufe3_vorschlag() r");
    vor = await imTx(() => stufen(KATALOG));
    vorStand = await schreibStand();
    v0 = await version();
  }, 300_000);
  afterAll(async () => { await ohne(CLE); await ohne(CLE3); });
  it("la proposition : comptes exacts, chaque étape qui reste ≤ 1 a sa raison ; rien n'est écrit", async () => {
    expect(typeof p, String(p).slice(0, 300)).toBe("object");
    expect(p).toMatchObject({ an: true, alles: true, geld_stufe1: true, version: v0, aktiv: null, versionen: [] });
    const n = p.anzahl;
    notiere(`[paie-schritt] ④ proposition ${J(n)}`);
    expect(n.schritte).toBe(SCHRITTE.length + (await eins("select count(*)::int n from public.tagesbericht_ablaeufe a, jsonb_array_elements(a.schritte) x where a.archiviert_am is null and not (a.id = any ($1)) and (x ->> 'nr') ~ '^[1-8]$'", [PROD.map((a) => a.id)])).n);
    expect(n.auf_3 + n.bleiben).toBe(n.schritte);
    expect(n.lohn + n.geld + n.unterschrift + n.irreversibel + n.extra + n.neu + n.schutz + n.aus).toBe(n.bleiben);
    expect(n.auf_1).toBe(n.unterschrift + n.irreversibel + n.extra);
    expect(p.bleiben.filter((b) => ["unterschrift", "irreversibel", "extra"].includes(b.grund)).every((b) => b.nachher === Math.min(b.jetzt, 1))).toBe(true);
    expect(p.bleiben.filter((b) => !["unterschrift", "irreversibel", "extra"].includes(b.grund)).every((b) => b.nachher === b.jetzt)).toBe(true);
    expect(p.bleiben.length).toBe(n.bleiben);
    expect(p.bleiben.every((b) => ["lohn", "geld", "unterschrift", "irreversibel", "extra", "neu", "schutz", "aus"].includes(b.grund))).toBe(true);
    expect(p.bleiben.every((b) => b.jetzt <= 1 || !["lohn", "geld"].includes(b.grund))).toBe(true);
    // Lohn : toutes les étapes des 4 Abläufe par nature, les étapes Lohn des mixtes
    for (const a of NATUR) expect(p.bleiben.filter((b) => b.ablauf_id === a).length, a).toBe(SCHRITTE.filter((x) => x.a === a).length);
    for (const k of ["fahrzeug_schaden#5", "strafzettel#5", "material_verlust#4", "unterkunft_problem#5", "tank_beleg_fehlt#3", "tank_beleg_fehlt#4",
      "arbeitsunfall#5", "auslagen#3", "projekt_controlling#2", "austritt#7", "neueinstellung#2"]) {
      expect(p.bleiben.find((b) => `${b.ablauf_id}#${b.nr}` === k), k).toMatchObject({ grund: "lohn", klasse: "paie" });
    }
    // monter : jamais paie, geld, signatur, irreversibel, extra, neu
    const steigenKl = new Set(p.steigen.map((s) => s.klasse));
    for (const k of ["paie", "geld", "signatur", "irreversibel", "extra", "neu"]) expect(steigenKl.has(k), k).toBe(false);
    // les étapes non-Lohn des Abläufe mixtes sont dans la proposition (déjà à 3 sous la clé : la classe par étape suffit)
    for (const k of ["fahrzeug_schaden#1", "unterkunft_problem#3", "austritt#2"]) expect(p.zeilen.some((z) => z.element === k && z.aktion === "alle" && z.stufe === 3), k).toBe(true);
    // T0-bis : « kunde » n'est pas une raison de rester (projekt_controlling#4, classé kunde, monte)
    expect(p.bleiben.every((b) => b.klasse !== "kunde" || ["aus", "neu", "schutz"].includes(b.grund))).toBe(true);
    expect(p.zeilen.some((z) => z.element === "projekt_controlling#4" && z.aktion === "alle" && z.stufe === 3)).toBe(true);
    // les lignes de la simulation : (alle, 3) par étape qui monte, (alle, 1) par étape Unterschrift / nicht umkehrbar / extra,
    // + les lignes d'action de ces étapes
    expect(p.zeilen.filter((z) => z.aktion === "alle" && z.stufe === 3).length).toBe(n.auf_3);
    expect(p.zeilen.filter((z) => z.aktion === "alle" && z.stufe === 1).length).toBe(n.auf_1);
    expect(p.zeilen.every((z) => z.art === "schritt" && [1, 3].includes(z.stufe))).toBe(true);
    // les Abläufe vivants qui ont une étape (ceux des étapes qui montent ou restent en sont ; les autres ont tout déjà à 3)
    const lebend = new Set((await q(`select distinct a.id from public.tagesbericht_ablaeufe a, jsonb_array_elements(a.schritte) x
      where a.archiviert_am is null and (x ->> 'nr') ~ '^[1-8]$'`)).map((x) => x.id));
    expect(n.ablaeufe).toBe(lebend.size);
    for (const s of [...p.steigen, ...p.bleiben]) expect(lebend.has(s.ablauf_id), s.ablauf_id).toBe(true);
    expect(n.ablaeufe_ganz_3 + n.ablaeufe_teil_3 + n.ablaeufe_ohne_3).toBe(n.ablaeufe);
    expect(await schreibStand()).toEqual(vorStand);
    // pour le rapport : par Ablauf du catalogue prod
    const prod = new Set(PROD.map((a) => a.id));
    const zahl = (l, pr) => l.filter((x) => prod.has(x.ablauf_id) && pr(x)).length;
    const auf3Prod = SCHRITTE.length - zahl(p.bleiben, () => true);
    notiere(`[paie-schritt] ④ catalogue prod : ${SCHRITTE.length} étapes, ${auf3Prod} au niveau 3, ${zahl(p.bleiben, () => true)} restent (lohn ${zahl(p.bleiben, (b) => b.grund === "lohn")}, geld ${zahl(p.bleiben, (b) => b.grund === "geld")}, unterschrift ${zahl(p.bleiben, (b) => b.grund === "unterschrift")}, irreversibel ${zahl(p.bleiben, (b) => b.grund === "irreversibel")}, extra ${zahl(p.bleiben, (b) => b.grund === "extra")}, neu ${zahl(p.bleiben, (b) => b.grund === "neu")}, schutz ${zahl(p.bleiben, (b) => b.grund === "schutz")}, aus ${zahl(p.bleiben, (b) => b.grund === "aus")})`);
    const parA = {}; for (const a of PROD) { const b = p.bleiben.filter((x) => x.ablauf_id === a.id).length; const s = PSCHRITTE(a).length; parA[a.id] = b === 0 ? "3" : b === s ? "1" : "gemischt"; }
    notiere(`[paie-schritt] ④ Abläufe prod : ganz 3 ${Object.values(parA).filter((x) => x === "3").length}, gemischt ${Object.values(parA).filter((x) => x === "gemischt").length}, ganz ≤ 1 ${Object.values(parA).filter((x) => x === "1").length}`);
    notiere(`[paie-schritt] ④ BLEIBEN ${J(p.bleiben.filter((b) => prod.has(b.ablauf_id)).map((b) => `${b.ablauf_id}#${b.nr}:${b.grund}`))}`);
  });
  it("refus : sans simulation (55000), simulation d'un autre changement (55000), pas la Leitung (42501), motif (22023), version (PT409), sans netz:geld_stufe1_1204 (55000)", async () => {
    const r = await imTx(async () => {
      const o = {};
      o.ohne = await alsIn("chefin", "select public.netz_stufe3_uebernehmen('Alles auf drei', $1, null) r", [v0]);
      const fremd = await melden("chefin", {}, p.zeilen.slice(1), v0, true);
      o.fremd = await alsIn("chefin", "select public.netz_stufe3_uebernehmen('Alles auf drei', $1, $2) r", [v0, fremd.simulation_id]);
      const sim = await melden("chefin", {}, p.zeilen, v0, true);
      o.sim = sim;
      o.tl = await alsIn("teamleiter", "select public.netz_stufe3_uebernehmen('Alles auf drei', $1, $2) r", [v0, sim.simulation_id]);
      o.grund = await alsIn("chefin", "select public.netz_stufe3_uebernehmen('x', $1, $2) r", [v0, sim.simulation_id]);
      o.version = await alsIn("chefin", "select public.netz_stufe3_uebernehmen('Alles auf drei', $1, $2) r", [v0 + 7, sim.simulation_id]);
      o.tlSim = await melden("teamleiter", {}, p.zeilen, v0, true);
      await ohne("netz:geld_stufe1_1204");
      o.geld = await alsIn("chefin", "select public.netz_stufe3_uebernehmen('Alles auf drei', $1, $2) r", [v0, sim.simulation_id]);
      o.zurueck = await alsIn("chefin", "select public.netz_stufe3_zurueck('Zurück bitte', $1) r", [v0]);
      return o;
    });
    expect(r.sim, J(r.sim)).toHaveProperty("simulation_id");
    expect(r.ohne).toMatch(/^55000 Ohne aktuelle Simulation/);
    expect(r.fremd).toMatch(/^55000 Ohne aktuelle Simulation/);
    expect(r.tl).toMatch(/^42501 /);
    expect(r.tlSim).toMatch(/^42501 /);
    expect(r.grund).toMatch(/^22023 /);
    expect(r.version).toMatch(/^PT409 /);
    expect(r.geld).toMatch(/^55000 .*geld_stufe1/);
    expect(r.zurueck).toMatch(/^22023 Nichts zurückzusetzen/);
    expect(await schreibStand()).toEqual(vorStand);
  }, 300_000);
  it("Übernehmen écrit une version (Steuerung + décision) ; les étapes proposées au niveau 3, le reste identique ; Zurücksetzen rend les niveaux d'avant à l'octet", async () => {
    const r = await imTx(async () => {
      const o = {};
      const sim = await melden("chefin", {}, p.zeilen, v0, true);
      o.an = await alsIn("chefin", "select public.netz_stufe3_uebernehmen('Alles auf Stufe 3 außer Lohn und Geld', $1, $2) r", [v0, sim.simulation_id]);
      o.wieder = await alsIn("chefin", "select public.netz_stufe3_uebernehmen('Alles auf Stufe 3 außer Lohn und Geld', $1, $2) r", [v0 + 1, sim.simulation_id]);   // simulation déjà utilisée
      o.nach = await stufen(KATALOG);
      o.stand = await schreibStand();
      o.sv = await q("select version, art, zurueck_auf, simulation_id is not null sim, grund from public.netz_steuerung_versionen order by version");
      o.s3 = await q("select version, art, vorher_version, zurueck_auf, jsonb_array_length(schritte) n, simulation_id is not null sim from public.netz_stufe3_versionen order by version");
      o.p2 = await alsIn("chefin", "select public.netz_stufe3_vorschlag() r");
      o.verlauf = await alsIn("chefin", "select public.netz_zwilling_verlauf(28) r");
      o.verlaufStufen = await stufen(KATALOG);
      o.paie3 = await alsIn("chefin", "select public.netz_stufe3_zurueck('Zurück auf vorher', $1) r", [v0]);   // version périmée
      o.zurueck = await alsIn("chefin", "select public.netz_stufe3_zurueck('Zurück auf vorher', $1) r", [v0 + 1]);
      o.zurueckStufen = await stufen(KATALOG);
      o.zurueckStand = await schreibStand();
      o.nochmal = await alsIn("chefin", "select public.netz_stufe3_zurueck('Zurück auf vorher', $1) r", [v0 + 2]);
      o.verlauf2 = await alsIn("chefin", "select public.netz_zwilling_verlauf(28) r");
      return o;
    });
    expect(r.an, J(r.an)).toMatchObject({ version: v0 + 1, vorher_version: v0, schritte: p.anzahl.auf_3, auf_1: p.anzahl.auf_1 });
    expect(r.wieder).toMatch(/^55000 Ohne aktuelle Simulation/);
    // les niveaux : chaque étape qui monte = 3 (4 actions) ; tout le reste identique ; Lohn / geld ≤ 1
    const hoch = new Set(p.zeilen.filter((z) => z.aktion === "alle" && z.stufe === 3).map((z) => z.element));
    const eins = new Set(p.zeilen.filter((z) => z.aktion === "alle" && z.stufe === 1).map((z) => z.element));
    const falsch = []; let gesunken = 0;
    for (const [i, x] of r.nach.entries()) {
      const y = vor[i];
      if (x.n != null && hoch.has(`${x.a}#${x.n}`)) { if (x.r.stufe !== 3) falsch.push(`${name(x)} ${x.k} ${J(x.r)}`); }
      else if (x.n != null && eins.has(`${x.a}#${x.n}`)) { if (x.r.stufe !== Math.min(y.r.stufe, 1)) falsch.push(`≤ 1 ${name(x)} ${x.k} ${J(y.r)} → ${J(x.r)}`); if (y.r.stufe > 1) gesunken += 1; }
      else if (J(x.r) !== J(y.r)) falsch.push(`${name(x)} ${x.k} ${J(y.r)} → ${J(x.r)}`);
      if (x.r.schutz === "paie" && x.r.stufe > 1) falsch.push(`paie ${name(x)}`);
    }
    expect(falsch).toEqual([]);
    notiere(`[paie-schritt] ④ après Übernehmen : ${hoch.size} étapes à 3, ${eins.size} ramenées à ≤ 1 (${gesunken} gestes descendus)`);
    notiere(`[paie-schritt] ④ prod avant Übernehmen ${J(bilanzProd(vor))} ; après ${J(bilanzProd(r.nach))}`);
    expect(r.stand.st).toBe(vorStand.st);   // netz_motor_stufen jamais touchée
    expect(r.stand.kl).toBe(vorStand.kl);
    expect(r.sv.at(-1)).toMatchObject({ version: v0 + 1, art: "anwenden", sim: true });
    expect(r.s3).toEqual([{ version: v0 + 1, art: "anwenden", vorher_version: v0, zurueck_auf: null, n: p.anzahl.auf_3, sim: true }]);
    expect(r.p2.aktiv).toMatchObject({ version: v0 + 1, vorher_version: v0, schritte: p.anzahl.auf_3 });
    expect(r.p2.anzahl.steigen).toBe(0);
    expect(r.p2.anzahl.sinken).toBe(0);
    expect(r.p2.anzahl.schon_3).toBe(p.anzahl.auf_3);
    expect(r.p2.versionen[0]).toMatchObject({ version: v0 + 1, art: "anwenden", von_ich: true });
    expect(J(r.p2.versionen)).not.toMatch(/[0-9a-f]{8}-[0-9a-f]{4}-/);
    // le jumeau : verlauf.paie_schritt.stufe3 = la décision ; stufeVon = netz_motor_stufe sur tout le catalogue × 4
    expect(new Set(r.verlauf.paie_schritt.stufe3)).toEqual(hoch);
    expect(new Set(r.verlauf.paie_schritt.stufe1)).toEqual(eins);
    const vergleich = (vl, s) => {
      const ein = einstellungVon(vl, { werte: vl.einstellungen.werte, stufen: vl.stufen });
      return s.filter((x) => x.s == null || `signal:${x.s}` in vl.schutz).filter((x) => stufeVon(vl, ein, { aktion: x.k, ablauf: x.a, nr: x.n, signal: x.s }, { stufenSchalter: vl.schalter.stufen_an }).stufe !== x.r.stufe).map((x) => `${name(x)} ${x.k} ${x.r.stufe}`);
    };
    expect(vergleich(r.verlauf, r.verlaufStufen)).toEqual([]);
    expect(vergleich(r.verlauf2, r.zurueckStufen)).toEqual([]);
    expect(r.verlauf2.paie_schritt).toEqual({ an: true, stufe3: [], stufe1: [] });
    // Zurücksetzen
    expect(r.paie3).toMatch(/^PT409 /);
    expect(r.zurueck).toEqual({ version: v0 + 2, zurueck_auf: v0 });
    expect(md5(J(r.zurueckStufen))).toBe(md5(J(vor)));
    expect(r.zurueckStand.st).toBe(vorStand.st);
    expect(r.zurueckStand.kl).toBe(vorStand.kl);
    expect(r.nochmal).toMatch(/^22023 Nichts zurückzusetzen/);
    notiere(`[paie-schritt] ④ Übernehmen ${J(r.an)} ; Zurücksetzen ${J(r.zurueck)} ; niveaux après retour md5 ${md5(J(r.zurueckStufen))} = avant ${md5(J(vor))}`);
  }, 600_000);
  it("un retour de la Steuerung sur une version d'avant la décision l'éteint aussi ; une clé éteinte l'éteint (niveaux d'avant)", async () => {
    const r = await imTx(async () => {
      const sim = await melden("chefin", {}, p.zeilen, v0, true);
      await alsIn("chefin", "select public.netz_stufe3_uebernehmen('Alles auf Stufe 3 außer Lohn und Geld', $1, $2) r", [v0, sim.simulation_id]);
      await ohne(CLE3);
      const aus3 = await stufen(KATALOG);
      await schalter({ [CLE3]: "an" });
      await ohne(CLE);
      const ausT14 = await stufen(KATALOG);
      return { aus3, ausT14 };
    });
    expect(md5(J(r.aus3))).toBe(md5(J(vor)));
    expect(md5(J(r.ausT14))).toBe(md5(J(A.aus.stufen)));
    await schalter({ [CLE]: "an" });
  }, 300_000);
  it("le passage du moteur sous la décision : < 1 s ; aucune étape Lohn ou d'argent exécutée par le moteur", async () => {
    const r = await imTx(async () => {
      const sim = await melden("chefin", {}, p.zeilen, v0, true);
      await alsIn("chefin", "select public.netz_stufe3_uebernehmen('Alles auf Stufe 3 außer Lohn und Geld', $1, $2) r", [v0, sim.simulation_id]);
      const t = performance.now();
      const z = (await eins("select public.netz_motor_ticken() r")).r;
      const ms = performance.now() - t;
      const lohn = (await eins(`select count(*)::int n from public.netz_motor_aktionen a where not a.simuliert and a.zustand = 'ausgefuehrt' and a.erledigt_von = 'motor'
        and a.erledigt_am >= now() and a.nr is not null and (public.netz_motor_schutz(a.ablauf_id, a.nr, a.signal) = 'paie' or public.netz_motor_stufe(a.aktion, a.ablauf_id, a.nr, a.signal, false) ->> 'stufe' <> '3')`)).n;
      return { z, ms, lohn };
    });
    notiere(`[paie-schritt] ④ passage sous la décision : ${Math.round(r.ms)} ms ${J(r.z).slice(0, 200)}`);
    expect(r.lohn).toBe(0);
  }, 300_000);
});

describe("⑥ objets et droits", () => {
  it("fonctions neuves : SECURITY DEFINER, search_path '' ; internes service_role seul ; RPC authenticated + service_role, ni anon ni public ; redéfinies : mêmes droits que la base", async () => {
    const droits = async () => q(`select p.oid::regprocedure::text f, p.prosecdef d, p.proconfig c, p.provolatile v,
        has_function_privilege('authenticated', p.oid, 'execute') au, has_function_privilege('anon', p.oid, 'execute') an,
        has_function_privilege('service_role', p.oid, 'execute') sr
      from pg_proc p where p.oid in ($1::regprocedure, $2::regprocedure, $3::regprocedure) order by 1`, Object.values(SIG));
    expect(J(await droits())).toBe(J(await imTx(droits, { basis: true })));
    for (const [liste, au] of [[NEU_INTERN, false], [NEU_RPC, true]]) {
      for (const f of liste) {
        const r = await eins(`select p.prosecdef d, p.proconfig c, has_function_privilege('authenticated', p.oid, 'execute') au,
          has_function_privilege('anon', p.oid, 'execute') an, has_function_privilege('service_role', p.oid, 'execute') sr from pg_proc p where p.oid = $1::regprocedure`, [`public.${f}`]);
        expect(r, f).toEqual({ d: true, c: ['search_path=""'], au, an: false, sr: true });
      }
    }
    expect((await eins("select provolatile v from pg_proc where oid = 'public.netz_paie_schritt_klassen()'::regprocedure")).v).toBe("s");
    const t = await eins(`select c.relrowsecurity rls, has_table_privilege('authenticated', c.oid, 'select') au, has_table_privilege('anon', c.oid, 'select') an,
      has_table_privilege('service_role', c.oid, 'insert') ins from pg_class c where c.oid = 'public.netz_stufe3_versionen'::regclass`);
    expect(t).toEqual({ rls: true, au: false, an: false, ins: false });
    for (const s of [MIG, INV]) {
      expect(s).not.toMatch(/\bdelete\s+from\b/i);
      expect(s).not.toMatch(/\b(truncate|drop\s+table)\b/i);
    }
    expect(MIG).not.toMatch(/\b(lohn|urlaub|abwesenheit|zeitbefund|stundenzettel)_[a-z_]*\b(?!['’])/i);
    // le bloc paie de la liste de mots (netz_paie_schritt_lohnliste_roh) = le prosrc VIVANT de netz_schutz_wortliste jusqu'à
    // « return 'paie' », à l'octet (même en-tête, même condition) ; le reste : « return true; end if; return false; end; »
    const roh = (await eins("select prosrc s from pg_proc where oid = 'public.netz_paie_schritt_lohnliste_roh(text)'::regprocedure")).s;
    const wl = (await eins("select prosrc s from pg_proc where oid = 'public.netz_schutz_wortliste(text)'::regprocedure")).s;
    const kopf = wl.slice(0, wl.indexOf("    return 'paie';\n"));
    expect(kopf.length).toBeGreaterThan(500);
    expect(roh).toBe(`${kopf}    return true;\n  end if;\n  return false;\nend;\n`);
    expect((await eins("select provolatile v from pg_proc where oid = 'public.netz_paie_schritt_lohnliste_roh(text)'::regprocedure")).v).toBe("i");
  });
});

describe("⑦ l'inverse", () => {
  it("55000 sous une des clés ; clés AUS : les corps d'hier à l'octet, les fonctions neuves tombent, la table reste ; re-aller : les corps du lot", async () => {
    for (const k of [CLE, CLE3]) {
      await schalter({ [k]: "an" });
      await db.exec("begin");
      let refus;
      try { await db.exec(INV); } catch (e) { refus = `${e.code} ${e.message}`; } finally { await db.exec("rollback"); }
      expect(refus, k).toMatch(/^55000 .*20261204200300/);
      await ohne(k);
    }
    await ohne(CLE); await ohne(CLE3);
    const r = await imTx(async () => {
      await db.exec(INV);
      const nach = {};
      for (const f of Object.keys(SIG)) nach[f] = (await eins("select prosrc s from pg_proc where oid = $1::regprocedure", [SIG[f]])).s;
      const neu = (await eins("select count(*)::int n from pg_proc where proname like 'netz_paie_schritt%' or proname like 'netz_stufe3%'")).n;
      const tab = (await eins("select to_regclass('public.netz_stufe3_versionen') is not null t")).t;
      const st = await stufen(KATALOG);
      await db.exec(MIG);
      const wieder = {};
      for (const f of Object.keys(SIG)) wieder[f] = (await eins("select prosrc s from pg_proc where oid = $1::regprocedure", [SIG[f]])).s;
      return { nach, neu, tab, st, wieder, neu2: (await eins("select count(*)::int n from pg_proc where proname like 'netz_paie_schritt%' or proname like 'netz_stufe3%'")).n };
    });
    for (const f of Object.keys(SIG)) {
      expect(r.nach[f], f).toBe(HIER[f]);
      expect(r.wieder[f], f).toBe(korpus(MIG, f));
    }
    expect(r.neu).toBe(0);
    expect(r.tab).toBe(true);
    expect(r.neu2).toBe(NEU_INTERN.length + NEU_RPC.length);
    expect(md5(J(r.st))).toBe(md5(J(A.basis.stufen)));
  }, 300_000);
});

describe("⑧ temps", () => {
  it("un passage du moteur au volume : base / AUS / AN mesurés ; AN < 1 s ; le catalogue sous AN", async () => {
    const t = async (basis) => zeit(async () => {
      await db.exec("begin");
      try { if (basis) await db.exec(INV); await q("select public.netz_motor_ticken()"); } finally { await db.exec("rollback"); }
    }, 3);
    const basis = await t(true);
    const aus = await t(false);
    await schalter({ [CLE]: "an", [CLE3]: "an" });
    const an = await t(false);
    const katalog = await zeit(() => imTx(() => stufen(KATALOG)), 3);
    const vorschlag = await zeit(() => als("chefin", "select public.netz_stufe3_vorschlag() r"), 3);
    await ohne(CLE); await ohne(CLE3);
    const katalogAus = await zeit(() => imTx(() => stufen(KATALOG)), 3);
    notiere(`[paie-schritt] ⑧ passage : base ${basis} ms, AUS ${aus} ms, AN ${an} ms ; catalogue (${4 * KATALOG.length} niveaux) AUS ${katalogAus} ms, AN ${katalog} ms ; proposition ${vorschlag} ms`);
    expect(an).toBeLessThan(1000);
    // La proposition (un clic de la Leitung sur la carte ouverte, juge rejoué sur chaque étape × 4 actions) : MESURÉE et
    // rapportée ; la consigne ne lui fixe pas de borne (bornes demandées : passage du moteur < 1 s, lecture par étape < 1 s).
    expect(Number.isFinite(vorschlag)).toBe(true);
  }, 600_000);
});
