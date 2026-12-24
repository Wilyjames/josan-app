// ============================================================
//  M10 (04.12) — 20261204200000 : L'ARGENT AU NIVEAU 1 AU PLUS (lot T0 ; clé serveur netz:geld_stufe1_1204, AUS).
//  Décision de la propriétaire du 04.12 : « Argent ≤ niveau 1 » (concept, règle fixe 1 : « Paie et argent : niveau 1 au
//  maximum. Le Netz propose, un humain décide. »).
//  Monde : toutes les migrations + _netz-volumen.js (500 dossiers suivis, 13 Abläufe, 3 mois, mode réel) + le modèle prod
//  (fixture du 28.11, 275 éléments) ; les modèles du volume classés dans l'Einstufung (ablauf_10 « geld », rechnung_pruefen
//  « kunde », les autres « frei »). DONNÉES INVENTÉES, aucune personne, aucune donnée de paie.
//  La BASE (hier) = l'inverse joué dans une transaction annulée.
//   ① AUS : niveaux du catalogue (275 éléments + signaux de l'Einstufung, × 4 actions) et un passage du moteur au volume =
//      la base, AVANT et APRÈS les décisions du 02.12 (md5) ; « aus », « AN », « true » = AUS ; prosrc sans « -- lot T0 » = hier
//   ② AN : l'argent ≤ 1 (darf_3 faux), echt_alles AN et AUS ; paie, « neu », frei, autres classes : à l'identique ; la liste
//      du catalogue qui passe de 3 à 1 ; la clé lue UNE fois par instruction
//   ③ les propositions ouvertes et les gestes déjà posés suivent : netz_vorschlaege_folgen laisse ouvert, le geste « wartet »
//      devient « vorgeschlagen » au passage suivant, netz_motor_ausfuehren(…, 'motor') ne l'exécute pas
//   ④ un passage du moteur, une étape d'argent en retard : AUS, le moteur relance seul (exécuté, cloche) ; AN, proposé, jamais exécuté
//   ⑤ le jumeau (verlauf.geld_stufe1) rend les mêmes niveaux ; ⑥ le Cockpit : « Wartet auf dich », Ja / Nein, conséquence
//   ⑦ objets, droits ; ⑧ inverse : 55000 sous la clé, corps d'hier à l'octet, re-aller ; ⑨ temps du passage
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import crypto from "node:crypto";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";
import { netzVolumen } from "./_netz-volumen.js";
import { stufeVon, einstellungVon, geldStufe1Von } from "../reglerSimulation.js";
import { motorKarte, COCKPIT_TEXT } from "../../../modules/tagesbericht/netzCockpit.js";

const J = (x) => JSON.stringify(x);
const CLE = "netz:geld_stufe1_1204";
const lies = (p) => fs.readFileSync(path.join(process.cwd(), p), "utf8");
const MIG = lies("supabase/migrations/20261204200000_netz_geld_stufe1.sql");
const INV = lies("supabase/rollback/20261204200000_netz_geld_stufe1_inverse.sql");
const md5 = (s) => crypto.createHash("md5").update(s).digest("hex");
const korpus = (s, name) => { const i = s.indexOf(`create or replace function public.${name}(`); const a = s.indexOf("as $$", i) + 5; return s.slice(a, s.indexOf("$$;", a)); };
const ohneT0 = (s) => s.split("\n").filter((l) => !l.includes("-- lot T0")).join("\n");
const HIER = {
  netz_motor_stufe: korpus(lies("supabase/migrations/20261202000520_netz_echt_alles.sql"), "netz_motor_stufe"),
  netz_zwilling_verlauf: korpus(lies("supabase/migrations/20261204100000_netz_signal_schwelle.sql"), "netz_zwilling_verlauf"),
};
const SIG = { netz_motor_stufe: "public.netz_motor_stufe(text,text,integer,text,boolean)", netz_zwilling_verlauf: "public.netz_zwilling_verlauf(integer)" };
const NEU = ["netz_geld_stufe1_an()", "netz_geld_stufe1_tx()", "netz_geld_stufe1_klasse(text,integer,text)", "netz_geld_stufe1_verlauf(text)"];
const AKT = ["starten", "schliessen", "weitergeben", "erinnern"];
const GELD = ["geld", "kunde"];
const PROD = JSON.parse(lies("src/lib/zwilling/__tests__/fixtures/ablaeufe-prod-20261128-schutz.json")).ablaeufe;
const PSCHRITTE = (a) => a.schritte.map((s, i) => ({ nr: s.nr ?? i + 1, funktion_id: s.funktion_id ?? s[0], titel: s.titel ?? s[1], frist_werktage: 1 }));
/** le catalogue : chaque Ablauf du modèle prod et chacune de ses étapes (275) */
const ELEMENTE = PROD.flatMap((a) => [{ a: a.id, n: null, s: null }, ...PSCHRITTE(a).map((s) => ({ a: a.id, n: s.nr, s: null }))]);
const KEYS = { "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:netz": "an", "netz:motor_1201": "an",
  "netz:stufen_1201": "an", "netz:zwilling_verlauf_1201": "an", "netz:echtbetrieb_freigabe": "an", "netz:steuerung_1201": "an",
  "netz:schutz_erweitert_1202": "an", "netz:echt_anwenden_1202": "an" };
const VOL_GELD = ["ablauf_10", "rechnung_pruefen"];
const notiere = (z) => { console.log(z); if (process.env.NETZ_PERF_MESSUNG) fs.appendFileSync(process.env.NETZ_PERF_MESSUNG, z + "\n"); };

