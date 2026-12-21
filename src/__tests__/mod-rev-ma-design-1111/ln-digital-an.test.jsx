// ============================================================
//  11.11.2026 · REVUE MA-DESIGN (R9, revue ln a/rev-ln-1111 @1560af9b8b, décision n° 5) — Plan, LN d'une Schicht passée :
//  « digital ✓ » (carte) et « digital erfasst ✓ » (panneau) étaient offerts même quand la porte serveur refuse « digital »
//  (migrations 20261111306000/306100 pas posées, ou frein read_from["ln_ma_digital"]="aus") → 42501 à chaque tap.
//  Attendu : offerts seulement si lnMaDigitalErlaubt() a dit oui ; « hochladen » reste toujours. Monde palette inventé.
// ============================================================
import { describe, it, expect, afterEach, beforeAll, afterAll } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Karte, Plan } from "../../modules/maDesign2/plan/Plan.jsx";
import { lnDigitalAnSetzen } from "../../modules/maDesign2/plan/lnDigitalAn.js";
import { planPalette, PALETTE_ICH } from "../../modules/maDesign2/seedPalette.plan.js";
import { weekEinsaetze } from "../../lib/woche.js";

const vorher = globalThis.document;
beforeAll(() => { globalThis.document = { querySelector: () => null, getElementById: () => null, head: { appendChild: () => {} }, createElement: () => ({ setAttribute() {}, appendChild() {} }) }; });
afterAll(() => { if (vorher === undefined) delete globalThis.document; else globalThis.document = vorher; });
afterEach(() => lnDigitalAnSetzen(null));

const welt = () => { const { week } = planPalette(); const all = weekEinsaetze(week);
  return { week, all, e: all.find((x) => x.name === PALETTE_ICH && x.block === 0 && x.tag === 0) }; };
const karte = () => { const { week, all, e } = welt();
  const k = { week, data: { stammdaten: {}, weeks: [week] }, all, name: PALETTE_ICH, ist: {}, lnState: {}, setLnState: () => {}, setLnForm: () => {}, nurLesen: false, toast: () => {} };
  return renderToStaticMarkup(createElement(Karte, { e, d: e.tag, heute: false, vorbei: true, sel: false, k, bst: { st: "bestaetigt" }, m: {},
    abw: null, neu: false, gesperrt: "", onOpen: () => {}, antworte: () => {} })); };
const panneau = () => { const { week, all, e } = welt(); const eins = all.filter((x) => x.name === PALETTE_ICH);
  const k = { data: { weeks: [week], stammdaten: {} }, name: PALETTE_ICH, me: { id: "ma-13", name: PALETTE_ICH }, week, wi: 0, abs: new Map(), toast: () => {},
    nurLesen: false, wocheFreigegeben: true, eins, all, best: { statusVon: () => ({ st: "bestaetigt" }), neueSeit: () => ({ neue: [] }), faellige: [] },
    karten: eins, total: 0, hinweise: {}, schichtZiel: { block: e.block, tag: e.tag, t: 1 }, ist: {}, lnState: {}, setLnState: () => {}, setLnForm: () => {},
    anwesen: {}, mutiereAnwesen: async () => {}, psaq: {}, setPsaq: () => {}, lnMonatZu: {}, setMsgs: () => {}, setProb: () => {}, setPtxt: () => {}, saveIst: () => {} };
  return renderToStaticMarkup(createElement(QueryClientProvider, { client: new QueryClient() }, createElement(Plan, { k }))); };

describe("revue 11.11 · Plan : le LN « digital » n'est offert que si la porte l'admet", () => {
  it("porte pas encore interrogée, ou « non » : ni « digital ✓ » ni « digital erfasst ✓ » ; « hochladen » reste", () => {
    for (const w of [null, false]) {
      lnDigitalAnSetzen(w);
      const h = karte();
      expect(h).toContain('data-anker="mitarbeiter-ln"');
      expect(h).not.toContain("digital ✓");
      expect(h).not.toContain("digital erfasst ✓");
      expect(panneau()).not.toContain(">digital erfasst ✓<");
    }
  });
  it("M3 08.12 (ordre de la propriétaire : « digital n'existe plus ») : même la porte « oui », rien n'est offert", () => {
    lnDigitalAnSetzen(true);
    expect(karte()).not.toContain(">digital ✓<");
    expect(panneau()).not.toContain(">digital erfasst ✓<");
  });
});
