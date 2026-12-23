// ============================================================
//  K3 PLAN-WOCHE · 30.10.2026 — Audit 05-M3 : `plan:index` relit la
//  DIFFÉRENCE, pas toutes les semaines.
//
//  ① le bloc `plan:index` de `refresh`, pris VERBATIM dans App.jsx, tourne
//    avec un dépôt qui compte ses lectures : 40 semaines dans l'index, une
//    ajoutée → 1 readWeek (vorher 41) ; une retirée → 0 readWeek, elle quitte
//    l'écran ;
//  ② `tout` (visibilitychange, filet 15 s) relit toujours tout ;
//  ③ une semaine en frappe garde sa version locale ;
//  ④ une rafale index + plan:week:X relit X par sa propre clé.
//  ROUGE SANS LE FIX : App.jsx de ad11ace5f → ① 41 lectures.
// ============================================================
import { wochenVorleser } from "../../lib/wochenNachlesen1223.js";   // K11 23.12, clé absente : lit semaine par semaine, comme avant
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import { indexDifferenz, indexMischen } from "../../lib/indexDifferenz.js";
import { wochenBehalten } from "../../lib/refreshLauf.js";
import { wochenVorleser } from "../../lib/wochenNachlesen1223.js";   // K11 23.12 : la même ligne d'App.jsx prépare la lecture par vagues (le vrai module, clé éteinte)

const APP = readFileSync(path.join(process.cwd(), "src", "legacy", "App.jsx"), "utf8");
const bis = (a, b) => { const i = APP.indexOf(a); expect(i, a).toBeGreaterThan(-1); const j = APP.indexOf(b, i); expect(j, b).toBeGreaterThan(i); return APP.slice(i, j); };
// Le bloc de l'index, et la ligne qui choisit les semaines relues par leur clé.
const BLOC = bis('      if(tout||keys.has("plan:index")){', "      // n°283 : la garde se juge DEUX fois");
const TAGS = bis("      const wochenTags=", "\n");
// S-INDEX-08 (32b) : la vague passe par wochenLesen(welle,{basis:false,werfen:true}) ; doublure = son chemin `einzeln` (readWeek par tag, la première erreur remonte).
const wl = (repo) => (w, { basis, werfen } = {}) => Promise.all(w.map((t) => repo.readWeek(t, { basis }).catch((e) => { if (werfen) throw e; return null; })));
const inBloecken = (xs, n) => { const r = []; for (let i = 0; i < xs.length; i += n) r.push(xs.slice(i, i + n)); return r; };

const tagVon = (i) => `T${String(i).padStart(3, "0")}`;
const woche = (i, v = 0) => ({ tag: tagVon(i), monday: new Date(Date.UTC(2026, 0, 5 + 7 * i)).toISOString(), blocks: [], v });

async function lauf({ start, index, tout = false, keys = ["plan:index"], tipp = [] }) {
  let d = { weeks: start.map((i) => woche(i)) };
  const gelesen = [];
  const indexStand = { current: start.map(tagVon) };
  const planungRepository = {
    listWeeks: async () => index.map(tagVon),
    readWeek: async (t) => { gelesen.push(t); return woche(Number(t.slice(1)), 1); },
  };
  const ks = new Set(keys);
  const inTipparbeit = (t) => tipp.includes(t);
  const deps = { wochenVorleser, tout, keys: ks, indexStand, planungRepository, wochenLesen: wl(planungRepository), wochenVorleser, inBloecken, inTipparbeit, planBasisUebernehmen: () => {},
    indexDifferenz, indexMischen, wochenBehalten, verankerRef: { current: null }, setWi: () => {}, wocheNeuVerankern: (a, b, i) => i,
    setData: (fn) => { d = fn(d); } };
  const n = Object.keys(deps);
  const wochenTags = new Function(...n, `"use strict"; ${TAGS.trim()}\n return wochenTags;`)(...n.map((k) => deps[k]));
  await new Function(...n, `"use strict"; return (async () => { ${BLOC} })();`)(...n.map((k) => deps[k]));
  return { d, gelesen, wochenTags, indexStand };
}
const range = (a, b) => Array.from({ length: b - a }, (_, i) => a + i);

