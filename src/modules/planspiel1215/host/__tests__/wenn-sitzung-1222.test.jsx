// ============================================================
//  PLANSPIEL · WENN-EINS P9 (AU-6.10, 6.11 ; clé planspiel:plan_konzept_1222) — une seule session : même départ depuis chaque lieu, départ gelé,
//  le vrai changement est dit et ne recalcule pas tout seul, « beenden » ramène au lieu. Semaine inventée de SIM-KERN.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { berlinMinuten } from "../../../v2/kern/zeit.js";
import * as M from "../wennEinsModell1222.js";
import { startFuer, halten, wasAnders, dazu } from "../plan1222/wenn/sitzung.js";
import { Kopf } from "../plan1222/wenn/Kopf.jsx";
import { WennEins } from "../WennEins1222.jsx";
import { wennSimAnlegen } from "../wennSimulation1221.js";
import { gesamtPruefen } from "../../../v2/szenario/gesamt.js";
import { voll, KARTE, MO, SUED } from "../plan1222/simkern/__tests__/_woche.js";
import { LESER } from "./_wennEinsWelt.js";

const jetzt = berlinMinuten(MO, "05:40"), lesen = (st) => M.basisLesen(st, { heute: MO, jetzt, profil: "chefin", leser: LESER, netto: true });
const kopie = (x) => JSON.parse(JSON.stringify(x));
beforeEach(() => { schalterLeserSetzen(() => KARTE); globalThis.window ||= {}; globalThis.document ||= { querySelector: () => null }; });
afterEach(() => { schalterLeserSetzen(null); delete globalThis.window; delete globalThis.document; });

describe("le départ de chaque lieu", () => {
  it("les quatre lieux et les objets ; un lieu sans simulation n'a pas d'entrée", () => {
    for (const id of ["rk.stoerung", "zw.tuerme", "org.sim", "prof.fuhrpark"]) expect(startFuer(id)).toBeTruthy();
    expect(startFuer("person:p3")).toEqual({ frage: "person", ereignis: { art: "person", ref: "p3" } });
    expect(startFuer("unterkunft:H1")).toEqual({ frage: "bett", ereignis: { art: "bett", ref: "H1" } });
    expect(startFuer(`schicht:${SUED}`)).toEqual({ frage: null, schicht: SUED });
    for (const id of ["prof.lohn", "material:x", "g3", "", null, "person:"]) expect(startFuer(id)).toBe(null);
  });
  it("le même objet deux fois ne compte qu'une fois", () => { const e = M.ereignis("person", "p3"); expect(dazu(dazu([], e), e)).toEqual([e]); expect(dazu([e], M.ereignis("fahrzeug", "F1"))).toHaveLength(2); });
});

describe("le départ gelé", () => {
  it("sans événement : la vraie semaine ; avec : le départ reste, même si la vraie semaine change", () => {
    const merk = {}, a = voll(), n = { ...voll() };
    expect(halten(merk, [], a, 1, "x")).toBe(null);
    const s = halten(merk, [1], a, 1, "x"); expect(s.st).toBe(a);
    expect(halten(merk, [1], n, 9, "y")).toMatchObject({ st: a, live: n, uhr: 1, am: "x", nr: 1 });
    expect(halten(merk, [], n, 9, "y")).toBe(null);
  });
  it("une source lue en retard complète le départ, sans écraser ce qui était lu", () => {
    const merk = {}, a = { ...voll(), fuhrpark: null }, n = { ...voll(), qualis: [] }; halten(merk, [1], a, 1, "x");
    const s = halten(merk, [1], n, 2, "y"); expect(s.st.fuhrpark).toBe(n.fuhrpark); expect(s.st.qualis).toBe(a.qualis);
  });
  it("dit ce qui a changé : une Schicht, une source ; rien pour une simple relecture identique", () => {
    const a = voll(), gleich = kopie(a); expect(wasAnders(lesen(a), lesen(gleich), a, gleich)).toBe(null);
    const b = kopie(a), w = b.weeks.find((x) => JSON.stringify(x).includes("Süd")) || b.weeks[0]; let k = 0;
    for (const bl of w.blocks || []) if (bl) for (const t of [2]) if (bl.titles && bl.titles[t] === "Süd") { bl.titles[t] = ""; bl.pers.forEach((p) => { p.perDay[t] = {}; }); k += 1; }
    b.unterkuenfte = [];
    const d = wasAnders(lesen(a), lesen(b), a, b); expect(d.quellen).toEqual(["Unterkünfte"]); if (k) { expect(d.schichten).toBe(1); expect(d.text).toBe("1 Schicht, Unterkünfte"); }
    expect(wasAnders(lesen(a), { gelesen: false }, a, b)).toBe(null);
  });
});

