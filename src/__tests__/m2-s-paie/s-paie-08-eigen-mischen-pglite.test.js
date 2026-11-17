// ============================================================
//  M2.s-paie · S-PAIE-08 (11.11.2026) — migration
//  20261111420300_s_paie_08_eigen_mischen_liste_linear.sql
//
//  app_state_eigen_mischen (la part renvoyée par une session, fondue dans la
//  valeur entière : specs à « teile ») recopiait la liste à chaque élément.
//
//  DEUX MONDES du même décor (droits-fuites/_basis.js) : « vor » sans la
//  migration, « nach » avec.
//   ① MÊME RÉSULTAT : pour chacune des specs réelles à « teile »
//      (app_state_eigen_spec : sonstige_antraege, fuelreq, fuhrpark, notation,
//      verwaltung ; part de base ET part « ma » quand elle existe), des valeurs
//      tirées au hasard (graine fixe) et une part renvoyée — tirée de la
//      projection serveur puis changée (champ, retrait, ajout), ou changée au
//      hasard — même sortie à l'octet, ou même code ET même message d'erreur.
//   ② LA VRAIE PORTE : un Mitarbeiter dépose un Antrag dans
//      state:sonstige_antraege (app_state_eigen_schreiben, tous les
//      déclencheurs) : même valeur écrite.
//   ③ MESURE : la fonction seule, 2 000 entrées — « nach » au plus le tiers
//      de « vor ».
//  ROUGE sans la migration : S_PAIE_ROT=1 → ③ tombe.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import process from "node:process";
import { basisAufbauen, KONTEN } from "../droits-fuites/_basis.js";

const MIG = "20261111420300_s_paie_08_eigen_mischen_liste_linear.sql";
const ROT = process.env.S_PAIE_ROT === "1";
const W = {};
const IDS = ["anna-a", "email:ma@df.test"];
const NAME = "anna arndt";

