// K10 · le branchement : clé, enveloppes des fiches, calcul différé, clics.
import { describe, it, expect, vi, beforeEach } from "vitest";
import { stand, gelesen } from "./_woche.js";
import { an, laden, VILLE_ENTSCHEIDUNGEN_SCHALTER } from "../../compte4/lots/ville-entscheidungen.js";
import { compte4Anlegen } from "../../compte4/tor.js";
import { anlegen } from "../teil.js";

const holen = () => gelesen(stand([["Nord", 1, "07:00-15:00", [["100 SI", 0], ["150 SA", null]]]], { "100 SI": [0, 1], "150 SA": [2] }));
let fenster, spaeter, W;
/** Un document minimal : les cadres [data-k10] du HTML posé, rien d'autre. */
function wurzelFalsch() {
  const w = { cadres: [], hoerer: {}, addEventListener: (a, f) => { w.hoerer[a] = f; }, setzen: (h) => { w.cadres = [...h.matchAll(/data-k10="([^"]*)"/g)].map((m) => ({ innerHTML: "", getAttribute: () => m[1] })); },
    text: () => w.cadres.map((c) => c.innerHTML).join("\n"), klick: (tat) => w.hoerer.click({ stopPropagation() {}, target: { closest: () => ({ getAttribute: () => tat }) } }) };
  return w;
}
beforeEach(() => {
  spaeter = []; W = wurzelFalsch(); const stile = new Map();
  fenster = { PL_WURZEL: W, document: { querySelectorAll: () => W.cadres, getElementById: (i) => stile.get(i) || null, createElement: () => ({}), head: { appendChild: (x) => stile.set(x.id, x) } },
    PL: { app: { blatt: (id) => (id === "leer" ? null : { name: id === "bau.1" ? "Nord" : id, inhalt: "ALT" }), frage: (f) => (f === "x" ? null : ["T", "U", "ALT"]) } } };
});
const bauen = (o = {}) => { const t = anlegen({ fenster, holen, version: () => "1", spaeter: (f) => spaeter.push(f), oeffnen: vi.fn(), ...o }); t.einhaengen(); return t; };

describe("la clé", () => {
  it("littérale ; exactement « an » ; erreur = AUS ; AUS ne charge rien", () => {
    expect(VILLE_ENTSCHEIDUNGEN_SCHALTER).toBe("planspiel:ville_entscheidungen_1222");
    expect(an((k) => k === VILLE_ENTSCHEIDUNGEN_SCHALTER)).toBe(true);
    for (const l of [() => false, () => "an", () => { throw new Error("x"); }]) expect(an(l)).toBe(false);
    const f = vi.fn(laden), app = Object.freeze({}); expect(compte4Anlegen(app, { lots: [{ an: () => an(() => false), laden: f }] })).toBe(app); expect(f).not.toHaveBeenCalled();
  });
});
describe("dans la ville", () => {
  it("complète, ne remplace rien ; une seule enveloppe ; calcul après la peinture", () => {
    const t = bauen(); expect(t.einhaengen()).toBe(true);
    const q = fenster.PL.app.frage("ueberblick"); expect(q[2]).toContain("ALT"); expect(q[2].match(/data-k10="alle/g)).toHaveLength(1); expect(q[2]).toContain("wird gerechnet");
    expect(fenster.PL.app.frage("wenn")).toEqual(["T", "U", "ALT"]); expect(fenster.PL.app.frage("x")).toBeNull(); expect(fenster.PL.app.blatt("leer")).toBeNull();
    expect(fenster.PL.app.blatt("g1").inhalt).toBe("ALT"); expect(fenster.PL.app.blatt("bau.1", "stellen").inhalt).toBe("ALT");
    W.setzen(q[2] + fenster.PL.app.blatt("bau.1").inhalt); expect(spaeter).toHaveLength(1); spaeter[0]();
    expect(W.text()).toContain("Den Dienst halten"); expect(W.text()).toContain("Steht das ganze Team?"); expect(W.text()).toContain("Alba Probe");
  });
  it("un clic ouvre l'écran de l'app ; seulement ceux de la liste", () => {
    const oeffnen = vi.fn(), t = bauen({ oeffnen }); W.setzen(fenster.PL.app.frage("ueberblick")[2]); spaeter[0]();
    expect(W.text()).toContain('data-k10-tat="auf:plan"'); W.klick("auf:plan"); expect(oeffnen).toHaveBeenCalledWith("plan", ""); t.tat("auf:lohn"); expect(oeffnen).toHaveBeenCalledTimes(1);
  });
  it("sans droit ou sans semaine : la raison, aucun nom ; une erreur ne casse pas la ville", () => {
    bauen({ holen: () => ({ grund: "Keine Berechtigung" }) }); W.setzen(fenster.PL.app.frage("ueberblick")[2]); spaeter[0](); expect(W.text()).toContain("Keine Berechtigung"); expect(W.text()).not.toContain("Probe");
    const f = vi.spyOn(console, "error").mockImplementation(() => {}); fenster.PL.app = { blatt: () => null, frage: () => ["", "", ""] }; spaeter = [];
    bauen({ holen: () => { throw new Error("x"); } }); W.setzen(fenster.PL.app.frage("ueberblick")[2]); spaeter[0](); expect(W.text()).toContain("Nichts wird angenommen"); f.mockRestore();
  });
});