let db; let vol;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
const roh = async (sql, p) => { try { return (await q(sql, p))[0].r; } catch (e) { return `${e.code} ${e.message}`; } };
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
/** fn() dans une transaction annulée ; basis = sous les corps d'hier (l'inverse joué) */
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
/** les niveaux d'une liste { a, n, s } × 4 actions, en UNE instruction */
const stufen = async (el) => (await eins(`select coalesce(jsonb_agg(jsonb_build_object('a', e.a, 'n', e.n, 's', e.s, 'k', k.k,
    'r', public.netz_motor_stufe(k.k, e.a, e.n, e.s, false)) order by e.o, k.o), '[]'::jsonb) r
  from jsonb_to_recordset($1::jsonb) e(a text, n int, s text, o int) cross join unnest($2::text[]) with ordinality k(k, o)`,
[J(el.map((x, i) => ({ ...x, o: i }))), AKT])).r;
/** l'état du moteur sans uuid tiré pendant le passage ni horodatage absolu (comme netz-perf-1202 et le lot S) */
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
  select 'ablauf', a.id, $2, 'Banc T0', md5(a.name) from public.tagesbericht_ablaeufe a where a.id = any ($1)
  union all
  select 'schritt', a.id || '#' || (s ->> 'nr'), $2, 'Banc T0', md5((s ->> 'funktion_id') || '|' || (s ->> 'titel'))
    from public.tagesbericht_ablaeufe a, jsonb_array_elements(a.schritte) s where a.id = any ($1)
  on conflict (art, element) do update set kategorie = excluded.kategorie, fingerabdruck = excluded.fingerabdruck`, [ids, kat]);

let SIGNALE = [];   // les signaux de l'Einstufung (sans uuid)
let KATALOG = [];   // ELEMENTE + SIGNALE
let GELD_SUBJ = new Set();   // sujets classés geld / kunde, empreinte VIVANTE — calculé ici, indépendamment du serveur
const A = {};   // AUS / base, avant et après les décisions

/** une lecture complète (niveaux du catalogue + un passage au volume), clé telle quelle, dans des transactions annulées */
const lesen = async ({ basis = false } = {}) => ({
  stufen: await imTx(() => stufen(KATALOG), { basis }),
  passage: await imTx(() => passage(), { basis }),
});

beforeAll(async () => {
  db = await weltAufbauen({ ohne: ["20261204200310_netz_kunde_stufe3.sql", "20261213120000_zwilling_alle_sinne.sql", "20261213122000_rouge_t4_alle_sinne_einmal.sql", "20261214120100_autopilot_netz.sql", "20261214120500_autopilot_glocken.sql", "20261214120600_autopilot_je_bereich.sql", "20261215121500_chiffres_regler_autopilot_einmal.sql", "20261204200320_netz_stufe3_vorschlag.sql", "20261206110300_netz_kunde_stufe3_rechnung.sql"] });   // M40-W2 (06.12) : et 20261206110300, qui redéfinit les fonctions de 200310 (même raison ; ajout de liste)   // M10-A16c (04.12, décision M10 108) : le monde du lot — 200310 (T14) repose netz_motor_stufe après 200000, et 200320 l'appelle ; l'inverse de ce lot refuse désormais 55000 tant que ces lignes de l'intégration 6 sont là (prouvé par a16c-inverse-gardes-1204-pglite) (hier : toutes les migrations)   // N1 (13.12, ordre Z1) : + 20261213120000, qui repose netz_motor_stufe après l'intégration 6 (même raison que 110300 ; ajout de liste)   // Z1 fusion : + 20261213122000 (rouge-t4, repose netz_motor_stufe après 120000 ; présente sur la fusion)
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
  // l'Einstufung des modèles du volume (la Leitung les a classés) ; leurs signaux « frei »
  await klassieren(["ablauf_01", "ablauf_02", "ablauf_03", "ablauf_04", "ablauf_05", "ablauf_06", "ablauf_07", "ablauf_08", "ablauf_09", "ablauf_11"], "frei");
  await klassieren(["ablauf_10"], "geld");
  await klassieren(["rechnung_pruefen"], "kunde");
  await klassieren(["lohn_monat"], "paie");
  await q(`insert into public.netz_schutz_klassen (art, element, kategorie, grund, fingerabdruck)
    select 'signal', x, 'frei', 'Banc T0', null from unnest($1::text[]) x on conflict (art, element) do update set kategorie = excluded.kategorie`,
  [[...Array.from({ length: 7 }, (_, g) => `glocke:glocke_typ_${g}`), "glocke:typ_vor", "glocke:typ_sig", "glocke:typ_ende"]]);
  SIGNALE = (await q("select element from public.netz_schutz_klassen where art = 'signal' and element !~ '[0-9A-Fa-f]{8}' order by element")).map((x) => x.element);
  KATALOG = [...ELEMENTE, ...SIGNALE.map((s) => ({ a: null, n: null, s }))];
  // les sujets d'argent, empreinte vivante, recalculés ICI (JS) : Ablauf md5(name), étape md5(funktion_id|titel), signal sans empreinte
  const modelle = new Map((await q("select id, name, schritte from public.tagesbericht_ablaeufe where archiviert_am is null")).map((m) => [m.id, m]));
  for (const k of await q("select art, element, kategorie, fingerabdruck from public.netz_schutz_klassen")) {
    if (!GELD.includes(k.kategorie)) continue;
    let fp = null;
    if (k.art === "ablauf") fp = modelle.has(k.element) ? md5(modelle.get(k.element).name) : null;
    if (k.art === "schritt") {
      const [aid, nr] = k.element.split("#"); const m = modelle.get(aid);
      const st = m && Array.isArray(m.schritte) ? m.schritte.filter((s) => String(s.nr) === nr) : [];
      fp = st.length === 1 ? md5(`${st[0].funktion_id}|${st[0].titel}`) : null;
    }
    if (k.art === "signal" || fp === k.fingerabdruck) GELD_SUBJ.add(`${k.art}:${k.element}`);
  }
  // ① AUS, avant les décisions du 02.12
  A.vor = { aus: await lesen(), basis: await lesen({ basis: true }) };
  // les décisions du 02.12 (« echt_anwenden », puis « tous les Abläufe au niveau 3, la paie à 1 »)
  A.echt = await roh("select public.netz_echt_anwenden() r");
  await schalter({ "netz:echt_alles_1202": "an" });
  A.alles = await roh("select public.netz_echt_alles_anwenden() r");
  A.nach = { aus: await lesen(), basis: await lesen({ basis: true }) };
  await schalter({ [CLE]: "aus" });
  A.nachAusWort = await imTx(() => stufen(KATALOG));
  await schalter({ [CLE]: "AN" });
  A.nachGross = await imTx(() => stufen(KATALOG));
  await schalter({ [CLE]: "true" });
  A.nachTrue = await imTx(() => stufen(KATALOG));
  await ohne(CLE);
  notiere(`[geld-stufe1] volume ${J(vol.n)} ; catalogue ${KATALOG.length} éléments (${ELEMENTE.length} + ${SIGNALE.length} signaux) ; sujets d'argent ${GELD_SUBJ.size}`);
}, 1_800_000);
afterAll(async () => { await db?.close(); });

