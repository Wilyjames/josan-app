// ============================================================
//  M10-A3 (04.12) — lot T14 : 20261204200300 LA PAIE CLASSÉE PAR ÉTAPE (clé netz:paie_schritt_1204, AUS)
//  et 20261204200310 « KUNDE » NON PLAFONNÉ (clé à part netz:kunde_stufe3_1204, AUS ; question à la propriétaire).
//  Décision de la propriétaire (04.12) : « Paie classée PAR ÉTAPE ; seules les étapes Lohn restent au niveau 1. » ;
//  « L'argent reste ≤ 1 » (lot T0). Monde : toutes les migrations + le modèle prod (fixture du 28.11, 48 Abläufe,
//  227 étapes ; ids, noms, titres — aucune personne, aucune donnée de paie). La BASE = les trois inverses du lot joués
//  dans une transaction annulée.
//   ① AUS : classes du juge et niveaux du catalogue (× 4 actions) = la base, AVANT et APRÈS les décisions du 02.12 (md5) ;
//      « aus », « AN », « true » = AUS ; prosrc sans « -- lot T14 » = les corps de départ (000520 ; 200000)
//   ② AN : chaque étape Lohn de l'analyse Verteilung (31) reste paie ; les autres étapes des Abläufe « paie » ne le sont
//      plus ; le geste d'Ablauf (nr nul) inchangé ; étape ajoutée = « neu » ; doute (nr en double) = le juge d'hier ;
//      la clé lue UNE fois par instruction ; le jumeau (verlauf.schutz) suit le juge
//   ③ kunde : AUS = T0 à l'octet ; AN = seul « kunde » sans argent monte, l'argent reste ≤ 1
//   ④ la RPC de lecture netz_paie_schritt_klassen : 55000 / 42501 / forme, sans nom ni titre
//   ⑤ objets et droits ; ⑥ inverses : 55000 sous la clé, corps de départ à l'octet, re-aller
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import crypto from "node:crypto";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";

const J = (x) => JSON.stringify(x);
const CLE = "netz:paie_schritt_1204";
const KCLE = "netz:kunde_stufe3_1204";
const GCLE = "netz:geld_stufe1_1204";
const lies = (p) => fs.readFileSync(path.join(process.cwd(), p), "utf8");
const MIG = lies("supabase/migrations/20261204200300_netz_paie_schritt.sql");
const MIGK = lies("supabase/migrations/20261204200310_netz_kunde_stufe3.sql");
const INV = lies("supabase/rollback/20261204200300_netz_paie_schritt_inverse.sql");
const INVK = lies("supabase/rollback/20261204200310_netz_kunde_stufe3_inverse.sql");
const INVV = lies("supabase/rollback/20261204200320_netz_stufe3_vorschlag_inverse.sql");
// M40-W2 (06.12) : 20261206110300 redéfinit netz_kunde_stufe3_geld et netz_geld_stufe1_verlauf APRÈS ce lot (lignes « -- W2 1206 »,
// sous la clé kunde seulement) : son inverse ouvre la chaîne de la BASE (ordre inverse strict de la pose). Ajout de liste.
const INVW2 = lies("supabase/rollback/20261206110300_netz_kunde_stufe3_rechnung_inverse.sql");
const md5 = (s) => crypto.createHash("md5").update(s).digest("hex");
const korpus = (s, name) => { const i = s.indexOf(`create or replace function public.${name}(`); const a = s.indexOf("as $$", i) + 5; return s.slice(a, s.indexOf("$$;", a)); };
const ohneT14 = (s) => s.split("\n").filter((l) => !l.includes("-- lot T14") && !l.includes("-- W2 1206")).join("\n");   // M40-W2 (06.12) : et les lignes de 20261206110300, posée après
const START = {
  netz_motor_schutz: korpus(lies("supabase/migrations/20261202000520_netz_echt_alles.sql"), "netz_motor_schutz"),
  netz_motor_stufe: korpus(lies("supabase/migrations/20261204200000_netz_geld_stufe1.sql"), "netz_motor_stufe"),
  netz_geld_stufe1_verlauf: korpus(lies("supabase/migrations/20261204200000_netz_geld_stufe1.sql"), "netz_geld_stufe1_verlauf"),
};
const SIG = { netz_motor_schutz: "public.netz_motor_schutz(text,integer,text)",
  netz_motor_stufe: "public.netz_motor_stufe(text,text,integer,text,boolean)", netz_geld_stufe1_verlauf: "public.netz_geld_stufe1_verlauf(text)" };
