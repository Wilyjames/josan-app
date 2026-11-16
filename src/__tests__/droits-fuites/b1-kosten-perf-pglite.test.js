// ============================================================
//  DROITS-FUITES · B1 TOUR 2 ⑥ (relecture B1, 06.11.2026) — LE COÛT DE LA PART MA.
//  Banc de coût (ZEITBAENKE : « *-perf-pglite.test.js », joué seul, un worker).
//  Un monde de la taille de la prod : state:ist ≈ 220 Ko (10 semaines × 300 cellules), conf2 et
//  durchfuehrung (60 personnes × 12 semaines), 26 semaines de plan ; eigen_viele de la MA (Bert, Sakra
//  certains jours) sur les sept clés de B1. Cible : médiane sous 100 ms (pglite).
//  ROUGE : la migration B1 du tour 1 (db8795799) — mesuré 247 ms sur ce monde (relecture : 461 ms à
//  372 Ko sur le sien) ; VERT : ce tour. DF_MESSUNG=<fichier> écrit la mesure.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import process from "node:process";
import fs from "node:fs";
import { baseAufbauen, setzen, U } from "../w4/_ma-schreiben.js";

const z2 = (n) => String(n).padStart(2, "0");
const heute = () => { const d = new Date(); d.setHours(12, 0, 0, 0); return d; };
const montagVon = (d) => { const m = new Date(d); m.setDate(m.getDate() - ((m.getDay() + 6) % 7)); return m; };
const tagVon = (mon) => { const e = new Date(mon); e.setDate(e.getDate() + 6);
  return `${z2(mon.getDate())}.${z2(mon.getMonth() + 1)}-${z2(e.getDate())}.${z2(e.getMonth() + 1)}.${String(e.getFullYear()).slice(2)}`; };
