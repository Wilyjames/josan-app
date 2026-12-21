// Wagon e · point 3 — RETEST l.223 (plan-anciens/bugs947.md:44) : la boîte « Grund für diesen Status? »
// abandonnée laissait « Storniert » (paie 0) posé sans motif. Le statut est écrit AVANT la question (06.08) :
// derrière read_from["plan:storno_grund_pflicht"] (AUS = comme avant), l'abandon remet l'ancien statut,
// le dit, et n'envoie ni Verlauf ni cloche. Fiche : docs/schalter/plan-storno-grund-pflicht.md.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const APP = readFileSync("src/legacy/App.jsx", "utf8");
const setDay = APP.slice(APP.indexOf("const setDay=async(bi,d,f,v)=>{"), APP.indexOf("const setDay=async(bi,d,f,v)=>{") + 9000);

function nachAntwort() {
  const m = setDay.match(/grund=\(a&&a\.ok&&a\.text\.trim\(\)\)\|\|null;(.*)\n/);
  expect(m, "la ligne du motif").toBeTruthy();
  return m[1].replace(/\/\*.*?\*\/\s*$/, "");
}
function lauf({ schalter, antwort }) {
  const woche = { blocks: [{ days: [{ status: "Storniert" }] }] };
  const spur = { toasts: [], weiter: true };
  const body = `let grund=null;grund=(a&&a.ok&&a.text.trim())||null;${nachAntwort()}\nreturn "weiter";`;
  const r = new Function("a", "kastenKarte", "mut", "toast", "tt", "bi", "d", "v", "altRoh", body)(
    antwort, () => (schalter ? { "plan:storno_grund_pflicht": "an" } : {}), (fn) => fn(woche),
    (t, k) => spur.toasts.push([t, k]), (s) => s, 0, 0, "Storniert", "geplant");
  spur.weiter = r === "weiter";
  return { woche, spur };
}

describe("RETEST l.223 · abandonner la boîte du motif", () => {
  it("l'ancien statut brut est retenu avant l'écriture", () => {
    expect(setDay).toMatch(/const altStatus=clean\(D&&D\.status\)\|\|"geplant";const altRoh=\(D&&D\.status\)\|\|"";/);
  });
  it("AN + abandon : le statut revient, un avertissement, rien ne part", () => {
    const { woche, spur } = lauf({ schalter: true, antwort: null });
    expect(woche.blocks[0].days[0].status).toBe("geplant");
    expect(spur.toasts.length).toBe(1);
    expect(spur.weiter).toBe(false);
  });
  it("AN + motif : le statut reste, la suite part", () => {
    const { woche, spur } = lauf({ schalter: true, antwort: { ok: true, text: "Kunde sagt ab" } });
    expect(woche.blocks[0].days[0].status).toBe("Storniert");
    expect(spur.weiter).toBe(true);
  });
  it("AUS + abandon : comme avant (le statut reste, la suite part)", () => {
    const { woche, spur } = lauf({ schalter: false, antwort: null });
    expect(woche.blocks[0].days[0].status).toBe("Storniert");
    expect(spur.weiter).toBe(true);
  });
});