const NEU = ["netz_paie_schritt_an()", "netz_paie_schritt_tx()", "netz_paie_schritt_lohn(text,integer,text,jsonb)", "netz_paie_schritt_wort(integer,text,jsonb)",
  "netz_paie_schritt_klasse(text,integer,text)", "netz_paie_schritt_leitung(text)", "netz_kunde_stufe3_an()", "netz_kunde_stufe3_tx()", "netz_kunde_stufe3_geldwort(text)",
  "netz_kunde_stufe3_geld(text,integer,text,text)"];
const AKT = ["starten", "schliessen", "weitergeben", "erinnern"];
const PROD = JSON.parse(lies("src/lib/zwilling/__tests__/fixtures/ablaeufe-prod-20261128-schutz.json")).ablaeufe;
const PSCHRITTE = (a) => a.schritte.map((s, i) => ({ nr: s.nr ?? i + 1, funktion_id: s.funktion_id ?? s[0], titel: s.titel ?? s[1], frist_werktage: 1 }));
const ELEMENTE = PROD.flatMap((a) => [{ a: a.id, n: null, s: null }, ...PSCHRITTE(a).map((s) => ({ a: a.id, n: s.nr, s: null }))]);
// les 31 étapes Lohn de l'analyse Verteilung (VERTEILUNG-VORSCHLAG-1204.json, « classe d'étape paie ou fonction personal_lohn »)
const LOHN_VERTEILUNG = ["abwesenheit_ersatz#1", "abwesenheit_ersatz#4", "arbeitsunfall#5", "auslagen#3", "austritt#1", "austritt#7", "austritt#8",
  "fahrzeug_schaden#5", "material_verlust#4", "monatsabschluss_lohn#1", "monatsabschluss_lohn#2", "monatsabschluss_lohn#3", "monatsabschluss_lohn#4",
  "monatsabschluss_lohn#5", "monatsabschluss_lohn#6", "monatsabschluss_lohn#7", "neueinstellung#1", "neueinstellung#2", "neueinstellung#3",
  "projekt_controlling#2", "strafzettel#5", "tank_beleg_fehlt#3", "tank_beleg_fehlt#4", "unterkunft_problem#5", "urlaub_antrag#1", "urlaub_antrag#2",
  "urlaub_antrag#3", "urlaub_antrag#4", "vorschuss#1", "vorschuss#2", "vorschuss#3"];
const KEYS = { "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:netz": "an", "netz:motor_1201": "an",
  "netz:stufen_1201": "an", "netz:zwilling_verlauf_1201": "an", "netz:echtbetrieb_freigabe": "an", "netz:steuerung_1201": "an",
  "netz:schutz_erweitert_1202": "an", "netz:echt_anwenden_1202": "an" };
const notiere = (z) => { console.log(z); if (process.env.NETZ_PERF_MESSUNG) fs.appendFileSync(process.env.NETZ_PERF_MESSUNG, z + "\n"); };

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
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
const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
const ohne = (k) => q("update public.app_config set value = value - $1 where key = 'read_from'", [k]);
const BASIS = [INVW2, INVV, INVK, INV];   // M40-W2 (06.12) : 20261206110300⁻¹ d'abord
async function imTx(fn, { basis = false } = {}) {
  await db.exec("begin");
  try {
    if (basis) for (const s of BASIS) await db.exec(s);
    return await fn();
  } finally { await db.exec("rollback"); }
}
let SIGNALE = [];
let KATALOG = [];
/** classes du juge et niveaux (× 4 actions) du catalogue, en UNE instruction chacun */
const schutz = async (el = KATALOG) => (await eins(`select coalesce(jsonb_agg(jsonb_build_object('a', e.a, 'n', e.n, 's', e.s,
    'c', public.netz_motor_schutz(e.a, e.n, e.s)) order by e.o), '[]'::jsonb) r from jsonb_to_recordset($1::jsonb) e(a text, n int, s text, o int)`,
[J(el.map((x, i) => ({ ...x, o: i })))])).r;
const stufen = async (el = KATALOG) => (await eins(`select coalesce(jsonb_agg(jsonb_build_object('a', e.a, 'n', e.n, 's', e.s, 'k', k.k,
    'r', public.netz_motor_stufe(k.k, e.a, e.n, e.s, false)) order by e.o, k.o), '[]'::jsonb) r
  from jsonb_to_recordset($1::jsonb) e(a text, n int, s text, o int) cross join unnest($2::text[]) with ordinality k(k, o)`,
[J(el.map((x, i) => ({ ...x, o: i }))), AKT])).r;
const lesen = async ({ basis = false } = {}) => ({ schutz: await imTx(() => schutz(), { basis }), stufen: await imTx(() => stufen(), { basis }) });
const name = (x) => (x.s ? `signal ${x.s}` : x.n == null ? `Ablauf ${x.a}` : `${x.a}#${x.n}`);
const A = {};