describe("05-M3 · plan:index liest nur die Differenz", () => {
  it("① eine Woche angelegt (40 im Index) : 1 readWeek statt 41", async () => {
    const r = await lauf({ start: range(0, 40), index: range(0, 41) });
    expect(r.gelesen).toEqual([tagVon(40)]);
    expect(r.d.weeks.map((w) => w.tag)).toEqual(range(0, 41).map(tagVon));
    expect(r.indexStand.current.length).toBe(41);
  });

  it("①b eine Woche entfernt : 0 readWeek, sie verlässt den Schirm", async () => {
    const r = await lauf({ start: range(0, 40), index: range(0, 40).filter((i) => i !== 7) });
    expect(r.gelesen).toEqual([]);
    expect(r.d.weeks.some((w) => w.tag === tagVon(7))).toBe(false);
    expect(r.d.weeks.length).toBe(39);
  });

  it("② tout : weiterhin alles", async () => {
    const r = await lauf({ start: range(0, 10), index: range(0, 10), tout: true });
    expect(r.gelesen.length).toBe(10);
  });

  it("③ Woche in Tipparbeit bleibt lokal, auch wenn sie aus dem Index fällt", async () => {
    const r = await lauf({ start: range(0, 5), index: range(0, 4), tipp: [tagVon(4)] });
    expect(r.d.weeks.find((w) => w.tag === tagVon(4)).v).toBe(0);
  });

  it("④ Rafale index + plan:week:X : X über seinen eigenen Schlüssel", async () => {
    const r = await lauf({ start: range(0, 5), index: range(0, 6), keys: ["plan:index", "plan:week:" + tagVon(2)] });
    expect(r.wochenTags).toEqual([tagVon(2)]);
    expect(r.gelesen).toEqual([tagVon(5)]);
  });

  it("⑥ readWeek wirft : der Index-Stand rückt nicht vor, der nächste Lauf liest die neue Woche wieder", async () => {
    let d = { weeks: range(0, 3).map((i) => woche(i)) };
    const indexStand = { current: range(0, 3).map(tagVon) };
    let wirft = true; const gelesen = [];
    const planungRepository = { listWeeks: async () => range(0, 4).map(tagVon),
      readWeek: async (t) => { gelesen.push(t); if (wirft) throw new Error("Netz"); return woche(Number(t.slice(1)), 1); } };
    const deps = { tout: false, keys: new Set(["plan:index"]), indexStand, planungRepository, wochenLesen: wl(planungRepository), inBloecken, inTipparbeit: () => false,
      planBasisUebernehmen: () => {}, indexDifferenz, indexMischen, wochenBehalten, verankerRef: { current: null }, setWi: () => {},
      wocheNeuVerankern: (a, b, i) => i, setData: (fn) => { d = fn(d); } };
    const n = Object.keys(deps);
    const lauf = () => new Function(...n, `"use strict"; return (async () => { ${BLOC} })();`)(...n.map((k) => deps[k]));
    await expect(lauf()).rejects.toThrow("Netz");
    expect(indexStand.current.length, "Stand nicht vorgerückt").toBe(3);
    wirft = false;
    await lauf();
    expect(gelesen).toEqual([tagVon(3), tagVon(3)]);
    expect(d.weeks.length).toBe(4);
  });

  it("⑤ indexDifferenz ohne bekannten Index : null (alles wie vorher)", () => {
    expect(indexDifferenz(null, ["a"])).toBeNull();
    expect(indexDifferenz(["a", "b"], ["b", "c"])).toEqual({ neu: ["c"], weg: ["a"] });
  });
});
