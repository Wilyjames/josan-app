// ============================================================
//  M2.s-paie · S-PAIE-10 (11.11.2026) — migration
//  20261111420500_s_paie_10_sonstige_gardes_linear.sql
//
//  Les gardes de state:sonstige_antraege — app_state_vorschuss_garde
//  (trg_17_app_state_vorschuss) et app_state_ma_tausch_garde
//  (trg_15_app_state_ma_tausch) — relisaient une liste entière pour chaque
//  entrée.
//
//  DEUX MONDES du même décor (droits-fuites/_basis.js) : « vor » sans la
//  migration, « nach » avec. Dans chaque essai, SEULES ces deux gardes sont
//  armées (les autres déclencheurs d'app_state coupés dans la transaction,
//  puis annulée) : on juge les gardes elles-mêmes, pas ce qui les précède.
//   ① MÊME JUGEMENT : listes tirées au hasard (graine fixe) — Vorschuss et
//      Tausch à tous les statuts, ids doublons / absents / vides, changements
//      de statut, de typ, de montant, corbeille, retraits, ajouts —, écrites
//      par un Mitarbeiter, un Teamleiter, une Einsatzleitung, le Lohn : même
//      acceptation, ou même code ET même message.
//   ② MESURE : 2 000 Anträge, un dépôt de Mitarbeiter — « nach » au plus le
//      tiers de « vor ».
//  ROUGE sans la migration : S_PAIE_ROT=1 → ② tombe.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import process from "node:process";
import { basisAufbauen, KONTEN } from "../droits-fuites/_basis.js";

const MIG = "20261111420500_s_paie_10_sonstige_gardes_linear.sql";
const ROT = process.env.S_PAIE_ROT === "1";
const GARDEN = ["trg_17_app_state_vorschuss", "trg_15_app_state_ma_tausch"];
const W = {};

function zufall(saat) {
  let a = saat >>> 0;
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const wahl = (r, xs) => xs[Math.floor(r() * xs.length)];
const STATUS = ["beantragt", "genehmigt", "abgelehnt", "abgezogen", "umgesetzt", "entfallen"];

function liste(r, n) {
  const l = [];
  for (let i = 0; i < n; i++) {
    if (r() < 0.03) { l.push(wahl(r, [1, "x", null])); continue; }
    const typ = wahl(r, ["vorschuss", "vorschuss", "tausch", "tausch", "sonstige"]);
    const e = { typ, status: wahl(r, STATUS), mitarbeiterId: wahl(r, ["anna-a", "carl-c"]) };
    const w = r();
    if (w < 0.85) e.id = `s${r() < 0.08 && i ? i - 1 : i}`; else if (w < 0.9) e.id = "";   // sinon : sans id
    if (typ === "vorschuss") e.betrag = 100 + Math.floor(r() * 3);
    if (typ === "tausch") e.schichtRef = { weekTag: `KW${10 + Math.floor(r() * 3)}`, block: 0, tag: Math.floor(r() * 2) };
    if (r() < 0.08) e.geloescht = r() < 0.7;
    l.push(e);
  }
  return l;
}
function aendern(r, alt) {
  const neu = JSON.parse(JSON.stringify(alt));
  for (const e of neu) {
    if (!e || typeof e !== "object" || r() > 0.12) continue;
    const w = r();
    if (w < 0.4) e.status = wahl(r, STATUS);
    else if (w < 0.55) e.typ = wahl(r, ["vorschuss", "tausch", "sonstige"]);
    else if (w < 0.7) e.betrag = (e.betrag || 0) + 1;
    else if (w < 0.85) e.geloescht = true;
    else e.text = "neu";
  }
  for (let i = neu.length - 1; i >= 0; i--) if (r() < 0.04) neu.splice(i, 1);
  for (let i = 0; i < Math.floor(r() * 3); i++) {
    const typ = wahl(r, ["vorschuss", "tausch"]);
    const e = { id: r() < 0.9 ? `n${i}` : undefined, typ, status: wahl(r, ["beantragt", "beantragt", "genehmigt"]), mitarbeiterId: "anna-a" };
    if (typ === "tausch") e.schichtRef = { weekTag: `KW${10 + Math.floor(r() * 3)}`, block: 0, tag: Math.floor(r() * 2) };
    else e.betrag = 50;
    neu.push(e);
  }
  return neu;
}

async function welt(mitMig) {
  const db = await basisAufbauen({ ohne: mitMig ? [] : [MIG] });
  await db.exec("set session_replication_role = replica");
  await db.query("insert into public.app_state (key, value, version) values ('app:stammdaten', $1, 1) on conflict (key) do update set value = excluded.value",
    [JSON.stringify({ mitarbeiter: [{ id: "anna-a", name: "Anna Arndt", email: "ma@df.test" }, { id: "carl-c", name: "Carl Cohn" }] })]);
  await db.exec("set session_replication_role = origin");
  return db;
}
/** wer écrit neu par-dessus alt, seules les deux gardes armées ; annulé. */
async function schreiben(db, wer, alt, neu) {
  await db.exec("set session_replication_role = replica");
  await db.query("insert into public.app_state (key, value, version) values ('state:sonstige_antraege', $1, 1) on conflict (key) do update set value = excluded.value, version = 1",
    [JSON.stringify({ antraege: alt, checkins: [] })]);
  await db.exec("set session_replication_role = origin");
  await db.exec("begin");
  try {
    await db.exec("alter table public.app_state disable trigger user");
    for (const t of GARDEN) await db.exec(`alter table public.app_state enable trigger "${t}"`);
    await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: KONTEN[wer].sub, role: "authenticated" })]);
    const t0 = performance.now();
    await db.query("update public.app_state set value = $1, version = version + 1 where key = 'state:sonstige_antraege'", [JSON.stringify({ antraege: neu, checkins: [] })]);
    return { r: "ok", ms: performance.now() - t0 };
  } catch (e) { return { r: `ERR ${e.code} ${e.message}` }; } finally { await db.exec("rollback"); }
}