const geldVon = (x) => x.r.schutz !== "paie" && (GELD.includes(x.r.schutz) || (x.a != null && GELD_SUBJ.has(`ablauf:${x.a}`))
  || (x.a != null && x.n != null && GELD_SUBJ.has(`schritt:${x.a}#${x.n}`)) || (x.s != null && GELD_SUBJ.has(`signal:${x.s}`)));
const name = (x) => (x.s ? `signal ${x.s}` : x.n == null ? `Ablauf ${x.a}` : `${x.a}#${x.n}`);

describe("① AUS : le moteur d'hier à l'octet", () => {
  it("les décisions du 02.12 sont appliquées dans ce monde", () => {
    expect(A.echt, J(A.echt)).toMatchObject({ schon_angewendet: false });
    expect(A.alles, J(A.alles)).toMatchObject({ in_kraft: true });
  });
  it("niveaux du catalogue (× 4 actions) : md5 = la base, avant ET après les décisions ; « aus », « AN », « true » = AUS", () => {
    for (const k of ["vor", "nach"]) {
      expect(A[k].aus.stufen.length).toBe(4 * KATALOG.length);
      expect(md5(J(A[k].aus.stufen)), k).toBe(md5(J(A[k].basis.stufen)));
      notiere(`[geld-stufe1] ① ${k} décisions : md5 niveaux AUS ${md5(J(A[k].aus.stufen))} = base ${md5(J(A[k].basis.stufen))}`);
    }
    for (const w of [A.nachAusWort, A.nachGross, A.nachTrue]) expect(md5(J(w))).toBe(md5(J(A.nach.basis.stufen)));
    // la base sous la décision : de l'argent à 3 (c'est ce que le lot T0 change)
    expect(A.nach.basis.stufen.some((x) => GELD.includes(x.r.schutz) && x.r.stufe === 3)).toBe(true);
  });
  it("un passage du moteur au volume : gestes, étapes, cloches, propositions, compteurs = la base (md5), avant ET après", () => {
    for (const k of ["vor", "nach"]) {
      const a = A[k].aus.passage; const b = A[k].basis.passage;
      expect(J(a.z), k).toBe(J(b.z));
      expect(J({ ...a.ende, dauer_ms: 0 })).toBe(J({ ...b.ende, dauer_ms: 0 }));
      notiere(`[geld-stufe1] ① ${k} décisions : passage md5 AUS ${md5(J(a.z))} = base ${md5(J(b.z))} (${a.z.ak.length} gestes, ${a.z.gl.length} cloches)`);
    }
  });
  it("prosrc : le corps d'aujourd'hui sans les lignes « -- lot T0 » = le corps d'hier (md5) ; chaque fonction n'a que ces lignes de plus", async () => {
    for (const f of Object.keys(HIER)) {
      const gesetzt = (await eins("select prosrc s from pg_proc where oid = $1::regprocedure", [SIG[f]])).s.split("\n").filter((l) => !l.includes("-- lot T14")).join("\n");   // M10-A3 (04.12) lot T14 : 20261204200310 repose netz_motor_stufe + une ligne « -- lot T14 » (jugée par netz-paie-schritt-1204-pglite) ; sans elle, celui-ci (hier : le corps posé tel quel) — M10-A16c : repris à la fusion T14 × intégration 6
      // M10-A1 (04.12) intégration 4 : netz_zwilling_verlauf est reposé en dernier par 20261204200010 (corps G2 + lignes « -- lot T0 ») ; sans les lignes « -- lot G2 », c'est le corps de 20261204200000 À L'OCTET — les assertions d'hier jugent ce corps-là (hier : jetzt = prosrc tel quel)
      // P1 (24.12) : 20261223149100 (Leitwerk, alles lesen) change UNE ligne de netz_zwilling_verlauf, nommée ici mot pour mot ; son propre banc la juge
      const WER_149100 = "v_wer uuid := case when public.netz_motor_an() and public.planspiel_alles_lesen() /* 149100 */ then auth.uid() else public.netz_motor_leitung() end;";
      expect(gesetzt.split(WER_149100).length - 1, f).toBe(f === "netz_zwilling_verlauf" ? 1 : 0);
      const jetzt = f === "netz_zwilling_verlauf" ? gesetzt.replace(WER_149100, "v_wer uuid := public.netz_motor_leitung();").split("\n").filter((l) => !l.includes("-- lot G2")).join("\n") : gesetzt;
      expect(jetzt, f).toBe(korpus(MIG, f));
      expect(md5(ohneT0(jetzt)), f).toBe(md5(HIER[f]));
      const plus = jetzt.split("\n").filter((l) => l.includes("-- lot T0"));
      expect(plus.length, f).toBe(f === "netz_motor_stufe" ? 8 : 1);
      notiere(`[geld-stufe1] ① ${f} : md5 sans T0 ${md5(ohneT0(jetzt))} = hier ${md5(HIER[f])} (+${plus.length} lignes)`);
    }
  });
});

