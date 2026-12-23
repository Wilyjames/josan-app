// A2-TERRAIN · 23.12.2026 (demande de COORD4) — « Fehlende LN ansehen » : l'onglet du LN-Management s'ouvre aussi sans Leistungsnachweis précis.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { gesteOeffnen } from "../modules/planspielFassung/direkt/gesten/anschluss.js";
import { lnZielReiter } from "../modules/ln/lnBereiche.js";
const APP = readFileSync("src/legacy/App.jsx", "utf8");
/** Die zwei Zweige aus App.jsx, so wie sie dort stehen, gegen ein gestelltes setLnZiel. */
const zweige = () => { const a = APP.indexOf('if(z.view==="ln"&&z.lnKey)setLnZiel('), e = APP.indexOf("\n    // 04.09.2026 (20 h 05)", a); expect(a).toBeGreaterThan(0); return APP.slice(a, e); };
const setzen = (z) => { const rufe = []; new Function("z", "setLnZiel", zweige())(z, (x) => rufe.push(x)); return rufe; };
describe("LN-Management: der Reiter ohne LN", () => {
  it("App : mit LN wie bisher ; nur der Reiter öffnet den Reiter ; nichts verlangt, nichts gesetzt", () => {
    expect(setzen({ view: "ln", lnKey: "K", unteransicht: "dossier" })).toMatchObject([{ key: "K", unteransicht: "dossier" }]);
    const [nur, ...rest] = setzen({ view: "ln", unteransicht: "zeitraum", weekTag: "T" }); expect(rest).toEqual([]);
    expect(nur).toMatchObject({ key: "", weekTag: "T", unteransicht: "zeitraum" }); expect(lnZielReiter(nur, { zeitraum: true })).toBe("zeitraum");
    expect(setzen({ view: "ln" })).toEqual([]); expect(setzen({ view: "plan", unteransicht: "zeitraum" })).toEqual([]);
  });
  it("Planspiel : der Reiter reist mit, nur zum LN ; ohne ihn das Ziel von gestern", () => {
    const rufe = [], hand = () => ({ weeks: [], ziel: (z) => { rufe.push(z); } });
    for (const x of [{ pfad: "/ln", unteransicht: "zeitraum" }, { pfad: "/ln" }, { pfad: "/bestaetigungen", unteransicht: "zeitraum" }, { pfad: "/ln", unteransicht: { a: 1 } }]) expect(gesteOeffnen(x, {}, hand)).toBe("");
    expect(rufe).toEqual([{ view: "ln", unteransicht: "zeitraum" }, { view: "ln" }, { view: rufe[2].view }, { view: "ln" }]);
  });
});
