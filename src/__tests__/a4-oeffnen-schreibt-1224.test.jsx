// A4 (24.12.2026) : ouvrir un écran écrit au serveur. Quand une lecture est tombée, rien de ce qui FERME, FIGE ou PHOTOGRAPHIE ne part :
// mesuré au banc (chefin, la semaine en cours illisible) : l'accueil s'ouvrait et le serveur fermait « LN fehlt » et « Abwesenheit ungeklärt » pour tous.
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { act, createElement as h } from "react";
import { createRoot } from "react-dom/client";
vi.mock("../data/backendFlag.js", async (orig) => { const echt = await orig(); return { ...echt, schalterAn: (k) => ["zwilling:ein_zustand_1213", "zwilling:alle_sinne_1213"].includes(k) || echt.schalterAn(k) }; });
import { LUECKE_TEXT, wocheUngelesenMelden, wocheGelesen, wochenUngelesen } from "../lib/planUngelesen.js";
import { leseFehlerMelden, leseFehlerFrei } from "../lib/leseFehler.js";
import { NACH_LESUNG_MS } from "../lib/quellenGelesen1223.js";
import { schalterLeserSetzen } from "../lib/schalterKarte.js";
import { ZUSTAND_SCHALTER, zustandBeobachten, zustandJetztMelden, zustandTorSetzen, _zustandZuruecksetzen } from "../modules/zwillingZustand/zustand.js";
import { SINNE_SCHALTER, assistentAbgleichen, useSinnMelden, _bruckeZuruecksetzen } from "../modules/zwillingZustand/assistenten.js";
import { prognoseIstNachziehen, _merkerLeeren } from "../modules/zwillingRegler/q2rest/prognoseIstLaden.js";
import { prognoseSichern, vorwocheSichern } from "../modules/zwillingRegler/leitstand/laden.js";

import { offeneWocheMelden, weltZumMelden, WOCHEN_QUELLEN } from "../lib/offeneWoche1224.js";
import { entscheidungenFuer } from "../lib/entscheidungen.js";
import { BEKANNTE_QUELLEN } from "../modules/koordination/sichten.js";
import { lohnkostenAblegen } from "../modules/statistik/lohnkosten.js";

const KW = "21.12-27.12.26", ANTRAEGE = "state:antraege", AN = Object.fromEntries([ZUSTAND_SCHALTER, SINNE_SCHALTER].map((k) => [k, "an"]));
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const DOC = { nodeType: 9, addEventListener() {}, removeEventListener() {}, visibilityState: "visible" };
const conteneur = () => ({ nodeType: 1, nodeName: "DIV", tagName: "DIV", namespaceURI: "http://www.w3.org/1999/xhtml", ownerDocument: DOC, addEventListener() {}, removeEventListener() {}, textContent: "", lastChild: null });
beforeEach(() => { vi.useFakeTimers({ now: new Date("2026-12-24T09:00:00+01:00") }); schalterLeserSetzen(() => AN); _bruckeZuruecksetzen(); _zustandZuruecksetzen(); _merkerLeeren(); });
afterEach(() => { wochenUngelesen().forEach(wocheGelesen); leseFehlerFrei(ANTRAEGE); schalterLeserSetzen(null); zustandTorSetzen(null); vi.useRealTimers(); });

