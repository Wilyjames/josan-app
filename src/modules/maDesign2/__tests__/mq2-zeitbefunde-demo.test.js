// ============================================================
//  08.11 · MA-DESIGN-2b (jeton A) — le sidecar du Lohn-Manager du monde démo arrive à l'écran.
//  App.jsx (branche démo de chargerDonnees) pose `setZeitbefundeS(S.zeitbefunde||null)` ; sans cet appel,
//  `befundKarte` ne lit pas la correction « abrechnung » du Fr 06.11 (monde palette) :
//  la ligne dit « Ist fehlt » et « Ist-Zeit fehlt » vaut 2 au lieu de 1 (stunden.png).
//   ① la ligne d'App.jsx (dans la branche démo, sur la ligne de code setLnStateS…) ;
//   ② monde palette + sidecar → Fr 06.11 « korr » (abgerechnet), une seule Ist fehlt (Di 03.11) ;
//   ③ mutant : sans sidecar (ce que donne l'appel retiré) → Fr 06.11 « plan », deux Ist fehlt.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { paletteWelt } from "../../ma-design/seedPalette.js";
import * as plan from "../seedPalette.plan.js";
import * as stunden from "../seedPalette.stunden.js";
import { allEinsaetze } from "../../../lib/woche.js";
import { dayDate } from "../../../lib/dates.js";
import { befundKarte } from "../../zeitbefund/leser.js";
import { spiegelFuer } from "../../zeitbefund/spiegel.js";
import { maStundenTeilen } from "../../zeitbefund/maStundenZeitraum.js";
import { zeile } from "../stunden/Stunden.jsx";

const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
const JETZT = new Date("2026-11-09T10:00:00");

function zeilen(zusatz) {
  const welt = paletteWelt({ stammdaten: {}, weeks: [] }, {
    "./maDesign2/seedPalette.plan.js": plan, "./maDesign2/seedPalette.stunden.js": stunden });
  const S = welt.demoStates || {};
  const befund = befundKarte({ ist: S.ist || {}, conf: S.conf2 || {}, antraege: S.antraege || [], zusatz });
  const alle = allEinsaetze(welt).filter((e) => e.name === "MA-13").map((e) => ({ ...e, date: dayDate(e.monday, e.tag) }))
    .filter((e) => e.date && e.wirk.zaehlt).map((e) => ({ ...e, sp: spiegelFuer(e, befund) }));
  const teil = maStundenTeilen(alle, JETZT);
  return { welt, rows: teil.geleistet.filter((e) => e.date >= teil.zeitraum.von).map((e) => zeile(e, "2026-11-09")) };
}
const fr0611 = (rows) => rows.find((r) => r.n === "06" && r.m === "11");
const fehlt = (rows) => rows.filter((r) => r.src === "plan").map((r) => `${r.n}.${r.m}.`);

describe("MA-DESIGN-2b · zeitbefunde du monde démo", () => {
  it("① App.jsx : setZeitbefundeS(S.zeitbefunde||null) sur la ligne setLnStateS… de la branche démo", () => {
    const zeile = APP.split("\n").find((l) => l.startsWith("    setLnStateS(S.ln||{});setIstS(S.ist||{});"));
    expect(zeile).toContain("setZeitbefundeS(S.zeitbefunde||null);");
    expect(zeile.indexOf("setZeitbefundeS(")).toBeLessThan(zeile.indexOf("//"));   // pas dans un commentaire
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
  });
  it("② monde palette + sidecar : Fr 06.11 abgerechnet, une seule Ist fehlt (Di 03.11.)", () => {
    const { welt, rows } = zeilen(null);
    const mit = zeilen(welt.demoStates.zeitbefunde).rows;
    expect(rows.length).toBeGreaterThan(0);
    expect(fr0611(mit).src).toBe("korr");
    expect(fehlt(mit)).toEqual(["03.11."]);
  });
  it("③ mutant : sans sidecar → Fr 06.11 « Ist fehlt », deux Ist fehlt", () => {
    const { rows } = zeilen(null);
    expect(fr0611(rows).src).toBe("plan");
    expect(fehlt(rows)).toEqual(["03.11.", "06.11."]);
  });
});