beforeAll(async () => {
  db = await weltAufbauen({ ohne: ["20261213120000_zwilling_alle_sinne.sql", "20261213122000_rouge_t4_alle_sinne_einmal.sql", "20261214120100_autopilot_netz.sql", "20261214120500_autopilot_glocken.sql", "20261214120600_autopilot_je_bereich.sql", "20261214121000_netz_schutz_einmal.sql", "20261215121500_chiffres_regler_autopilot_einmal.sql"] });   // rouge-t4 (13.12) : 120000 (Z1 fix 4) et 122000 reposent netz_motor_stufe APRÈS le lot T14 (et 122000 netz_schutz_cache) ; ce banc juge T14 contre ses corps de départ — la base est sans elles (ajout de liste ; leurs corps sont jugés par rouge-t4-alle-sinne-einmal-pglite)
  await schalter(KEYS);
  for (const a of PROD) {
    await q("insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values ($1, $2, 1, $3::jsonb) on conflict do nothing", [a.id, a.name, J(PSCHRITTE(a))]);
  }
  SIGNALE = (await q("select element from public.netz_schutz_klassen where art = 'signal' and element !~ '[0-9A-Fa-f]{8}' order by element")).map((x) => x.element);
  KATALOG = [...ELEMENTE, ...SIGNALE.map((s) => ({ a: null, n: null, s }))];
  A.vor = { aus: await lesen(), basis: await lesen({ basis: true }) };
  await schalter({ [CLE]: "an" });
  A.vorAn = await lesen();
  await ohne(CLE);
  A.echt = (await eins("select public.netz_echt_anwenden() r")).r;
  await schalter({ "netz:echt_alles_1202": "an" });
  A.alles = (await eins("select public.netz_echt_alles_anwenden() r")).r;
  SIGNALE = (await q("select element from public.netz_schutz_klassen where art = 'signal' and element !~ '[0-9A-Fa-f]{8}' order by element")).map((x) => x.element);
  KATALOG = [...ELEMENTE, ...SIGNALE.map((s) => ({ a: null, n: null, s }))];
  A.nach = { aus: await lesen(), basis: await lesen({ basis: true }) };
  A.worte = {};
  for (const w of ["aus", "AN", "true"]) { await schalter({ [CLE]: w, [KCLE]: w }); A.worte[w] = await lesen(); }
  await ohne(CLE); await ohne(KCLE);
  notiere(`[paie-schritt] catalogue ${KATALOG.length} éléments (${ELEMENTE.length} + ${SIGNALE.length} signaux)`);
}, 1_800_000);
afterAll(async () => { await db?.close(); });