describe("② AN : l'argent ≤ 1, le reste à l'identique", () => {
  let an; let anOhneAlles; let ausOhneAlles; let lesungen;
  beforeAll(async () => {
    await schalter({ [CLE]: "an" });
    an = await imTx(async () => {
      const r = await stufen(KATALOG);
      lesungen = (await eins("select current_setting('josan.netz_geld_stufe1_lesungen', true) l")).l;
      return r;
    });
    await ohne("netz:echt_alles_1202");   // la décision « tous les Abläufe » n'est plus en vigueur
    anOhneAlles = await imTx(() => stufen(KATALOG));
    await ohne(CLE);
    ausOhneAlles = await imTx(() => stufen(KATALOG));
    await schalter({ "netz:echt_alles_1202": "an" });
  }, 300_000);
  it("sous la décision « tous les Abläufe » : chaque geste d'argent ≤ 1, darf_3 faux ; tout autre élément = AUS à l'octet", () => {
    const aus = A.nach.aus.stufen;
    expect(an.length).toBe(aus.length);
    const falsch = [];
    for (const [i, x] of an.entries()) {
      const y = aus[i];
      const soll = geldVon(y) ? { ...y.r, stufe: Math.min(y.r.stufe, 1), ...("darf_3" in y.r ? { darf_3: false } : {}) } : y.r;
      if (J(x.r) !== J(soll)) falsch.push(`${name(x)} ${x.k} : ${J(x.r)} ≠ ${J(soll)}`);
    }
    expect(falsch).toEqual([]);
    expect(an.filter((x) => GELD.includes(x.r.schutz)).every((x) => x.r.stufe <= 1 && x.r.darf_3 === false)).toBe(true);
  });
  it("paie inchangée (≤ 1), « neu » inchangé, frei toujours à 3, plan / person / signatur / irreversibel / extra sans sujet d'argent : inchangés", () => {
    const aus = A.nach.aus.stufen;
    const gruppe = (pred) => [an.filter((x, i) => pred(aus[i])), aus.filter(pred)];
    const [paieAn, paieAus] = gruppe((x) => x.r.schutz === "paie");
    expect(paieAn.length).toBeGreaterThan(0);
    expect(J(paieAn)).toBe(J(paieAus));
    expect(paieAn.every((x) => x.r.stufe <= 1)).toBe(true);
    const [freiAn, freiAus] = gruppe((x) => x.r.schutz == null);
    expect(freiAn.length).toBeGreaterThan(0);
    expect(J(freiAn)).toBe(J(freiAus));
    expect(freiAn.filter((x) => x.a != null).every((x) => x.r.stufe === 3 && x.r.darf_3 === true)).toBe(true);   // le catalogue frei : 3 (un signal frei du volume porte une ligne de niveau 2 : inchangée, ci-dessus)
    for (const k of ["neu", "plan", "person", "signatur", "irreversibel", "extra"]) {
      const [g1, g0] = gruppe((x) => x.r.schutz === k && !geldVon(x));
      expect(J(g1), k).toBe(J(g0));
    }
    expect(an.some((x) => x.r.schutz === "plan" && x.r.stufe === 3)).toBe(true);   // plan n'est pas de l'argent : reste à 3
  });
  it("sans la décision « tous les Abläufe » (echt_alles AUS) : l'argent ≤ 1 aussi ; AN = AUS à l'octet (il l'était déjà)", () => {
    expect(md5(J(anOhneAlles))).toBe(md5(J(ausOhneAlles)));
    expect(anOhneAlles.filter((x) => geldVon(x)).every((x) => x.r.stufe <= 1 && x.r.darf_3 !== true)).toBe(true);
    expect(anOhneAlles.filter((x) => x.r.schutz === "paie").every((x) => x.r.stufe === 0)).toBe(true);   // la paie : 0 hors décision (règle d'hier)
  });
  it("la liste du catalogue qui passe de 3 à 1 (Abläufe et étapes, signaux) ; fahrzeug#6, mietmaterial#2–6 en sont", () => {
    const aus = A.nach.aus.stufen;
    const runter = new Map();
    for (const [i, x] of an.entries()) {
      if (aus[i].r.stufe === 3 && x.r.stufe === 1) {
        const k = name(x);
        if (!runter.has(k)) runter.set(k, { el: k, schutz: x.r.schutz || "frei", quelle: GELD.includes(x.r.schutz) ? "juge" : "Einstufung", aktionen: [] });
        runter.get(k).aktionen.push(x.k);
      }
    }
    const liste = [...runter.values()];
    for (const e of ["fahrzeug#6", "mietmaterial#2", "mietmaterial#3", "mietmaterial#4", "mietmaterial#5", "mietmaterial#6"]) expect(runter.has(e), e).toBe(true);
    expect(liste.every((x) => x.aktionen.length === 4)).toBe(true);   // les 4 actions, partout
    const abl = liste.filter((x) => x.el.startsWith("Ablauf ")); const sch = liste.filter((x) => /#\d+$/.test(x.el)); const sig = liste.filter((x) => x.el.startsWith("signal "));
    notiere(`[geld-stufe1] ② 3 → 1 : ${liste.length} éléments (${abl.length} Abläufe, ${sch.length} étapes, ${sig.length} signaux)`);
    notiere(`[geld-stufe1] ② LISTE ${J(liste.map(({ el, schutz, quelle }) => ({ el, schutz, quelle })))}`);
    if (process.env.NETZ_GELD_LISTE) fs.writeFileSync(process.env.NETZ_GELD_LISTE, J(liste.map(({ el, schutz, quelle }) => ({ el, schutz, quelle }))));
    // pour la fiche (question) : les étapes d'un Ablauf d'argent qui ne sont pas de l'argent elles-mêmes, restées à 3 sous AN
    const geldAbl = new Set(abl.map((x) => x.el.slice(7)));
    const bleiben = [...new Set(an.filter((x) => x.s == null && x.n != null && geldAbl.has(x.a) && x.r.stufe === 3).map((x) => `${name(x)} ${x.r.schutz || "frei"}`))];
    notiere(`[geld-stufe1] ② étapes d'un Ablauf d'argent restées à 3 sous AN (${bleiben.length}) : ${bleiben.join(", ")}`);
    expect(sch.length).toBeGreaterThan(20);
  });
  it("coût : la clé lue UNE fois pour tout le catalogue (une instruction)", () => {
    expect(lesungen).toBe("1");
  });
});

describe("③ les propositions ouvertes et les gestes déjà posés suivent le niveau", () => {
  it("netz_vorschlaege_folgen : AUS, une proposition d'argent ouverte devient un départ automatique ; AN, elle reste ouverte (« bleibt »)", async () => {
    await schalter({ "netz:vorschlaege_folgen_1202": "an" });
    const lauf = async () => {
      await q("update public.tagesbericht_netz_vorschlaege set folgen_geprueft_am = now() where stand = 'offen' and not (ablauf_id = any ($1))", [VOL_GELD]);
      const r = (await eins("select public.netz_vorschlaege_folgen() r")).r;
      const g = await q(`select v.ablauf_id, v.stand, a.stufe, a.zustand from public.tagesbericht_netz_vorschlaege v
        left join public.netz_motor_aktionen a on a.schluessel = 'starten:vorschlag:' || v.id::text
        where v.ablauf_id = any ($1) and v.erstellt_am > now() - interval '91 days' and (v.stand = 'offen' or a.id is not null)`, [VOL_GELD]);
      return { r, g };
    };
    const aus = await imTx(lauf);
    await schalter({ [CLE]: "an" });
    const an = await imTx(lauf);
    await ohne(CLE);
    expect(aus.g.filter((x) => x.zustand === "wartet" && x.stufe === 3).length, J(aus)).toBeGreaterThan(0);
    expect(an.g.length).toBeGreaterThan(0);
    expect(an.g.every((x) => x.stand === "offen" && x.zustand == null), J(an.g)).toBe(true);
    expect(an.r.bleibt).toBeGreaterThan(0);
    notiere(`[geld-stufe1] ③ folgen AUS ${J(aus.r)} ; AN ${J(an.r)}`);
  }, 300_000);
  it("un geste d'argent déjà posé « wartet » (niveau 3, échu) : la clé allumée, le passage suivant le rend « vorgeschlagen », jamais exécuté", async () => {
    const r = await imTx(async () => {
      await schalter({ "netz:vorschlaege_folgen_1202": "an" });
      await q("update public.tagesbericht_netz_vorschlaege set folgen_geprueft_am = now() where stand = 'offen' and not (ablauf_id = any ($1))", [VOL_GELD]);
      await q("select public.netz_vorschlaege_folgen()");
      const ids = (await q(`select a.id from public.netz_motor_aktionen a join public.tagesbericht_netz_vorschlaege v on a.vorschlag_id = v.id
        where a.schluessel like 'starten:vorschlag:%' and a.zustand = 'wartet' and v.ablauf_id = any ($1)`, [VOL_GELD])).map((x) => x.id);
      // un rappel d'argent forcé « wartet », échu (comme posé hier au niveau 3)
      const forciert = (await eins(`insert into public.netz_motor_aktionen (schluessel, aktion, ablauf_id, nr, anlass, stufe, zustand, simuliert, faellig_ab, erstellt_am)
        values ('erinnern:banc:geld_forciert', 'erinnern', 'mietmaterial', 2, 'banc_t0', 3, 'wartet', false, now() - interval '1 hour', now()) returning id`)).id;
      await schalter({ [CLE]: "an" });
      // les plafonds du passage (gestes, cloches, par personne) élargis : chaque geste dû est atteint au passage suivant (avec les
      // plafonds d'usage, un geste retenu reste « wartet » jusqu'à son tour — jamais exécuté : ④)
      await q(`update public.netz_motor_einstellungen set werte = werte || '{"max_aktionen_pro_lauf": 500, "max_glocken_pro_lauf": 200, "max_glocken_pro_empfaenger_tag": 50}'::jsonb where id = 1`);
      const direkt = (await eins("select public.netz_motor_ausfuehren($1, 'motor') r", [forciert])).r;
      const ausgefuehrt = [];
      await q("select public.netz_motor_ticken()");
      ausgefuehrt.push(...(await q("select id from public.netz_motor_aktionen where id = any ($1::uuid[]) and zustand = 'ausgefuehrt'", [ids])).map((x) => x.id));
      const nach = await q("select id, stufe, zustand, erledigt_von from public.netz_motor_aktionen where id = any ($1::uuid[])", [ids]);
      const offen = await q("select stand from public.tagesbericht_netz_vorschlaege v join public.netz_motor_aktionen a on a.vorschlag_id = v.id where a.id = any ($1::uuid[])", [ids]);
      return { ids, direkt, nach, offen, ausgefuehrt, forciert: await eins("select stufe, zustand, empfaenger from public.netz_motor_aktionen where id = $1", [forciert]) };
    });
    expect(r.ids.length).toBeGreaterThan(0);
    expect(r.direkt).toBe("vorgeschlagen");
    expect(r.forciert).toEqual({ stufe: 1, zustand: "vorgeschlagen", empfaenger: null });
    expect(r.nach.every((x) => x.stufe === 1 && x.zustand === "vorgeschlagen" && x.erledigt_von == null), J(r.nach)).toBe(true);
    expect(r.offen.every((x) => x.stand === "offen")).toBe(true);
    expect(r.ausgefuehrt).toEqual([]);
  }, 300_000);
});

describe("④ un passage du moteur, clé AN : l'argent proposé, jamais exécuté", () => {
  it("une étape d'argent en retard (mietmaterial#2) : AUS, le moteur relance seul (exécuté) ; AN, le rappel est PROPOSÉ (niveau 1, voulu 3), jamais exécuté ; aucun départ d'argent, les propositions d'argent restent ouvertes", async () => {
    const lauf = (cle) => imTx(async () => {
      if (cle) await schalter({ [CLE]: "an" });
      // plafonds du passage élargis (gestes neufs, cloches) : au volume, 25 gestes neufs par passage — l'étape du banc doit être atteinte
      await q(`update public.netz_motor_einstellungen set werte = werte || '{"max_aktionen_pro_lauf": 500, "max_glocken_pro_lauf": 200, "max_glocken_pro_empfaenger_tag": 50}'::jsonb where id = 1`);
      await q("insert into public.tagesbericht_funktionen (id, name, position) values ('banc_t0', 'Banc T0', 97) on conflict do nothing");
      await q("insert into public.tagesbericht_zuordnungen (id, profil_id, funktion_id, art, gueltig_ab) values (gen_random_uuid(), $1, 'banc_t0', 'haupt', '2026-01-01')", [KONTEN.master.sub]);
      const vg = (await eins(`insert into public.netz_motor_vorgaenge (ablauf_id, nr, anlass, herkunft, funktion_id, traeger, frist, eroeffnet_am)
        values ('mietmaterial', 2, 'banc_t0', 'motor', 'banc_t0', $1, '2026-10-01', '2026-10-01 08:00+00') returning id`, [KONTEN.master.sub])).id;
      const vor = (await eins("select count(*)::int n from public.tagesbericht_netz_vorschlaege where stand = 'offen' and ablauf_id = any ($1)", [VOL_GELD])).n;
      const z = (await eins("select public.netz_motor_ticken() r")).r;
      const rappel = await q("select aktion, stufe, gewollt, schutz, zustand, erledigt_von, empfaenger is not null glocke from public.netz_motor_aktionen where vorgang_id = $1 and not simuliert", [vg]);
      const starts = await q(`select a.zustand, a.erledigt_von from public.netz_motor_aktionen a join public.tagesbericht_netz_vorschlaege v on v.id = a.vorschlag_id
        where a.aktion = 'starten' and not a.simuliert and v.ablauf_id = any ($1) and a.erstellt_am >= now()`, [VOL_GELD]);
      const offen = (await eins("select count(*)::int n from public.tagesbericht_netz_vorschlaege where stand = 'offen' and ablauf_id = any ($1)", [VOL_GELD])).n;
      const exec = (await eins(`select count(*)::int n from public.netz_motor_aktionen a where not a.simuliert and a.zustand = 'ausgefuehrt' and a.erledigt_von = 'motor'
        and a.erledigt_am >= now() and public.netz_motor_stufe(a.aktion, a.ablauf_id, a.nr, a.signal, false) ->> 'stufe' = '1'
        and (a.ablauf_id = any ($1) or a.ablauf_id = 'mietmaterial')`, [VOL_GELD])).n;
      return { z, rappel, starts, vor, offen, exec };
    });
    const aus = await lauf(false);
    const an = await lauf(true);
    notiere(`[geld-stufe1] ④ passage AUS : rappel ${J(aus.rappel)}, départs d'argent ${aus.starts.length} ; AN : rappel ${J(an.rappel)}, départs ${an.starts.length}, propositions d'argent ouvertes ${an.vor} → ${an.offen}`);
    expect(aus.rappel, J(aus)).toEqual([expect.objectContaining({ aktion: "erinnern", stufe: 3, zustand: "ausgefuehrt", erledigt_von: "motor", glocke: true })]);
    // les départs depuis les propositions (netz_vorschlaege_folgen) : prouvés en ③ (AUS : départ automatique ; AN : « bleibt »)
    expect(an.rappel).toEqual([{ aktion: "erinnern", stufe: 1, gewollt: 3, schutz: "geld", zustand: "vorgeschlagen", erledigt_von: null, glocke: false }]);
    expect(an.starts).toEqual([]);
    expect(an.offen).toBe(an.vor);
    expect(an.exec).toBe(0);
  }, 300_000);
});

describe("⑤ le jumeau suit (verlauf.geld_stufe1, l'état de la clé recopié du serveur)", () => {
  it("AN : netz_zwilling_verlauf porte geld_stufe1 ; reglerSimulation.stufeVon = netz_motor_stufe sur tout le catalogue × 4 ; AUS : pas de clé, le jumeau d'hier", async () => {
    await schalter({ [CLE]: "an" });
    const v = await als("chefin", "select public.netz_zwilling_verlauf(28) r");
    const srv = await imTx(() => stufen(KATALOG));
    await ohne(CLE);
    const v0 = await als("chefin", "select public.netz_zwilling_verlauf(28) r");
    const srv0 = await imTx(() => stufen(KATALOG));
    expect(typeof v, String(v).slice(0, 200)).toBe("object");
    expect(v.geld_stufe1.an).toBe(true);
    expect(new Set(v.geld_stufe1.geld)).toEqual(GELD_SUBJ);
    expect(v.geld_stufe1.geld).toEqual(expect.arrayContaining(["schritt:fahrzeug#2", "ablauf:mietmaterial", "ablauf:ablauf_10", "ablauf:rechnung_pruefen"]));
    expect(v0).not.toHaveProperty("geld_stufe1");
    expect(v.stand).toBe(v0.stand);
    expect(Object.keys(v0).sort()).toEqual(Object.keys(v).filter((k) => k !== "geld_stufe1").sort());
    expect(geldStufe1Von(v0)).toBe(null);
    const vergleich = (vl, s) => {
      const ein = einstellungVon(vl, { werte: vl.einstellungen.werte, stufen: vl.stufen });
      return s.filter((x) => x.s == null || `signal:${x.s}` in vl.schutz).filter((x) => stufeVon(vl, ein, { aktion: x.k, ablauf: x.a, nr: x.n, signal: x.s }, { stufenSchalter: vl.schalter.stufen_an }).stufe !== x.r.stufe).map((x) => `${name(x)} ${x.k} ${x.r.stufe}`);
    };
    expect(vergleich(v, srv)).toEqual([]);
    expect(vergleich(v0, srv0)).toEqual([]);
    expect(srv.some((x) => x.r.stufe === 1 && geldVon(x)) && srv0.some((x) => x.r.stufe === 3 && geldVon(x))).toBe(true);
  }, 600_000);
});

describe("⑥ le Cockpit : « Wartet auf dich », Ja / Nein, la conséquence — le chemin existant", () => {
  it("un geste d'argent proposé arrive dans netz_leitung_lesen.offen ; la carte : stufe « fragt », Ja, machen / Nein, la conséquence", async () => {
    const offen = await imTx(async () => {
      await schalter({ [CLE]: "an" });
      // plafonds du passage élargis (gestes neufs, cloches) : au volume, 25 gestes neufs par passage — l'étape du banc doit être atteinte
      await q(`update public.netz_motor_einstellungen set werte = werte || '{"max_aktionen_pro_lauf": 500, "max_glocken_pro_lauf": 200, "max_glocken_pro_empfaenger_tag": 50}'::jsonb where id = 1`);
      await q("insert into public.tagesbericht_funktionen (id, name, position) values ('banc_t0', 'Banc T0', 97) on conflict do nothing");
      await q("insert into public.tagesbericht_zuordnungen (id, profil_id, funktion_id, art, gueltig_ab) values (gen_random_uuid(), $1, 'banc_t0', 'haupt', '2026-01-01')", [KONTEN.master.sub]);
      await q(`insert into public.netz_motor_vorgaenge (ablauf_id, nr, anlass, herkunft, funktion_id, traeger, frist, eroeffnet_am)
        values ('mietmaterial', 2, 'banc_t0', 'motor', 'banc_t0', $1, '2026-10-01', '2026-10-01 08:00+00')`, [KONTEN.master.sub]);
      await q("select public.netz_motor_ticken()");
      const r = await (async () => {
        await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN.chefin.sub, role: "authenticated" })]);
        await q("set local role authenticated");
        try { return (await eins("select public.netz_leitung_lesen() r")).r; } finally { await q("reset role"); }
      })();
      return r.offen;
    });
    const geld = offen.filter((a) => a.zustand === "vorgeschlagen" && a.ablauf_id === "mietmaterial" && a.anlass === "banc_t0");
    expect(geld.length, J(offen.slice(0, 3))).toBeGreaterThan(0);
    const karte = motorKarte(geld[0], { modelle: [], funktionen: [] });
    expect(geld[0]).toMatchObject({ aktion: "erinnern", stufe: 1, schutz: "geld" });
    expect(karte).toMatchObject({ quelle: "motor", stufe: "fragt", jaGesperrt: false, neinFolge: COCKPIT_TEXT.nein_folge });
    expect(karte.jaFolge).toMatch(/^Dann /);
    expect(COCKPIT_TEXT.ja).toBe("Ja, machen");
    // une étape d'argent du catalogue (mietmaterial#2) : même carte, pas « lohn »
    const k2 = motorKarte({ ref: "pt_0123456789ab", aktion: "schliessen", ablauf_id: "mietmaterial", nr: 2, schutz: "geld", stufe: 1, zustand: "vorgeschlagen" },
      { modelle: [{ id: "mietmaterial", name: "Mietmaterial", schritte: [{ nr: 2, titel: "Mietmaterial: anmieten, Preis und Kaution erfassen", funktion_id: "material_logistik" }] }] });
    expect(k2).toMatchObject({ stufe: "fragt", jaFolge: "Dann wird der Schritt abgeschlossen." });
  }, 300_000);
});