const zelle = (fn, name, id) => [fn, name, "", "", id];
const leer = () => ["", "", "", "", ""];
const zeile = (tage) => Array.from({ length: 7 }, (_, d) => tage[d] || leer());

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(wer, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: U[wer], role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
beforeAll(async () => {
  db = await baseAufbauen();
  await setzen(db, "app:stammdaten", { firma: "Josan", schreibrechte: {}, mitarbeiter: [{ id: "bert-b", name: "Bert Brandt" }] });
}, 600000);
afterAll(async () => { if (db) await db.close(); });

// ⑥ LE COÛT. Un monde de la taille de la prod (state:ist ≈ 150 Ko, conf2 et durchfuehrung, 26 semaines de plan,
// 60 personnes) ; eigen_viele de la MA sur les sept clés. Avant (sans la fenêtre ni le prédicat matérialisé) :
// mesuré par le coordinateur 461 ms à 372 Ko. La cible : sous 100 ms (médiane de 9 après 2 tours d'échauffement, pglite).
describe("B1 tour 2 · ⑥ le coût de la projection", () => {
  it("eigen_viele (MA, 7 clés, ≈ 370 Ko) : médiane sous 100 ms", async () => {
    const leute = Array.from({ length: 60 }, (_, i) => ({ id: `p-${i}`, name: `Person ${z2(i)}` }));
    leute[0] = { id: "bert-b", name: "Bert Brandt" };
    const ist = {}, conf2 = {}, durch = {}, tags = [];
    for (let w = -20; w < 6; w += 1) {
      const mon = montagVon(heute()); mon.setDate(mon.getDate() + 7 * w);
      const tag = tagVon(mon); tags.push(tag);
      const blocks = Array.from({ length: 12 }, (_, b) => ({ a: `B${b}`, rn: "", t: Array(7).fill(`B${b}`), d: [], m: [],
        p: Array.from({ length: 5 }, (_, pi) => zeile(Object.fromEntries(Array.from({ length: 5 }, (_, d) => {
          const p = leute[(b * 5 + pi + d + w + 60) % 60]; return [d, zelle(pi === 0 ? "SAKRA" : "100", p.name, p.id)]; })))) }));
      await setzen(db, `plan:week:${tag}`, { tag, monday: `${mon.toISOString().slice(0, 10)}T00:00:00.000Z`, blocks });
      if (w >= -4) for (let b = 0; b < 12; b += 1) for (let pi = 0; pi < 5; pi += 1) for (let d = 0; d < 5; d += 1)
        ist[`${tag}_${b}_${d}_${pi}`] = { von: "07:00", bis: "15:30", st: "ok", pause: 30 };
      if (w >= -6) for (const p of leute) {
        conf2[`${tag}_${p.name.toLowerCase()}`] = { ts: 1, schichten: Object.fromEntries([0, 1, 2, 3, 4].map((d) => [`b${d}:t${d}:p${d % 5}`, { st: "ok" }])) };
        durch[`${tag}_${p.name.toLowerCase()}`] = { ts: 1, schichten: { "b0:t1:p0": { st: "durchgefuehrt" } } };
      }
    }
    const welt = { "state:ist": ist, "state:conf2": conf2, "state:durchfuehrung": durch };
    for (const [key, v] of Object.entries(welt)) await setzen(db, key, v);
    await setzen(db, "plan:index", tags);
    const groesse = (await q("select sum(length(value))::int n from public.app_state where key = any($1)", [["state:ist", "state:conf2", "state:durchfuehrung", "state:conf", "state:wa", "state:verf", "state:qualis"]]))[0].n;
    const zeiten = [];
    const lesen = () => als("bert", () => q("select * from public.app_state_eigen_viele_lesen($1::text[])",
      [["state:ist", "state:conf", "state:conf2", "state:verf", "state:wa", "state:qualis", "state:durchfuehrung"]]));
    await lesen(); await lesen();   // échauffement (compilation des plans, JIT de la machine)
    for (let i = 0; i < 9; i += 1) {
      const t0 = performance.now();
      await als("bert", () => q("select * from public.app_state_eigen_viele_lesen($1::text[])",
        [["state:ist", "state:conf", "state:conf2", "state:verf", "state:wa", "state:qualis", "state:durchfuehrung"]]));
      zeiten.push(performance.now() - t0);
    }
    zeiten.sort((a, b) => a - b);
    const median = zeiten[4];
    const bericht = `[B1 tour 2 ⑥] ${Math.round(groesse / 1024)} Ko · eigen_viele (MA) : médiane ${median.toFixed(1)} ms (${zeiten.map((x) => x.toFixed(0)).join(", ")})`;
    console.log(bericht);
    if (process.env.DF_MESSUNG) fs.appendFileSync(process.env.DF_MESSUNG, bericht + "\n");
    expect(groesse).toBeGreaterThan(300 * 1024);
    expect(median).toBeLessThan(100);
  }, 600000);

  // TOUR 3 (mineur b) : la maId de la cellule vaut pour TOUTES les semaines — le pire cas : des entrées ist
  // dans 16 semaines HORS de la fenêtre (J − 140 … J − 35 ; une sur deux sans maId), chacune fait lire son plan.
  it("tour 3 (b) : + 16 semaines anciennes dans state:ist — médiane mesurée, sous 100 ms", async () => {
    const ist = JSON.parse((await q("select value from public.app_state where key = 'state:ist'"))[0].value);
    for (let w = -20; w < -4; w += 1) {
      const mon = montagVon(heute()); mon.setDate(mon.getDate() + 7 * w);
      const tag = tagVon(mon);
      for (let b = 0; b < 12; b += 1) for (let d = 0; d < 5; d += 1)
        ist[`${tag}_${b}_${d}_0`] = { von: "07:00", bis: "15:30", st: "bestaetigt", ...(b % 2 ? { maId: `p-${b}` } : {}) };
    }
    await setzen(db, "state:ist", ist);
    const keys = ["state:ist", "state:conf", "state:conf2", "state:verf", "state:wa", "state:qualis", "state:durchfuehrung"];
    const lesen = () => als("bert", () => q("select * from public.app_state_eigen_viele_lesen($1::text[])", [keys]));
    await lesen(); await lesen();
    const zeiten = [];
    for (let i = 0; i < 9; i += 1) { const t0 = performance.now(); await lesen(); zeiten.push(performance.now() - t0); }
    zeiten.sort((a, b) => a - b);
    const groesse = (await q("select sum(length(value))::int n from public.app_state where key = any($1)", [keys]))[0].n;
    const bericht = `[B1 tour 3 b] ${Math.round(groesse / 1024)} Ko, ist sur 26 semaines · eigen_viele (MA) : médiane ${zeiten[4].toFixed(1)} ms (${zeiten.map((x) => x.toFixed(0)).join(", ")})`;
    console.log(bericht);
    if (process.env.DF_MESSUNG) fs.appendFileSync(process.env.DF_MESSUNG, bericht + "\n");
    expect(zeiten[4]).toBeLessThan(100);
  }, 600000);
});