describe("① AUS : le juge et le moteur d'hier à l'octet", () => {
  it("les décisions du 02.12 sont appliquées dans ce monde", () => {
    expect(A.echt, J(A.echt)).toMatchObject({ schon_angewendet: false });
    expect(A.alles, J(A.alles)).toMatchObject({ in_kraft: true });
  });
  it("classes et niveaux du catalogue : md5 = la base, avant ET après les décisions ; « aus », « AN », « true » = AUS", () => {
    for (const k of ["vor", "nach"]) {
      expect(A[k].aus.stufen.length).toBe(4 * A[k].aus.schutz.length);
      expect(md5(J(A[k].aus.schutz)), k).toBe(md5(J(A[k].basis.schutz)));
      expect(md5(J(A[k].aus.stufen)), k).toBe(md5(J(A[k].basis.stufen)));
      notiere(`[paie-schritt] ① ${k} décisions : md5 classes ${md5(J(A[k].aus.schutz))} · niveaux ${md5(J(A[k].aus.stufen))} = base`);
    }
    for (const w of ["aus", "AN", "true"]) {
      expect(md5(J(A.worte[w].schutz)), w).toBe(md5(J(A.nach.basis.schutz)));
      expect(md5(J(A.worte[w].stufen)), w).toBe(md5(J(A.nach.basis.stufen)));
    }
  });
  it("prosrc sans les lignes « -- lot T14 » = les corps de départ (000520 ; 200000)", async () => {
    for (const f of Object.keys(SIG)) {
      const s = (await eins("select prosrc s from pg_proc where oid = $1::regprocedure", [SIG[f]])).s;
      expect(ohneT14(s), f).toBe(START[f]);
      expect(s.split("\n").filter((l) => l.includes("-- lot T14")).length, f).toBeGreaterThan(0);
    }
  });
});

