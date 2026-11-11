// ============================================================
//  M2.s-paie · S-PAIE-09 (11.11.2026) — migration
//  20261111420400_s_paie_09_pfad_ohne_linear.sql
//
//  app_state_pfad_ohne (le moteur des règles « ohne » : montants d'autrui
//  cachés à la lecture, remis du serveur à l'écriture) relisait toute la liste
//  d'avant pour CHAQUE entrée, et recopiait sa sortie à chaque entrée / clé.
//
//  DEUX MONDES du même décor (droits-fuites/_basis.js) : « vor » sans la
//  migration, « nach » avec.
//   ① MÊME RÉSULTAT : chaque chemin de chaque règle « ohne » réelle
//      (app_state_eigen_spec : spec.ohne, spec.ma.ohne, spec.dispo.ohne), des
//      valeurs tirées au hasard (graine fixe) à la forme du chemin — listes et
//      objets, ids doublons / absents / vides / nombres, entrées non objet,
//      champs « eigen » et « wenn » —, une valeur d'avant dérivée (mélangée,
//      changée, raccourcie), au hasard ou absente, en lecture et en écriture :
//      même sortie à l'octet, ou même code ET même message d'erreur.
//   ② LA VRAIE PORTE : un Teamleiter (sans lohn.betraege_lesen) change UN
//      champ d'un Antrag dans state:sonstige_antraege (lecture par
//      app_state_eigen_lesen, écriture par app_state_eigen_schreiben, tous
//      les déclencheurs) : même valeur écrite, même version.
//   ③ MESURE : la règle réelle de state:sonstige_antraege sur 2 000 Anträge
//      (écriture) — « nach » au plus le tiers de « vor ».
//  ROUGE sans la migration : S_PAIE_ROT=1 → ③ tombe.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import process from "node:process";
import { basisAufbauen, KONTEN } from "../droits-fuites/_basis.js";

const MIG = "20261111420400_s_paie_09_pfad_ohne_linear.sql";
const ROT = process.env.S_PAIE_ROT === "1";
const W = {};
const FN = "public.app_state_pfad_ohne($1::jsonb, $2::jsonb, $3::text[], $4::text[], $5::jsonb)";