beforeAll(async () => {
  W.vor = await welt(false);
  W.nach = await welt(!ROT);
}, 300000);
afterAll(async () => { for (const d of [W.vor, W.nach]) if (d) await d.close(); });

describe("S-PAIE-10 — gardes Vorschuss et Tausch linéaires, même jugement", () => {
  it("la greffe est posée sur les deux gardes (sauf rouge)", async () => {
    for (const f of ["app_state_vorschuss_garde", "app_state_ma_tausch_garde"]) {
      const p = (await W.nach.query(`select position('S-PAIE-10' in pg_get_functiondef('public.${f}()'::regprocedure)) p`)).rows[0].p;
      expect(p > 0, f).toBe(!ROT);
    }
  });

  it("① listes au hasard × 4 rôles : même acceptation ou même erreur", async () => {
    const r = zufall(1111420500);
    const diff = [];
    const zaehl = {};
    for (let k = 0; k < 240; k++) {
      const alt = liste(r, Math.floor(r() * 14));
      const neu = r() < 0.1 ? liste(r, Math.floor(r() * 6)) : aendern(r, alt);
      const wer = wahl(r, ["ma", "ma", "teamleiter", "einsatzleiter", "lohn"]);
      const a = (await schreiben(W.vor, wer, alt, neu)).r;
      const b = (await schreiben(W.nach, wer, alt, neu)).r;
      if (a !== b && diff.length < 3) diff.push({ wer, alt, neu, vor: a, nach: b });
      const cle = a.startsWith("ERR") ? (a.includes("Schicht") ? "tausch" : a.includes("Vorschuss") ? "vorschuss" : "autre") : "ok";
      zaehl[cle] = (zaehl[cle] || 0) + 1;
    }
    if (process.env.S_PAIE_DIFF) console.log(JSON.stringify(zaehl));
    expect(diff, JSON.stringify(diff, null, 1)).toEqual([]);
    // les deux gardes ont jugé, et laissé passer
    expect(zaehl.ok, JSON.stringify(zaehl)).toBeGreaterThan(20);
    expect(zaehl.vorschuss, JSON.stringify(zaehl)).toBeGreaterThan(10);
    expect(zaehl.tausch, JSON.stringify(zaehl)).toBeGreaterThan(3);
  }, 300000);

  it("② mesure : 2 000 Anträge, dépôt d'un Mitarbeiter — nach × 3 < vor", async () => {
    const alt = Array.from({ length: 2000 }, (_, i) => {
      const typ = ["vorschuss", "vorschuss", "tausch", "tausch", "sonstige"][i % 5];
      const e = { id: `s${i}`, mitarbeiterId: `ma-${i % 300}`, typ, status: ["beantragt", "genehmigt", "abgelehnt", "umgesetzt"][i % 4], text: "x" };
      if (typ === "vorschuss") e.betrag = 100 + i;
      if (typ === "tausch") e.schichtRef = { weekTag: `KW${10 + (i % 40)}`, block: i % 5, tag: i % 7 };
      return e;
    });
    const neu = alt.concat([{ id: "neu", mitarbeiterId: "anna-a", typ: "tausch", status: "beantragt", schichtRef: { weekTag: "KW60", block: 0, tag: 0 } }]);
    const mess = async (db) => {
      let best = Infinity, r;
      for (let k = 0; k < 2; k++) { const x = await schreiben(db, "ma", alt, neu); r = x.r; best = Math.min(best, x.ms ?? Infinity); }
      return { best, r };
    };
    const a = await mess(W.vor);
    const b = await mess(W.nach);
    expect(a.r).toBe("ok");
    expect(b.r).toBe("ok");
    console.log(`S-PAIE-10 mesure : vor ${a.best.toFixed(0)} ms · nach ${b.best.toFixed(0)} ms`);
    expect(b.best * 3).toBeLessThan(a.best);
  }, 300000);
});