describe("② AN : la paie PAR ÉTAPE", () => {
  it("avant la décision « tous les Abläufe » : AN = AUS (rien ne change)", () => {
    expect(md5(J(A.vorAn.schutz))).toBe(md5(J(A.vor.aus.schutz)));
    expect(md5(J(A.vorAn.stufen))).toBe(md5(J(A.vor.aus.stufen)));
  });
  it("clé T0 AUS : la clé T14 seule n'a AUCUN effet (une étape d'argent libérée monterait à 3)", async () => {
    await schalter({ [CLE]: "an" });
    const r = await lesen();
    await ohne(CLE);
    expect(md5(J(r.schutz))).toBe(md5(J(A.nach.basis.schutz)));
    expect(md5(J(r.stufen))).toBe(md5(J(A.nach.basis.stufen)));
  }, 600_000);
  it("chaque étape Lohn de l'analyse reste paie (≤ 1) ; les autres étapes des Abläufe paie ne le sont plus ; le geste d'Ablauf inchangé ; l'argent ≤ 1", async () => {
    await schalter({ [GCLE]: "an" });
    const t0 = await imTx(() => stufen());
    await schalter({ [CLE]: "an" });
    const an = await imTx(() => schutz());
    const st = await imTx(() => stufen());
    const lese = (await imTx(async () => { await schutz(); return (await eins("select current_setting('josan.netz_paie_schritt_lesungen', true) r")).r; }));
    await ohne(CLE); await ohne(GCLE);
    const aus = A.nach.aus.schutz;
    const ids = new Set(PROD.map((a) => a.id));
    const lohnRef = LOHN_VERTEILUNG.filter((x) => ids.has(x.split("#")[0]));
    const paieAn = new Set(an.filter((x) => x.n != null && x.c === "paie").map((x) => `${x.a}#${x.n}`));
    const paieAus = new Set(aus.filter((x) => x.n != null && x.c === "paie").map((x) => `${x.a}#${x.n}`));
    const fehlt = lohnRef.filter((x) => !paieAn.has(x));
    const mehr = [...paieAn].filter((x) => !lohnRef.includes(x));
    notiere(`[paie-schritt] ② étapes paie : AUS ${paieAus.size} · AN ${paieAn.size} · Lohn de l'analyse (dans la fixture) ${lohnRef.length} ; en plus de l'analyse : ${mehr.join(" ") || "—"}`);
    expect(fehlt, "une étape Lohn de l'analyse n'est plus paie").toEqual([]);
    // plus strict que l'analyse (jamais moins) : material_verlust#5 (« Materialbestellung für den Ersatz auslösen ») porte dans ce
    // monde la classe d'étape paie de l'Einstufung automatique ; l'analyse la met aussi au niveau 1 (« même logique que
    // materialbestellung#2 ») — elle reste ≤ 1 ; à revoir par la Leitung dans l'Einstufung (question)
    expect(mehr, "étapes paie AN hors de l'analyse Verteilung").toEqual(["material_verlust#5"]);
    for (const x of paieAn) expect(paieAus.has(x), x).toBe(true);   // AN ne crée jamais une paie neuve
    expect(paieAn.size).toBeLessThan(paieAus.size);
    // le geste d'Ablauf (nr nul) et le signal seul : inchangés
    const kopf = (l) => l.filter((x) => x.n == null).map((x) => `${name(x)}=${x.c}`);
    expect(kopf(an)).toEqual(kopf(aus));
    // une étape qui n'est pas Lohn ne change QUE de paie vers sa propre classe ; aucune autre étape ne bouge
    for (let i = 0; i < an.length; i++) if (an[i].c !== aus[i].c) expect(aus[i].c, name(an[i])).toBe("paie");
    // niveaux : une étape Lohn ≤ 1 ; abwesenheit_ersatz #2/#3 peuvent monter (paie → plus paie)
    const w = (a, n) => st.find((x) => x.a === a && x.n === n && x.k === "weitergeben").r;
    for (const x of lohnRef) { const [a, n] = x.split("#"); expect(w(a, +n).stufe, x).toBeLessThanOrEqual(1); }
    expect(an.find((x) => x.a === "abwesenheit_ersatz" && x.n === 2).c).not.toBe("paie");
    expect(an.find((x) => x.a === "abwesenheit_ersatz" && x.n === 1).c).toBe("paie");
    expect(Number(lese)).toBe(1);
    // l'argent ≤ 1 : chaque geste jugé geld / kunde (T0) reste ≤ 1 ; ce qui monte n'était plafonné QUE par la paie
    const klasse = new Map(an.map((x) => [name(x), x.c]));
    for (let i = 0; i < st.length; i++) {
      if (["geld", "kunde"].includes(klasse.get(name(st[i])))) expect(st[i].r.stufe, `${name(st[i])} ${st[i].k}`).toBeLessThanOrEqual(1);
      if (st[i].r.stufe !== t0[i].r.stufe) expect(aus.find((x) => name(x) === name(st[i])).c, name(st[i])).toBe("paie");
    }
    const zaehl = (l) => l.filter((x) => x.n != null && x.k === "weitergeben" && x.r.stufe >= 3).length;
    notiere(`[paie-schritt] ② étapes au niveau 3 (weitergeben) : AUS ${zaehl(A.nach.aus.stufen)} · clé T0 seule ${zaehl(t0)} → T0 + paie par étape ${zaehl(st)} ; lectures de la clé par instruction : ${lese}`);
  }, 600_000);
  it("étape ajoutée = « neu » ; nr en double = le juge d'hier ; le jumeau (verlauf.schutz) suit le juge", async () => {
    await schalter({ [CLE]: "an", [GCLE]: "an" });
    const r = await imTx(async () => {
      await q(`update public.tagesbericht_ablaeufe set schritte = schritte || '[{"nr": 8, "funktion_id": "verwaltung", "titel": "Banc T14 neu"}]'::jsonb where id = 'abwesenheit_ersatz'`);
      const neu = (await eins("select public.netz_motor_schutz('abwesenheit_ersatz', 8, null) r")).r;
      await q(`update public.tagesbericht_ablaeufe set schritte = schritte || jsonb_build_array(schritte -> 1) where id = 'strafzettel'`);
      const doppelt = (await eins("select public.netz_motor_schutz('strafzettel', 2, null) r")).r;
      const lohn = (await eins("select public.netz_paie_schritt_lohn('strafzettel', 2, null, (select schritte from public.tagesbericht_ablaeufe where id = 'strafzettel')) r")).r;
      return { neu, doppelt, lohn };
    });
    const vl = await als("chefin", "select public.netz_zwilling_verlauf(28) r");
    const aus = await imTx(async () => { await ohne(CLE); return (await eins("select public.netz_motor_schutz('strafzettel', 2, null) r")).r; });
    await ohne(CLE); await ohne(GCLE);
    expect(r.neu).toBe("neu");
    expect(r.lohn).toBe(null);
    expect(r.doppelt).toBe(aus);
    expect(typeof vl, String(vl)).toBe("object");
    const an = await imTx(async () => { await schalter({ [CLE]: "an", [GCLE]: "an" }); return schutz(ELEMENTE.filter((x) => x.n != null)); });
    const fehl = an.filter((x) => `schritt:${x.a}#${x.n}` in vl.schutz && vl.schutz[`schritt:${x.a}#${x.n}`] !== x.c).map(name);
    expect(fehl).toEqual([]);
    expect(Object.keys(vl.schutz).filter((k) => k.startsWith("schritt:")).length).toBeGreaterThan(100);
  }, 600_000);
});

