// ============================================================
//  BANC · HOTFIX 13.11 — ARBEITSZEITREGELUNG AUS = AUCUN AVERTISSEMENT ArbZG.
//
//  Ordre du propriétaire : quand `read_from["planung:arbzg_streng"]` ≠ « an »,
//  aucun contrôle ni avertissement ArbZG ne s'affiche : puces du plan, liste
//  des conflits, Assistent, Beifahrer (Lage), Vorwarnung, aperçu « Handeln ».
//
//  ROUGE AVANT : `src/modules/assistent/arbzgRegelung.js` n'existait pas ;
//  `arbzgMap` était lu sans garde par App.jsx (l.4513, 6298, 7156), par
//  `assistCtx.js` et par `vorwarnen.js` ; la ligne « die ArbZG-Tür ist aus »
//  s'écrivait dans l'aperçu ; la pastille de repos (§5) n'avait aucune garde.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { arbzgMap } from "../lib/planungsAssistent.js";
import { _readFromFuerBank } from "../data/backendFlag.js";
import { PLAN_REGEL } from "../lib/smart/beifahrerPlan.js";

const R = (p) => fs.readFileSync(path.join(process.cwd(), p), "utf8");
const modul = await import("../modules/assistent/arbzgRegelung.js").catch(() => null);
const vw = await import("../modules/assistent/vorwarnen.js");
const hd = await import("../modules/assistent/handeln.js");
const sch = await import("../modules/assistent/josanSchalter.js");
const ctxMod = await import("../lib/assistent/assistCtx.js");

const leer7 = () => Array.from({ length: 7 }, () => ({}));
function kasten(titel, tage, name) {
  const titles = Array(7).fill(""); const days = leer7();
  for (const [d, uhrzeit] of Object.entries(tage)) { titles[d] = titel; days[d] = { uhrzeit, kunde: "Musterbahn" }; }
  return { titles, days, pers: [{ perDay: leer7().map((x, d) => (tage[d] ? { gemeldet: name, funktion: "150 SA", abgerechnet: "", maId: "" } : x)) }] };
}
//  Deux infractions : treize heures le lundi ; sept heures de repos lundi → mardi.
const WOCHE = {
  tag: "KW40", monday: new Date(2026, 8, 28),
  blocks: [
    kasten("Musterstadt Lang", { 0: "05:00-18:00" }, "Adel Muster"),
    kasten("Musterstadt Spät", { 0: "14:00-22:00" }, "Stefan Beispiel"),
    kasten("Musterstadt Früh", { 1: "05:00-13:00" }, "Stefan Beispiel"),
  ],
};
const AN = () => true, AUS = () => false;

afterEach(() => { _readFromFuerBank(null); sch.setJosanSchalterLeser(null); });

describe("hotfix 13.11 · Arbeitszeitregelung", () => {
  it("① la semaine du banc porte bien des infractions (mesure pure inchangée)", () => {
    expect(Object.keys(arbzgMap(WOCHE)).length).toBeGreaterThan(0);
  });

  it("② l'aiguillage existe et lit planung:arbzg_streng (an seulement)", () => {
    expect(modul).not.toBeNull();
    _readFromFuerBank({ "planung:arbzg_streng": "an" });
    expect(modul.arbzgRegelungAn()).toBe(true);
    _readFromFuerBank({ "planung:arbzg_streng": "aus" });
    expect(modul.arbzgRegelungAn()).toBe(false);
    _readFromFuerBank(null);
    expect(modul.arbzgRegelungAn()).toBe(false);
  });

  it("③ arbzgMapGeregelt : AUS → carte vide ; AN → la carte de arbzgMap", () => {
    expect(Object.keys(modul.arbzgMapGeregelt(WOCHE, AUS))).toHaveLength(0);
    expect(modul.arbzgMapGeregelt(WOCHE, AN)).toEqual(arbzgMap(WOCHE));
    _readFromFuerBank({ "planung:arbzg_streng": "aus" });
    expect(Object.keys(modul.arbzgMapGeregelt(WOCHE))).toHaveLength(0);
  });

  it("④ Beifahrer : AUS → aucune phrase repos/plafond ; AN → elles sont là", () => {
    const e = { week: WOCHE, jetzt: "2026-09-01" };
    const regeln = [PLAN_REGEL.RUHE, PLAN_REGEL.TAG_PLAFOND];
    const an = modul.beifahrerPlanQuelleGeregelt(e, AN) || [];
    expect(an.some((s) => regeln.includes(s.regel))).toBe(true);
    const aus = modul.beifahrerPlanQuelleGeregelt(e, AUS) || [];
    expect(aus.some((s) => regeln.includes(s.regel))).toBe(false);
  });

  it("⑤ Vorwarnung : AUS → aucune phrase « Arbeitszeitgesetz » ; AN → une phrase", () => {
    sch.setJosanSchalterLeser(() => ({ "josan.vorwarnen": "ein" }));
    const lauf = (s) => vw.vorwarnungen({ drole: "chefin", week: WOCHE, jetzt: "2026-10-01T07:00:00.000Z", arbzgSchalter: s }).saetze;
    expect(lauf(AN).some((x) => x.art === vw.VORWARN_ART.ARBZG)).toBe(true);
    expect(lauf(AUS).some((x) => x.art === vw.VORWARN_ART.ARBZG)).toBe(false);
    expect(vw.vorwarnungen({ drole: "chefin", week: WOCHE }).saetze.some((x) => x.art === vw.VORWARN_ART.ARBZG)).toBe(false);
  });

  it("⑥ App.jsx : arbzgMap et beifahrerPlanQuelle passent par l'aiguillage ; la pastille de repos est gardée", () => {
    const app = R("src/legacy/App.jsx");
    expect(app).toMatch(/import \{[^}]*arbzgMapGeregelt, beifahrerPlanQuelleGeregelt as beifahrerPlanQuelle, arbzgRegelungAn[^}]*\} from "\.\.\/modules\/assistent\/arbzgRegelung\.js"/);
    expect(app).not.toMatch(/import \{[^}]*\bbeifahrerPlanQuelle\b[^}]*\} from "\.\.\/lib\/smart\/beifahrerPlan\.js"/);
    expect(app).not.toMatch(/[^.\w]arbzgMap\(/);   // les trois lecteurs (l.4513, 6298, 7156) lisent arbzgMapGeregelt
    expect((app.match(/arbzgMapGeregelt\(week\)/g) || []).length).toBe(3);
    expect(app).toMatch(/const ruheChip=\(name,weekTag,tag\)=>\{if\(!arbzgRegelungAn\(\)\)return null;/);
  });

  it("⑦ assistCtx : AUS → aucune carte ArbZG pour l'Assistent", () => {
    const src = R("src/lib/assistent/assistCtx.js");
    expect(src).toMatch(/arbzgMapGeregelt/);
    expect(src).not.toMatch(/const arbzg = arbzgMap\(week\)/);
    expect(typeof ctxMod).toBe("object");
  });

  it("⑧ Handeln : AUS → pas de ligne « die ArbZG-Tür ist aus »", () => {
    const src = R("src/modules/assistent/handeln.js");
    expect(src).toMatch(/\} else if \(arbzgRegelungAn\(t\.arbzgSchalter \|\| null\)\) \{/);
    expect(typeof hd).toBe("object");
  });
});