const mess = (fakten = []) => ({ gemessen: ["ln_fehlt", "abwesenheit_offen"], fakten });
describe("la file du Zwilling : ce qui n'est plus redit se ferme au serveur", () => {
  for (const [was, faellt] of [["la semaine", () => wocheUngelesenMelden(KW)], ["les Anträge", () => leseFehlerMelden(ANTRAEGE, new Error("503"))]])
    it(`${was} : non lue, rien ne part ; tout lu, la même mesure part`, async () => {
      const tor = vi.fn(async () => ({})); zustandTorSetzen(tor); const planen = () => {};
      faellt();
      expect(zustandBeobachten(mess(), { planen })).toBe(false); await zustandJetztMelden(); expect(tor).not.toHaveBeenCalled();
      wochenUngelesen().forEach(wocheGelesen); leseFehlerFrei(ANTRAEGE);
      expect(zustandBeobachten(mess(), { planen })).toBe(true); await zustandJetztMelden();
      expect(tor).toHaveBeenCalledTimes(1); expect(tor.mock.calls[0][1].p_herkunft).toEqual(["ln_fehlt", "abwesenheit_offen"]);   // lu et vide : fermer est juste
    });
  it("un assistant : non lu, rien ne part et rien n'est retenu ; lu, le même passage part", async () => {
    const rpc = vi.fn(async () => ({}));
    wocheUngelesenMelden(KW);
    expect(await assistentAbgleichen("unterkunft_bedarf", [], { rpc, an: () => true })).toBeNull(); expect(rpc).not.toHaveBeenCalled();
    wocheGelesen(KW); await assistentAbgleichen("unterkunft_bedarf", [], { rpc, an: () => true }); expect(rpc).toHaveBeenCalledTimes(1);
  });
  it("le crochet d'un écran : le constat part 5 s après le retour, sans que l'écran ait à changer", async () => {
    wocheUngelesenMelden(KW);
    const bauen = () => [{ id: "a", titel: "Nachbestellen" }], Probe = () => { useSinnMelden("material_nachbestell_radar", bauen, {}); return null; };
    const spion = vi.spyOn(JSON, "parse"), gesendet = () => spion.mock.calls.filter(([x]) => String(x).includes("Nachbestellen")).length;
    DOC.defaultView = globalThis; vi.stubGlobal("window", globalThis); vi.stubGlobal("document", DOC); vi.stubGlobal("HTMLIFrameElement", class {});
    const w = createRoot(conteneur()); await act(async () => { w.render(h(Probe)); });
    expect(gesendet()).toBe(0);
    await act(async () => { wocheGelesen(KW); }); await act(async () => { vi.advanceTimersByTime(NACH_LESUNG_MS - 100); }); expect(gesendet()).toBe(0);
    await act(async () => { vi.advanceTimersByTime(200); }); expect(gesendet()).toBe(1);
    await act(async () => { w.unmount(); }); spion.mockRestore(); vi.unstubAllGlobals();
  });
});

describe("feuilleter vers une autre semaine ne règle rien", () => {
  const W = [{ tag: "21.12-27.12.26" }, { tag: "28.12-03.01.27" }], welt = { jetzt: "2026-12-24T09:00:00Z", problemSchichten: [], lnFehlt: 0, lnLeistungOhneNachweis: [], bestandNiedrig: [] };
  afterEach(() => offeneWocheMelden(null, null, -1));
  it("semaine d'aujourd'hui, ou aucune : le même monde ; une autre : les règles de la semaine ne sont pas mesurées", () => {
    offeneWocheMelden(W[0], W, 0); expect(weltZumMelden(welt)).toBe(welt);
    offeneWocheMelden(W[1], W, -1); expect(weltZumMelden(welt)).toBe(welt);
    offeneWocheMelden(W[1], W, 0); expect(weltZumMelden(welt)).toEqual({ jetzt: welt.jetzt, bestandNiedrig: [] });
  });
  it("la file publie sans elles, donc le serveur ne les ferme pas", async () => {
    const tor = vi.fn(async () => ({})); zustandTorSetzen(tor);
    offeneWocheMelden(W[1], W, 0); entscheidungenFuer("chefin", { ...welt }); await zustandJetztMelden();
    const h1 = tor.mock.calls.length ? tor.mock.calls[0][1].p_herkunft : []; expect(h1).not.toContain("ln_fehlt"); expect(h1).not.toContain("schicht_problem");
    offeneWocheMelden(W[0], W, 0); entscheidungenFuer("chefin", { ...welt }); await zustandJetztMelden();
    expect(tor.mock.calls.at(-1)[1].p_herkunft).toEqual(expect.arrayContaining(["ln_fehlt", "schicht_problem"]));
  });
  it("la liste des Leistungsnachweise pas encore lue : le total de secours ne part pas, il fermerait les cas nommés ; la liste lue, tout part", async () => {
    offeneWocheMelden(W[0], W, 0); const tor = vi.fn(async () => ({})); zustandTorSetzen(tor);
    const roh = { problemSchichten: [], lnFehlt: 4 }; expect(weltZumMelden(roh)).toEqual({ problemSchichten: [] }); expect(roh.lnFehlt).toBe(4);   // l'écran garde son total
    entscheidungenFuer("chefin", { ...roh, antraegeOffen: 1 }); await zustandJetztMelden(); expect(tor.mock.calls.at(-1)[1].p_herkunft).not.toContain("ln_fehlt");
    entscheidungenFuer("chefin", { ...roh, antraegeOffen: 1, lnLeistungOhneNachweis: [] }); await zustandJetztMelden(); expect(tor.mock.calls.at(-1)[1].p_herkunft).toContain("ln_fehlt");
  });
  it("chaque source de la liste existe dans la file (rechnungFehlt : seulement avec sa clé)", () => { for (const k of WOCHEN_QUELLEN.filter((x) => x !== "rechnungFehlt")) expect(BEKANNTE_QUELLEN).toContain(k); });
});