describe("③ kunde : clé à part", () => {
  it("clé T0 AN, kunde AUS = T0 à l'octet ; kunde AN : seul « kunde » sans argent monte, l'argent reste ≤ 1", async () => {
    await schalter({ [GCLE]: "an" });
    const t0 = await imTx(() => stufen(), { basis: false });
    const t0b = await imTx(async () => { await db.exec(INVV); await db.exec(INVK); return stufen(); });
    const vT0 = await imTx(async () => (await eins("select public.netz_geld_stufe1_verlauf('s') r")).r);
    await schalter({ [KCLE]: "an" });
    const kn = await imTx(() => stufen());
    const kl = await imTx(() => schutz());
    const vK = await imTx(async () => (await eins("select public.netz_geld_stufe1_verlauf('s') r")).r);
    const wort = (await eins(`select jsonb_build_object('bezahlen', public.netz_kunde_stufe3_geldwort('Rechnung bezahlen'),
      'mahnung', public.netz_kunde_stufe3_geldwort('Mahnung und Zahlung prüfen'), 'angebot', public.netz_kunde_stufe3_geldwort('Angebot an den Kunden schicken')) r`)).r;
    await ohne(KCLE); await ohne(GCLE);
    expect(md5(J(t0))).toBe(md5(J(t0b)));
    expect(vT0.geld_stufe1 ? vT0.geld_stufe1.kunde_frei : undefined).toBeUndefined();
    expect(vK.geld_stufe1).toMatchObject({ an: true, kunde_frei: true });
    expect(wort).toEqual({ bezahlen: true, mahnung: true, angebot: false });
    const klasse = new Map(kl.map((x) => [name(x), x.c]));
    const hoch = [];
    for (let i = 0; i < kn.length; i++) {
      if (kn[i].r.stufe === t0[i].r.stufe) continue;
      hoch.push(`${name(kn[i])} ${kn[i].k} ${t0[i].r.stufe}→${kn[i].r.stufe}`);
      expect(kn[i].r.stufe, name(kn[i])).toBeGreaterThan(t0[i].r.stufe);   // la clé kunde ne fait que relâcher le plafond T0
      expect(t0[i].r.stufe, name(kn[i])).toBeLessThanOrEqual(1);
      expect(["geld", "paie", "neu"]).not.toContain(klasse.get(name(kn[i])));
    }
    notiere(`[paie-schritt] ③ kunde AN : ${hoch.length} niveaux relâchés (${hoch.slice(0, 6).join(" ; ")}${hoch.length > 6 ? " …" : ""})`);
    // un geste jugé « geld » reste ≤ 1
    for (const x of kn) if (klasse.get(name(x)) === "geld") expect(x.r.stufe, name(x)).toBeLessThanOrEqual(1);
  }, 600_000);
});

describe("④ la RPC de lecture netz_paie_schritt_klassen", () => {
  it("55000 clé AUS ; 42501 hors Leitung ; Leitung : ids, numéros, classes — jamais un nom ni un titre", async () => {
    expect(await als("chefin", "select public.netz_paie_schritt_klassen() r")).toMatch(/^55000 /);
    await schalter({ [CLE]: "an" });
    expect(await als("ma", "select public.netz_paie_schritt_klassen() r")).toMatch(/^42501 /);
    expect(await als("chefin", "select public.netz_paie_schritt_klassen() r")).toMatchObject({ an: true, in_kraft: false });
    await schalter({ [GCLE]: "an" });
    const r = await als("chefin", "select public.netz_paie_schritt_klassen() r");
    await ohne(CLE); await ohne(GCLE);
    expect(typeof r, String(r)).toBe("object");
    expect(r).toMatchObject({ an: true, in_kraft: true });
    expect(r.ablaeufe.length).toBe(PROD.length);
    const t = J(r);
    for (const a of PROD) {
      expect(t.includes(a.name), a.id).toBe(false);
      for (const s of PSCHRITTE(a)) expect(t.includes(`"${s.titel}"`), `${a.id}#${s.nr}`).toBe(false);
    }
    const ae = r.ablaeufe.find((x) => x.ablauf === "abwesenheit_ersatz");
    expect(ae.schritte.find((s) => s.nr === 1).klasse).toBe("paie");
    expect(ae.schritte.find((s) => s.nr === 2).klasse).not.toBe("paie");
  }, 300_000);
});