describe("⑦ objets et droits", () => {
  it("les 4 fonctions neuves : SECURITY DEFINER, search_path '', service_role seul ; netz_motor_stufe et netz_zwilling_verlauf : mêmes droits que la base", async () => {
    const droits = async () => q(`select p.oid::regprocedure::text f, p.prosecdef d, p.proconfig c, p.provolatile v,
        has_function_privilege('authenticated', p.oid, 'execute') au, has_function_privilege('anon', p.oid, 'execute') an,
        has_function_privilege('service_role', p.oid, 'execute') sr, has_function_privilege('public', p.oid, 'execute') pu
      from pg_proc p where p.oid in ($1::regprocedure, $2::regprocedure) order by 1`, [SIG.netz_motor_stufe, SIG.netz_zwilling_verlauf]);
    expect(J(await droits())).toBe(J(await imTx(droits, { basis: true })));
    for (const f of NEU) {
      const r = await eins(`select p.prosecdef d, p.proconfig c, has_function_privilege('authenticated', p.oid, 'execute') au,
        has_function_privilege('anon', p.oid, 'execute') an, has_function_privilege('service_role', p.oid, 'execute') sr from pg_proc p where p.oid = $1::regprocedure`, [`public.${f}`]);
      expect(r, f).toEqual({ d: true, c: ['search_path=""'], au: false, an: false, sr: true });
    }
    for (const t of [MIG, INV]) {
      expect(t).not.toMatch(/\bdelete\s+from\b/i);
      expect(t).not.toMatch(/\b(truncate|drop\s+table)\b/i);
    }
    expect(MIG).not.toMatch(/\b(lohn|urlaub|abwesenheit|zeitbefund|stundenzettel)_[a-z_]*\b/i);   // aucune table de paie
  });
});

