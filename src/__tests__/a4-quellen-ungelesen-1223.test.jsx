// A4 (23.12.2026) : une source qui n'est pas lue ne fait ni écrire un veilleur, ni dire une phrase fausse. Une source lue et vide, si.
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { act, createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { wocheUngelesenMelden, wocheGelesen, wochenUngelesen } from "../lib/planUngelesen.js";
import { leseFehlerMelden, leseFehlerFrei as leseFehlerLoeschen } from "../lib/leseFehler.js";
import { stammFehlt, tagUngelesen, useQuellenGelesen, NACH_LESUNG_MS } from "../lib/quellenGelesen1223.js";
import FahrgemeinschaftZwillingPanel from "../modules/zwillingRegler/verhalten/FahrgemeinschaftZwilling.jsx";
import MaterialZwillingPanel from "../modules/zwillingRegler/verhalten/MaterialZwilling.jsx";
import FuhrparkZwillingPanel from "../modules/zwillingRegler/verhalten/FuhrparkZwilling.jsx";
import FahrzeugBedarf from "../modules/fuhrpark/components/FahrzeugBedarf.jsx";

const STAMM = "app:stammdaten", KW = "21.12-27.12.26", TAG = "2026-12-24";
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
// Le dépôt n'a pas de jsdom : un conteneur vide suffit, le veilleur d'essai ne rend rien.
const DOC = { nodeType: 9, addEventListener() {}, removeEventListener() {}, visibilityState: "visible" };
const conteneur = () => ({ nodeType: 1, nodeName: "DIV", tagName: "DIV", namespaceURI: "http://www.w3.org/1999/xhtml", ownerDocument: DOC, addEventListener() {}, removeEventListener() {}, textContent: "", lastChild: null, firstChild: null });
const r = (el) => renderToStaticMarkup(h(QueryClientProvider, { client: new QueryClient() }, el));
beforeEach(() => { vi.useFakeTimers({ now: new Date("2026-12-24T09:00:00+01:00") }); });
afterEach(() => { wochenUngelesen().forEach(wocheGelesen); leseFehlerLoeschen(STAMM); vi.useRealTimers(); });

describe("la question : est-ce lu ?", () => {
  it("jour et personnes : seule une lecture tombée répond non", () => {
    expect(tagUngelesen([], TAG)).toBe(false); expect(stammFehlt([])).toBe(false);
    wocheUngelesenMelden(KW); leseFehlerMelden(STAMM, new Error("503"));
    expect(tagUngelesen([], TAG)).toBe(true); expect(tagUngelesen([], "2027-01-05")).toBe(false);
    expect(stammFehlt([])).toBe(true); expect(stammFehlt([{ id: "m1" }])).toBe(false);   // la liste encore tenue reste une liste
  });
  it("un veilleur juge tout de suite si rien n'est tombé, sinon 5 s après le retour", async () => {
    DOC.defaultView = globalThis; vi.stubGlobal("window", globalThis); vi.stubGlobal("document", DOC); vi.stubGlobal("HTMLIFrameElement", class {});
    const stand = []; const W = () => { stand.push(useQuellenGelesen({ weeks: [], tag: TAG }).plan); return null; };
    const wurzel = createRoot(conteneur()); await act(async () => wurzel.render(h(W)));
    expect(stand.at(-1)).toBe(true);
    await act(async () => wocheUngelesenMelden(KW)); expect(stand.at(-1)).toBe(false);
    await act(async () => wocheGelesen(KW)); expect(stand.at(-1)).toBe(false);
    await act(async () => { vi.advanceTimersByTime(NACH_LESUNG_MS + 10); }); expect(stand.at(-1)).toBe(true);
    await act(async () => wurzel.unmount()); vi.unstubAllGlobals();
  });
});

describe("les écrans", () => {
  const fg = { id: "fg1", status: "Bestätigt", datum: TAG, baustelle: "Musterstadt Gbf", fahrer: { maId: "m1", name: "Enno Sandmark" }, mitfahrer: [{ maId: "m2", name: "Ida Fantasius" }] };
  const fgPanel = () => r(h(FahrgemeinschaftZwillingPanel, { an: true, weeks: [], fahrgemeinschaften: [fg], vorschlaege: [], heute: TAG }));
  it("Fahrgemeinschaft : « nicht mehr eingeplant » seulement si la semaine est lue", () => {
    expect(fgPanel()).toContain("nicht mehr eingeplant");
    wocheUngelesenMelden(KW); expect(fgPanel()).toBe("");
  });
  it("Material : pas de consommation calculée sur un plan non lu", () => {
    const m = () => r(h(MaterialZwillingPanel, { an: true, mat: { gelesen: true, inventar: [], bewegungen: [] }, weeks: [], heute: TAG }));
    expect(m()).not.toBe(""); wocheUngelesenMelden(KW); expect(m()).toBe("");
  });
  const fp = { geladen: true, fahrzeuge: [], zuordnungen: [], ereignisse: [], kfzKosten: [], versicherungen: [], dokumente: [], fuehrerscheine: {} };
  it("Fuhrpark : pas de constat sur des personnes ou un plan non lus", () => {
    const p = (view) => r(h(FuhrparkZwillingPanel, { an: true, view, fp, data: { weeks: [] }, mitarbeiter: [], heute: TAG }));
    for (const v of ["fzliste", "fzpostfach"]) {
      expect(p(v)).not.toContain("Konnte nicht geladen werden");
      leseFehlerMelden(STAMM, new Error("503")); expect(p(v)).toContain("Konnte nicht geladen werden"); leseFehlerLoeschen(STAMM);
      wocheUngelesenMelden(KW); expect(p(v)).toBe(""); wocheGelesen(KW);
      const gut = p(v); leseFehlerMelden("state:conf", new Error("503"));
      if (v === "fzpostfach") expect(p(v)).toContain("Konnte nicht geladen werden"); else { expect(gut).not.toBe(""); expect(p(v)).toContain("Zwilling · Fuhrpark"); }   // seuls Postfach, Fahrten, Kosten comptent les Schichten confirmées
      leseFehlerLoeschen("state:conf");
    }
  });
  it("Fahrzeugbedarf : « 0/0 gedeckt » seulement si tout est lu", () => {
    const b = () => r(h(FahrzeugBedarf, { fp, data: { weeks: [] }, mitarbeiter: [], heute: new Date() }));
    expect(b()).toContain("0/0"); expect(b()).toContain("Niemand hat in dieser Woche");
    wocheUngelesenMelden(KW); expect(b()).not.toContain("0/0"); expect(b()).toContain("nicht geladen"); wocheGelesen(KW);
    leseFehlerMelden(STAMM, new Error("503")); expect(b()).not.toContain("0/0"); expect(b()).toContain("Erneut laden");
  });
});