describe("⑤ objets et droits", () => {
  it("fonctions neuves : SECURITY DEFINER, search_path '', service_role seul ; fonctions redéfinies : mêmes droits que la base", async () => {
    const droits = async () => q(`select p.oid::regprocedure::text f, p.prosecdef d, p.proconfig c, p.provolatile v,
        has_function_privilege('authenticated', p.oid, 'execute') au, has_function_privilege('anon', p.oid, 'execute') an,
        has_function_privilege('service_role', p.oid, 'execute') sr from pg_proc p where p.oid = any ($1::regprocedure[]) order by 1`, [Object.values(SIG)]);
    expect(J(await droits())).toBe(J(await imTx(droits, { basis: true })));
    for (const f of NEU) {
      const r = await eins(`select p.prosecdef d, p.proconfig c, has_function_privilege('authenticated', p.oid, 'execute') au,
        has_function_privilege('anon', p.oid, 'execute') an, has_function_privilege('service_role', p.oid, 'execute') sr from pg_proc p where p.oid = $1::regprocedure`, [`public.${f}`]);
      expect(r, f).toEqual({ d: true, c: ['search_path=""'], au: false, an: false, sr: true });
    }
    const k = await eins(`select p.prosecdef d, p.proconfig c, has_function_privilege('authenticated', p.oid, 'execute') au,
      has_function_privilege('anon', p.oid, 'execute') an from pg_proc p where p.oid = 'public.netz_paie_schritt_klassen()'::regprocedure`);
    expect(k).toEqual({ d: true, c: ['search_path=""'], au: true, an: false });
    for (const t of [MIG, MIGK, INV, INVK]) {
      expect(t).not.toMatch(/\bdelete\s+from\b/i);
      expect(t).not.toMatch(/\b(truncate|drop\s+table)\b/i);
    }
    for (const t of [MIG, MIGK]) expect(t).not.toMatch(/public\.(lohn|urlaub|abwesenheit|zeitbefund|stundenzettel)[a-z_]*\b/i);
  });
});

describe("⑥ les inverses", () => {
  it("55000 sous la clé ; clé AUS : corps de départ à l'octet, fonctions neuves tombées ; re-aller = les corps du lot", async () => {
    for (const [cle, inv, vor] of [[CLE, INV, [INVV]], [KCLE, INVK, [INVV]]]) {
      await schalter({ [cle]: "an" });
      await db.exec("begin");
      let refus;
      try { for (const s of vor) await db.exec(s); await db.exec(inv); } catch (e) { refus = `${e.code} ${e.message}`; } finally { await db.exec("rollback"); }
      await ohne(cle);
      expect(refus, cle).toMatch(new RegExp(`^55000 .*${cle}`));
    }
    let ordre;
    await db.exec("begin");
    try { await db.exec(INV); } catch (e) { ordre = `${e.code} ${e.message}`; } finally { await db.exec("rollback"); }
    expect(ordre).toMatch(/^55000 .*20261204200320/);
    const r = await imTx(async () => {
      for (const s of BASIS) await db.exec(s);
      const nach = {};
      for (const f of Object.keys(SIG)) nach[f] = (await eins("select prosrc s from pg_proc where oid = $1::regprocedure", [SIG[f]])).s;
      const neu = (await eins("select count(*)::int n from pg_proc where proname like 'netz_paie_schritt%' or proname like 'netz_kunde_stufe3%'")).n;
      await db.exec(MIG); await db.exec(MIGK);
      const wieder = {};
      for (const f of Object.keys(SIG)) wieder[f] = (await eins("select prosrc s from pg_proc where oid = $1::regprocedure", [SIG[f]])).s;
      return { nach, neu, wieder, st: await stufen() };
    });
    for (const f of Object.keys(SIG)) {
      expect(r.nach[f], f).toBe(START[f]);
      expect(r.wieder[f], f).toBe(korpus(f === "netz_motor_schutz" ? MIG : MIGK, f));
    }
    expect(r.neu).toBe(0);
    expect(md5(J(r.st))).toBe(md5(J(A.nach.basis.stufen)));
  }, 300_000);
});