describe("⑧ l'inverse", () => {
  it("55000 sous la clé ; clé AUS : les corps d'hier à l'octet, les fonctions neuves tombent ; re-aller : les corps du lot T0", async () => {
    await schalter({ [CLE]: "an" });
    await db.exec("begin");
    let refus;
    try { await db.exec(INV); } catch (e) { refus = `${e.code} ${e.message}`; } finally { await db.exec("rollback"); }
    expect(refus).toMatch(/^55000 .*netz:geld_stufe1_1204/);
    await ohne(CLE);
    const r = await imTx(async () => {
      await db.exec(INV);
      const nach = {};
      for (const f of Object.keys(SIG)) nach[f] = (await eins("select prosrc s from pg_proc where oid = $1::regprocedure", [SIG[f]])).s;
      const neu = (await eins("select count(*)::int n from pg_proc where proname like 'netz_geld_stufe1%'")).n;
      const st = await stufen(KATALOG);
      await db.exec(MIG);
      const wieder = {};
      for (const f of Object.keys(SIG)) wieder[f] = (await eins("select prosrc s from pg_proc where oid = $1::regprocedure", [SIG[f]])).s;
      return { nach, neu, st, wieder, neu2: (await eins("select count(*)::int n from pg_proc where proname like 'netz_geld_stufe1%'")).n };
    });
    for (const f of Object.keys(SIG)) {
      expect(r.nach[f], f).toBe(HIER[f]);
      expect(r.wieder[f], f).toBe(korpus(MIG, f));
    }
    expect(r.neu).toBe(0);
    expect(r.neu2).toBe(4);
    expect(md5(J(r.st))).toBe(md5(J(A.nach.basis.stufen)));
  }, 300_000);
});

describe("⑨ temps", () => {
  it("un passage du moteur au volume : base / AUS / AN mesurés ; AN < 1 s", async () => {
    const t = async (basis) => zeit(async () => {
      await db.exec("begin");
      try { if (basis) await db.exec(INV); await q("select public.netz_motor_ticken()"); } finally { await db.exec("rollback"); }
    }, 3);
    const basis = await t(true);
    const aus = await t(false);
    await schalter({ [CLE]: "an" });
    const an = await t(false);
    const katalog = await zeit(() => imTx(() => stufen(KATALOG)), 3);
    await ohne(CLE);
    const katalogAus = await zeit(() => imTx(() => stufen(KATALOG)), 3);
    notiere(`[geld-stufe1] ⑨ passage (ms, meilleur de 3) : base ${basis} · AUS ${aus} · AN ${an} ; catalogue ${4 * KATALOG.length} niveaux : AUS ${katalogAus} · AN ${katalog}`);
    expect(an).toBeLessThan(1000);
    expect(aus).toBeLessThan(basis * 1.5 + 50);
  }, 900_000);
});