describe("à l'écran (les clics : scripts/planspiel-wenn-eins-1222/sitzung-lauf.mjs, dans l'app montée)", () => {
  const S = { Kopf, halten }, b0 = (merk, st) => renderToStaticMarkup(createElement(WennEins, { stand: st, heute: MO, jetzt, profil: "chefin", leser: LESER, merk, mehr: true, Sitzung: S, wer: () => "Dora Leitung", rechnen: async (w) => gesamtPruefen(w) }));
  it("tête : jour, heure, version, qui ; le vrai changement est dit et le départ reste", () => {
    const a = voll(), merk = { ereignisse: [M.ereignis("person", "p3")], zurueck: { name: "„Störungen“" } }, h = b0(merk, a);
    expect(h).toMatch(/Simulation\.<\/b> Stand \d\d\.\d\d\.\d{4}, \d\d:\d\d Uhr · Rechnung 1 · Dora Leitung/); expect(h).toContain("Beenden, zurück zu „Störungen“"); expect(h).not.toContain("data-ws-anders");
    const n = { ...kopie(a), unterkuenfte: [] }, h2 = b0(merk, n);
    expect(h2).toContain("Der echte Plan hat sich geändert"); expect(h2).toContain(": Unterkünfte. Diese Simulation rechnet noch mit dem alten Stand."); expect(merk.start.st).toBe(a);
  });
  it("un événement qui n'existe pas dans la semaine est dit, jamais avalé", () => { expect(b0({ ereignisse: [M.ereignis("person", "p3"), M.ereignis("person", "weg")] }, voll())).toContain("Ein Ereignis gibt es im Plan dieser Woche nicht mehr."); });
  it("sans événement : pas de session, seulement le chemin du retour", () => { const h = b0({ zurueck: { name: "„Störungen“" } }, voll()); expect(h).toContain("Zurück zu „Störungen“"); expect(h).not.toContain("Rechnung 1"); });
});

describe("wennSim.oeffnen", () => {
  const app = (hd) => wennSimAnlegen({}, { an: () => true, einsAn: () => true, optAn: () => false, moAn: () => false, hdAn: () => hd });
  it("clé AUS : pas d'entrée", () => { expect(app(false).wennSim.oeffnen).toBeUndefined(); });
  it("ouvre « Wenn? » avec l'objet, garde la session en cours et le lieu d'où l'on vient", async () => {
    const ruf = []; window.PL = { name: () => "Störungen" }; window.PL_SEITE = { stand: () => ({ frage: null, karte: "rk.stoerung" }), frage: (f) => ruf.push(["frage", f]), oeffne: (id) => ruf.push(["oeffne", id]), innen: () => false, innenZu: () => ruf.push(["zu"]) };
    const W = app(true).wennSim; await W.oeffnen("person:p3"); expect(W.merk.ereignisse.map((e) => e.id)).toEqual(["person:p3"]); expect(W.merk.zurueck).toMatchObject({ karte: "rk.stoerung", name: "„Störungen“" }); expect(ruf).toEqual([["frage", "wenn"]]);
    await W.oeffnen("fahrzeug:F1"); expect(W.merk.ereignisse).toHaveLength(2); expect(await W.oeffnen("prof.lohn")).toBe(false);
  });
});