function zufall(saat) {
  let a = saat >>> 0;
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const wahl = (r, xs) => xs[Math.floor(r() * xs.length)];

/** Une valeur entière tirée au hasard, à la forme de la spec. */
function vollFuer(spec, r) {
  const o = {};
  const ids = {};
  for (const t of spec.teile || []) {
    const form = t.form || "liste";
    if (form === "wert") { o[t.feld] = r() < 0.5 ? { a: 1 } : [1, 2]; continue; }
    if (form === "objekt") {
      o[t.feld] = {};
      for (const k of ["anna-a", "carl-c", "dora-d"]) if (r() < 0.7) o[t.feld][k] = { anspruch: Math.floor(r() * 30), rest: 3 };
      continue;
    }
    const idFelder = Array.isArray(t.id) ? t.id[0] : ["id"];
    const n = Math.floor(r() * 9);
    const liste = [];
    ids[t.teil || t.feld] = [];
    for (let i = 0; i < n; i++) {
      const e = { x: Math.floor(r() * 5), notiz: wahl(r, ["a", "b"]) };
      if (r() > 0.08) for (const f of idFelder) e[f] = `${t.feld}-${f}-${r() < 0.1 && i ? i - 1 : i}`;   // parfois sans id, parfois doublon
      const eig = t.eigen || {};
      for (const f of eig.felder || []) { const w = r(); if (w < 0.45) e[f] = "anna-a"; else if (w < 0.85) e[f] = "carl-c"; }
      for (const f of eig.namen || []) if (r() < 0.4) e[f] = wahl(r, ["Anna Arndt", "Carl Cohn"]);
      for (const f of eig.enthaelt || []) e[f] = r() < 0.5 ? ["anna-a", "carl-c"] : ["carl-c"];
      for (const v of eig.verweis || []) { const ziel = ids[v.teil] || []; if (ziel.length && r() < 0.7) e[v.feld] = wahl(r, ziel); }
      for (const f of t.fremd_felder || []) if (!(f in e) && r() < 0.3) e[f] = `w${i}`;
      for (const [k, erl] of Object.entries(t.erlaubt || {})) e[k] = r() < 0.7 ? wahl(r, erl) : "anders";
      for (const u of t.unter_eigen || []) e[u] = { "anna-a": { text: "ja" }, "carl-c": { text: "nein" } };
      for (const g of t.geschuetzt || []) if (r() < 0.3) e[g] = "geschützt";
      if (e.id) ids[t.teil || t.feld].push(e.id);
      liste.push(e);
    }
    o[t.feld] = liste;
  }
  return o;
}
/** La part renvoyée : la projection, changée comme un écran le ferait. */
function neuAus(teil, spec, r, voll) {
  const neu = JSON.parse(JSON.stringify(r() < 0.8 ? teil : voll));
  const frei = r() < 0.2;   // une part sur cinq : changée au hasard (refus attendus)
  const mein = (t, e) => e && typeof e === "object" && ((t.eigen || {}).felder || []).some((g) => e[g] === "anna-a");
  for (const t of spec.teile || []) {
    const f = t.feld;
    const modus = t.schreiben || "nein";
    if (!frei && modus === "nein") continue;   // un écran ne touche pas une partie en lecture seule
    if (Array.isArray(neu[f])) {
      const w = r();
      const eigene = neu[f].filter((e) => mein(t, e));
      if (w < 0.35 && (frei ? neu[f] : eigene).length) {
        const e = wahl(r, frei ? neu[f] : eigene);
        if (e && typeof e === "object") { if (t.eigen_aenderbar) for (const k of t.eigen_aenderbar) e[k] = { "anna-a": { text: "neu" } }; else e.x = 99; }
      } else if (w < 0.45 && (frei || modus === "eigen") && (frei ? neu[f] : eigene).length) {
        const e = wahl(r, frei ? neu[f] : eigene); neu[f].splice(neu[f].indexOf(e), 1);
      } else if (w < 0.7 && (frei || modus === "eigen" || modus === "anhaengen")) {
        const e = { id: `${f}-neu-${Math.floor(r() * 3)}`, x: 1 };
        for (const g of (t.eigen || {}).felder || []) e[g] = frei && r() < 0.3 ? "carl-c" : "anna-a";
        for (const v of (t.eigen || {}).verweis || []) { const z = (neu[v.teil] || []).find((q) => q && q.id); if (z) e[v.feld] = z.id; }
        for (const [k, erl] of Object.entries(t.erlaubt || {})) e[k] = frei && r() < 0.3 ? "anders" : erl[0];
        if (r() < 0.5) neu[f].push(e); else neu[f].unshift(e);
      } else if (frei && w < 0.8 && neu[f].length) {
        const e = wahl(r, neu[f]); if (e && typeof e === "object") for (const g of (t.eigen || {}).felder || []) e[g] = "carl-c";
      } else if (frei && neu[f].length) {
        const e = wahl(r, neu[f]); if (e && typeof e === "object") for (const g of Object.keys(t.fremd_aenderbar || {})) e[g] = wahl(r, ["anna-a", "carl-c", null]);
      }
    } else if (neu[f] && typeof neu[f] === "object" && t.form === "objekt") {
      const erst = r() < 0.5; if (erst) neu[f]["anna-a"] = { anspruch: 7 }; else if (frei && r() < 0.5) neu[f]["carl-c"] = { anspruch: 1 };   // deux tirages distincts : le premier est nommé
    }
  }
  if (frei && r() < 0.2) return [1, 2];   // valeur illisible
  return neu;
}
async function mischen(db, spec, voll, neu) {
  try {
    const r = await db.query("select public.app_state_eigen_mischen($1::jsonb, $2::jsonb, $3::jsonb, $4::text[], $5)::text v",
      [JSON.stringify(spec), JSON.stringify(voll), JSON.stringify(neu), IDS, NAME]);
    // updatedAt / erledigtAm : now() du bloc Stellungnahme (non greffé) — l'horloge de chaque base ; le générateur ne les pose jamais
    return { ok: r.rows[0].v.replace(/"(updatedAt|erledigtAm)": "\d{4}-\d\d-\d\dT[^"]+"/g, '"$1": "<now>"') };
  } catch (e) { return { code: e.code, text: String(e.message) }; }
}

beforeAll(async () => {
  W.vor = await basisAufbauen({ ohne: [MIG] });
  W.nach = await basisAufbauen({ ohne: ROT ? [MIG] : [] });
  for (const db of [W.vor, W.nach]) {
    await db.exec("set session_replication_role = replica");
    await db.query("insert into public.app_state (key, value, version) values ('app:stammdaten', $1, 1) on conflict (key) do update set value = excluded.value",
      [JSON.stringify({ mitarbeiter: [{ id: "anna-a", name: "Anna Arndt", email: "ma@df.test" }, { id: "carl-c", name: "Carl Cohn" }] })]);
    await db.exec("set session_replication_role = origin");
  }
  const rows = (await W.vor.query("select grundschluessel g, spec from public.app_state_eigen_spec order by 1")).rows;
  W.specs = [];
  for (const { g, spec } of rows) {
    const basis = { ...spec }; delete basis.ma; delete basis.dispo;
    if (Array.isArray(basis.teile)) W.specs.push([g + " (base)", basis]);
    if (spec.ma && Array.isArray(spec.ma.teile)) W.specs.push([g + " (ma)", spec.ma]);
  }
}, 300000);
afterAll(async () => { for (const d of [W.vor, W.nach]) if (d) await d.close(); });

describe("S-PAIE-08 — app_state_eigen_mischen : la liste sans recopie", () => {
  it("① specs réelles × valeurs au hasard : même sortie, ou même code et même message", async () => {
    expect(W.specs.length).toBeGreaterThanOrEqual(5);
    const r = zufall(42011);
    const zaehler = {};
    for (const [name, spec] of W.specs) {
      zaehler[name] = { ok: 0, refus: 0 };
      for (let i = 0; i < 250; i++) {
        const voll = vollFuer(spec, r);
        const teil = JSON.parse((await W.vor.query("select public.app_state_eigen_lesen_projektion($1::jsonb, $2::jsonb, $3::text[], $4)::text v",
          [JSON.stringify(spec), JSON.stringify(voll), IDS, NAME])).rows[0].v || "{}");
        const neu = neuAus(teil, spec, r, voll);
        const a = await mischen(W.vor, spec, voll, neu);
        const b = await mischen(W.nach, spec, voll, neu);
        if (JSON.stringify(a) !== JSON.stringify(b) && process.env.S_PAIE_DIFF) {
          const x = JSON.stringify(a), y = JSON.stringify(b); let k = 0; while (x[k] === y[k]) k++;
          console.log("DIFF", name, i, x.slice(Math.max(0, k - 120), k + 120), "\n   vs", y.slice(Math.max(0, k - 120), k + 120));
        }
        expect(b, `${name} n°${i}`).toEqual(a);
        if (a.ok !== undefined) zaehler[name].ok++; else zaehler[name].refus++;
      }
    }
    console.log("S-PAIE-08 ① :", JSON.stringify(zaehler));
    // chaque spec a des fusions réussies ET des refus : les deux chemins sont comparés
    for (const [name, z] of Object.entries(zaehler)) {
      expect(z.ok, name).toBeGreaterThan(20);
      expect(z.refus, name).toBeGreaterThan(5);
    }
  }, 900000);

  it("② la vraie porte : un Mitarbeiter dépose un Antrag (sonstige_antraege) — même valeur écrite", async () => {
    const voll = { antraege: Array.from({ length: 300 }, (_, i) => ({ id: `s${i}`, mitarbeiterId: i % 7 === 0 ? "anna-a" : `ma-${i}`, typ: "sonstige", status: "beantragt", text: "x" })), checkins: [] };
    const werte = [];
    for (const db of [W.vor, W.nach]) {
      await db.exec("set session_replication_role = replica");
      await db.query("insert into public.app_state (key, value, version) values ('state:sonstige_antraege', $1, 1) on conflict (key) do update set value = excluded.value, version = 1", [JSON.stringify(voll)]);
      await db.exec("set session_replication_role = origin");
      await db.exec("begin");
      await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: KONTEN.ma.sub, role: "authenticated" })]);
      await db.exec("set local role authenticated");
      const g = (await db.query("select public.app_state_eigen_lesen('state:sonstige_antraege') j")).rows[0].j;
      const teil = JSON.parse(g.value);
      teil.antraege.push({ id: "neu", mitarbeiterId: "anna-a", typ: "sonstige", status: "beantragt", text: "y" });
      const aus = (await db.query("select public.app_state_eigen_schreiben('state:sonstige_antraege', $1, $2) j", [JSON.stringify(teil), g.version])).rows[0].j;
      await db.exec("reset role");
      werte.push({ aus, wert: (await db.query("select value from public.app_state where key = 'state:sonstige_antraege'")).rows[0].value });
      await db.exec("rollback");
    }
    expect(werte[1]).toEqual(werte[0]);
    expect(JSON.parse(werte[0].wert).antraege.length).toBe(301);
  }, 300000);

  it("③ mesure : 2 000 entrées — au plus le tiers du temps d'avant", async () => {
    const spec = W.specs.find(([n]) => n.startsWith("state:sonstige_antraege"))[1];
    const voll = { antraege: Array.from({ length: 2000 }, (_, i) => ({ id: `s${i}`, mitarbeiterId: `ma-${i % 300}`, typ: "sonstige", status: "beantragt", text: "x" })), checkins: [] };
    const teil = JSON.parse((await W.vor.query("select public.app_state_eigen_lesen_projektion($1::jsonb, $2::jsonb, $3::text[], $4)::text v",
      [JSON.stringify(spec), JSON.stringify(voll), IDS, NAME])).rows[0].v);
    teil.antraege.push({ id: "neu", mitarbeiterId: "anna-a", typ: "sonstige", status: "beantragt", text: "y" });
    const ms = {};
    for (const [name, db] of Object.entries({ vor: W.vor, nach: W.nach })) {
      let best = Infinity, aus;
      for (let i = 0; i < 2; i++) { const t = performance.now(); aus = await mischen(db, spec, voll, teil); best = Math.min(best, performance.now() - t); }
      expect(aus.ok).toBeDefined();
      ms[name] = Math.round(best);
    }
    console.log("S-PAIE-08 ③ ms (PGlite) :", JSON.stringify(ms));
    expect(ms.nach * 3).toBeLessThan(ms.vor);
  }, 300000);
});
