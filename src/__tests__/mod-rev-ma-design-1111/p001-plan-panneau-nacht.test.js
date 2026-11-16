// ============================================================
//  11.11.2026 · REVUE MA-DESIGN — parcours 001 (P001-1, le panneau) : dimanche 01:00, la Schicht de nuit du samedi
//  (21:00–05:00) court encore ; le panneau de la Schicht perdait la section « Heute » (unterwegs / vor Ort / feierabend) :
//  le 🏁 de 05:00 ne pouvait plus être donné. Attendu : la section reste jusqu'à la fin, puis disparaît (05:30).
//  Monde palette de la maison (noms inventés), feuille ouverte par schichtZiel, document minimal (Blatt rend en place).
// ============================================================
import { describe, it, expect, afterEach, beforeAll, afterAll, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Plan } from "../../modules/maDesign2/plan/Plan.jsx";
import { planPalette, PALETTE_ICH } from "../../modules/maDesign2/seedPalette.plan.js";
import { weekEinsaetze } from "../../lib/woche.js";
import { wochenStatus } from "../../modules/bestaetigung/logic.js";

const vorher = globalThis.document;
beforeAll(() => { globalThis.document = { querySelector: () => null, getElementById: () => null, head: { appendChild: () => {} }, createElement: () => ({ setAttribute() {}, appendChild() {} }) }; });
afterAll(() => { if (vorher === undefined) delete globalThis.document; else globalThis.document = vorher; });
afterEach(() => { vi.useRealTimers(); });

function panneau(jetzt) {
  vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(jetzt);
  const { week, conf2 } = planPalette(new Date("2026-11-09T00:00:00"), jetzt);
  const all = weekEinsaetze(week); const eins = all.filter((e) => e.name === PALETTE_ICH);
  const status = wochenStatus(week, {}, conf2); const sa = eins.find((e) => e.tag === 5);
  const k = { data: { weeks: [week], stammdaten: { mitarbeiter: [{ id: "ma-13", name: PALETTE_ICH }] } }, name: PALETTE_ICH,
    me: { id: "ma-13", name: PALETTE_ICH }, week, wi: 0, abs: new Map(), toast: () => {}, nurLesen: false, wocheFreigegeben: true,
    eins, all, best: { statusVon: (e) => status.get(e.id) || { st: "offen" }, neueSeit: () => ({ neue: [] }), faellige: [] }, bstBusy: false,
    karten: eins, nurUnbest: false, setNurUnbest: () => {}, antworte: () => {}, wocheOk: () => {}, total: 0, notif: "inaktiv", askNotif: () => {},
    zuWoche: () => {}, hinweise: {}, schichtZiel: { block: sa.block, tag: 5, t: 1 }, ist: {}, lnState: {}, setLnState: () => {}, setLnForm: () => {},
    anwesen: {}, mutiereAnwesen: async () => {}, psaq: {}, setPsaq: () => {}, lnMonatZu: {}, setMsgs: () => {}, setProb: () => {}, setPtxt: () => {}, saveIst: () => {} };
  return renderToStaticMarkup(createElement(QueryClientProvider, { client: new QueryClient() }, createElement(Plan, { k })));
}

describe("revue 11.11 · P001-1 : le panneau d'une nuit en cours garde « Heute »", () => {
  it("sa. 23:00 (jour de la Schicht) : la section est là", () => {
    expect(panneau(new Date("2026-11-14T23:00:00"))).toContain('data-anker="ma-anwesenheit-feierabend"');
  });
  it("di. 01:00, la Schicht court jusqu'à 05:00 : la section reste", () => {
    expect(panneau(new Date("2026-11-15T01:00:00"))).toContain('data-anker="ma-anwesenheit-feierabend"');
  });
  it("di. 05:30, la Schicht est finie : plus de section", () => {
    expect(panneau(new Date("2026-11-15T05:30:00"))).not.toContain('data-anker="ma-anwesenheit-feierabend"');
  });
});