function zufall(saat) {
  let a = saat >>> 0;
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const wahl = (r, xs) => xs[Math.floor(r() * xs.length)];
const kopie = (x) => (x === undefined ? undefined : JSON.parse(JSON.stringify(x)));
const SCHLUESSEL = ["anna-a", "carl-c", "email:ma@df.test", "MA@df.test", "dora-d", "7"];

/** Une feuille : un objet qui porte (parfois) le champ que le chemin vise. */
function blatt(h, r, regel) {
  const o = { x: Math.floor(r() * 4) };
  if (h.startsWith("!")) { for (const f of h.slice(1).split(",")) if (r() < 0.7) o[f] = wahl(r, ["v", 1, null, { a: 1 }]); o.extra = "e"; return o; }
  const k = h.includes("=") ? h.split("=")[0] : h;
  if (r() < 0.75) o[k] = wahl(r, [12.5, "geheim", null, { b: 2 }, [1]]);
  if (regel.wenn && r() < 0.5) Object.assign(o, regel.wenn);
  return o;
}
/** Une entrée de liste ou d'objet sous « * » / « *fremd ». */
function eintrag(rest, r, regel, i) {
  const e = bauen(rest, r, regel);
  if (e === null || typeof e !== "object" || Array.isArray(e)) return e;
  const w = r();
  if (w < 0.55) e.id = `e${Math.floor(r() * (i + 2))}`;          // doublons fréquents
  else if (w < 0.62) e.id = "";
  else if (w < 0.67) e.id = Math.floor(r() * 3);                   // un nombre
  else if (w < 0.72) e.id = wahl(r, SCHLUESSEL);
  if (r() < 0.3) e.email = wahl(r, ["ma@df.test", " MA@DF.test ", "x@y.z"]);
  for (const f of (regel.eigen || {}).felder || []) if (r() < 0.5) e[f] = wahl(r, ["anna-a", "carl-c"]);
  for (const f of (regel.eigen || {}).namen || []) if (r() < 0.4) e[f] = wahl(r, ["Anna Arndt", "anna arndt", "Carl Cohn"]);
  if (regel.wenn && r() < 0.4) Object.assign(e, regel.wenn);
  return e;
}
/** Une valeur à la forme du chemin. */
function bauen(pfad, r, regel) {
  if (r() < 0.04) return wahl(r, [null, 3, "s", true]);
  const [h, ...rest] = pfad;
  if (!rest.length) return blatt(h, r, regel);
  if (h === "*" || h === "*fremd") {
    const n = Math.floor(r() * 7);
    if (r() < 0.65) {
      const l = [];
      for (let i = 0; i < n; i++) l.push(r() < 0.06 ? wahl(r, [1, "t", null, [2]]) : eintrag(rest, r, regel, i));
      return l;
    }
    const o = {};
    for (let i = 0; i < n; i++) o[r() < 0.6 ? wahl(r, SCHLUESSEL) : `k${i}`] = eintrag(rest, r, regel, i);
    return o;
  }
  const o = { autre: Math.floor(r() * 3) };
  if (r() < 0.85) o[h] = bauen(rest, r, regel);
  return o;
}
/** La valeur d'avant : dérivée (mélangée, changée, raccourcie), au hasard, ou absente. */
function vorher(neu, pfad, r, regel) {
  const w = r();
  if (w < 0.12) return null;
  if (w < 0.3) return bauen(pfad, r, regel);
  const alt = kopie(neu);
  const ruehren = (x) => {
    if (Array.isArray(x)) {
      for (let i = x.length - 1; i > 0; i--) if (r() < 0.4) { const j = Math.floor(r() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; }
      if (x.length && r() < 0.2) x.pop();
      if (r() < 0.2) x.push({ id: `e${Math.floor(r() * 4)}`, x: 9 });
      x.forEach(ruehren);
    } else if (x && typeof x === "object") {
      for (const k of Object.keys(x)) { if (r() < 0.25 && typeof x[k] !== "object") x[k] = "alt-" + k; else ruehren(x[k]); }
      if (r() < 0.1) delete x[wahl(r, Object.keys(x).concat(["-"]))];
    }
  };
  ruehren(alt);
  return alt;
}

/** Les règles « ohne » réelles : [{ grund, regel, pfad }]. */
async function regeln(db) {
  const rows = (await db.query("select grundschluessel g, spec from public.app_state_eigen_spec")).rows;
  const aus = [];
  for (const { g, spec } of rows) {
    const s = typeof spec === "string" ? JSON.parse(spec) : spec;
    for (const [teil, liste] of [["", s.ohne], ["ma", (s.ma || {}).ohne], ["dispo", (s.dispo || {}).ohne]]) {
      for (const regel of liste || []) for (const pfad of regel.pfade || []) aus.push({ grund: `${g}${teil ? "/" + teil : ""}`, regel, pfad });
    }
  }
  return aus;
}
async function aufruf(db, args) {
  try {
    const r = await db.query(`select (${FN})::text j`, args);
    return "ok:" + r.rows[0].j;
  } catch (e) { return `ERR ${e.code} ${e.message}`; }
}

/** state:sonstige_antraege réaliste, N Anträge. */
function sonstige(N) {
  const antraege = Array.from({ length: N }, (_, i) => {
    const typ = ["vorschuss", "vorschuss", "tausch", "tausch", "sonstige"][i % 5];
    const e = { id: `s${i}`, mitarbeiterId: i % 7 === 0 ? "anna-a" : `ma-${i % 300}`, typ, status: ["beantragt", "genehmigt", "abgelehnt", "umgesetzt"][i % 4], text: "x" };
    if (typ === "vorschuss") { e.betrag = 100 + i; e.abzugMonat = "2026-12"; }
    if (typ === "tausch") e.schichtRef = { woche: `KW${10 + (i % 40)}`, bi: i % 5, d: i % 7, pi: i % 3 };
    return e;
  });
  return { antraege, checkins: [] };
}
async function welt(mitMig) {
  const db = await basisAufbauen({ ohne: mitMig ? [] : [MIG] });
  const mas = Array.from({ length: 300 }, (_, i) => ({ id: i === 0 ? "anna-a" : `ma-${i}`, name: i === 0 ? "Anna Arndt" : `Vor${i} Nach${i}`, email: i === 0 ? "ma@df.test" : null }));
  await db.exec("set session_replication_role = replica");
  await db.query("insert into public.app_state (key, value, version) values ('app:stammdaten', $1, 1) on conflict (key) do update set value = excluded.value", [JSON.stringify({ mitarbeiter: mas })]);
  await db.exec("set session_replication_role = origin");
  return db;
}
/** La vraie porte : wer lit sa part, change un champ, l'écrit. Rend la valeur stockée. */
async function tuer(db, wer, voll, aendern) {
  await db.exec("set session_replication_role = replica");
  await db.query("insert into public.app_state (key, value, version) values ('state:sonstige_antraege', $1, 1) on conflict (key) do update set value = excluded.value, version = 1", [JSON.stringify(voll)]);
  await db.exec("set session_replication_role = origin");
  await db.exec("begin");
  let r;
  try {
    await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: KONTEN[wer].sub, role: "authenticated" })]);
    await db.exec("set local role authenticated");
    const g = (await db.query("select public.app_state_eigen_lesen('state:sonstige_antraege') j")).rows[0].j;
    const teil = JSON.parse(g.value);
    aendern(teil);
    const t0 = performance.now();
    await db.query("select public.app_state_eigen_schreiben('state:sonstige_antraege', $1, $2)", [JSON.stringify(teil), g.version]);
    const ms = performance.now() - t0;
    await db.exec("reset role");
    const s = (await db.query("select value, version from public.app_state where key = 'state:sonstige_antraege'")).rows[0];
    r = { wert: s.value, version: s.version, ms, gelesen: teil };
  } catch (e) { r = { fehler: `${e.code} ${e.message}` }; }
  await db.exec("rollback");
  return r;
}