describe("ce qui ne s'écrit qu'une fois attend une lecture entière", () => {
  const d = { abdeckung: null, abwesenheit: null }, q = { antraege: [], weeks: [] };
  it("la photographie du jour (Prognose gegen Ist) : non lue, rien n'est marqué ; lue, elle part le même jour", async () => {
    const namen = [], rpc = vi.fn(async (n) => { namen.push(n); return n.endsWith("lesen") ? { zeilen: [] } : { neu: 1 }; }), o = { q, f: {}, d, rpc, an: () => true, jetzt: new Date() };
    wocheUngelesenMelden(KW); expect((await prognoseIstNachziehen(o)).gespeichert).toBeNull(); expect(namen).toEqual(["n3_prognose_ist_lesen"]);
    wocheGelesen(KW); expect((await prognoseIstNachziehen(o)).gespeichert).not.toBeNull();
  });
  it("la prévision de la semaine suivante et la semaine close : aucune écriture", async () => {
    const porten = { prognoseSchreiben: vi.fn(), historieSchreiben: vi.fn(), historieKorrigieren: vi.fn() };
    leseFehlerMelden(ANTRAEGE, new Error("503"));
    const daten = { weeks: [{ tag: "28.12-03.01.27", monday: "2026-12-28", blocks: [] }], projekte: [], historie: { zeilen: [] } };
    expect(await prognoseSichern(daten, "2026-12-24", { porten })).toBeNull(); expect(await vorwocheSichern(daten, "2026-12-24", { porten })).toBeNull();
    for (const f of Object.values(porten)) expect(f).not.toHaveBeenCalled();
  });
  it("les Lohnkosten déposées pour la Statistik : pas d'une période lue à moitié, et l'écran le dit", async () => {
    wocheUngelesenMelden(KW);
    expect(await lohnkostenAblegen("M-2026-12", { "Musterstadt": 1 })).toEqual({ geschrieben: false, grund: null, fehler: LUECKE_TEXT });
  });
  it("la photo de la semaine (Lage) porte la même garde", () => {
    const app = readFileSync(new URL("../legacy/App.jsx", import.meta.url), "utf8");
    const i = app.indexOf("const ruhe=setTimeout("), stueck = app.slice(i, app.indexOf("},[bilanzSichtbar,bilanzW,", i));   // la file grandit encore : 10 s sans changement
    expect(stueck.indexOf("if(nichtAllesGeladen())return;")).toBeLessThan(stueck.indexOf("bilanzW.vormerken(")); expect(stueck).toMatch(/},10000\);return\(\)=>clearTimeout\(ruhe\);\s*$/);
  });
});