beforeAll(async () => {
  W.vor = await welt(false);
  W.nach = await welt(!ROT);
}, 300000);
afterAll(async () => { for (const d of [W.vor, W.nach]) if (d) await d.close(); });

describe("S-PAIE-09 — app_state_pfad_ohne linéaire, même résultat", () => {
  it("la greffe est posée (sauf rouge)", async () => {
    const p = (await W.nach.query("select position('S-PAIE-09' in pg_get_functiondef('public.app_state_pfad_ohne(jsonb,jsonb,text[],text[],jsonb)'::regprocedure)) p")).rows[0].p;
    expect(p > 0).toBe(!ROT);
  });

  it("① chaque chemin « ohne » réel × valeurs au hasard, lecture et écriture : même sortie ou même erreur", async () => {
    const R = await regeln(W.vor);
    expect(R.length).toBeGreaterThan(40);
    expect(R.some((x) => x.pfad.includes("*fremd"))).toBe(true);
    const r = zufall(20261111);
    const IDS = [["anna-a", "email:ma@df.test"], [], ["carl-c"], ["7", "email:ma@df.test"]];
    const zaehl = { ok: 0, err: 0, gleich_eingabe: 0 };
    const diff = [];
    for (const { grund, regel, pfad } of R) {
      for (let k = 0; k < 14; k++) {
        const neu = bauen(pfad, r, regel);
        const alt = vorher(neu, pfad, r, regel);
        const rg = r() < 0.4 ? { ...regel, lesen: true } : regel;
        const args = [JSON.stringify(neu), alt === null ? null : JSON.stringify(alt), pfad, wahl(r, IDS), JSON.stringify(rg)];
        const a = await aufruf(W.vor, args);
        const b = await aufruf(W.nach, args);
        if (a !== b && diff.length < 3) diff.push({ grund, pfad, args, vor: a.slice(0, 400), nach: b.slice(0, 400) });
        if (a.startsWith("ok:")) zaehl.ok++; else zaehl.err++;
        if (a === "ok:" + JSON.stringify(neu)) zaehl.gleich_eingabe++;
      }
    }
    expect(diff, JSON.stringify(diff, null, 1)).toEqual([]);
    // la règle a bien agi le plus souvent (pas des sorties = entrées)
    expect(zaehl.ok - zaehl.gleich_eingabe, JSON.stringify(zaehl)).toBeGreaterThan(zaehl.ok / 4);
  }, 300000);

  it("② la vraie porte : un Teamleiter change un Antrag — même valeur écrite, même version", async () => {
    const voll = sonstige(300);
    const aendern = (t) => { t.antraege[3].text = "geändert"; };
    const a = await tuer(W.vor, "teamleiter", voll, aendern);
    const b = await tuer(W.nach, "teamleiter", voll, aendern);
    expect(a.fehler).toBeUndefined();
    expect(b).toEqual({ ...a, ms: b.ms });
    // la règle a agi : le Teamleiter ne voyait pas les montants, ils restent écrits
    expect(a.gelesen.antraege.some((e) => "betrag" in e && e.mitarbeiterId !== "anna-a")).toBe(false);
    expect(JSON.parse(a.wert).antraege[0].betrag).toBe(100);
  }, 300000);

  it("③ mesure : règle réelle de state:sonstige_antraege, 2 000 Anträge — nach × 3 < vor", async () => {
    const spec = (await W.vor.query("select spec from public.app_state_eigen_spec where grundschluessel = 'state:sonstige_antraege'")).rows[0].spec;
    const regel = (typeof spec === "string" ? JSON.parse(spec) : spec).ohne[0];
    const alt = sonstige(2000);
    const neu = kopie(alt);
    for (const e of neu.antraege) if (e.mitarbeiterId !== "anna-a") delete e.betrag;   // la part lue sans montants
    neu.antraege[3].text = "geändert";
    const args = (pf) => [JSON.stringify(neu), JSON.stringify(alt), pf, ["teamleiter-x"], JSON.stringify(regel)];
    const mess = async (db) => {
      let best = Infinity, out;
      for (let k = 0; k < 2; k++) {
        const t0 = performance.now();
        let v = neu;
        for (const pf of regel.pfade) v = JSON.parse((await db.query(`select (${FN})::text j`, [JSON.stringify(v), args(pf)[1], pf, ["teamleiter-x"], args(pf)[4]])).rows[0].j);
        best = Math.min(best, performance.now() - t0);
        out = v;
      }
      return { best, out };
    };
    const a = await mess(W.vor);
    const b = await mess(W.nach);
    expect(b.out).toEqual(a.out);
    expect(a.out.antraege[0].betrag).toBe(100);
    console.log(`S-PAIE-09 mesure : vor ${a.best.toFixed(0)} ms · nach ${b.best.toFixed(0)} ms`);
    expect(b.best * 3).toBeLessThan(a.best);
  }, 300000);
});
