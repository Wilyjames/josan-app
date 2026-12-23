// A1-WOCHENPLAN · 23.12.2026 — LE PLAN DU MITARBEITER PENDANT QUE SES RÉPONSES SE LISENT, données inventées (démo).
//  Une semaine toute confirmée montrait, le temps de la lecture, « 3 Schichten warten auf deine Antwort », « offen » et
//  les boutons « Ablehnen / Bestätigen », puis tout disparaissait sous le doigt. « Pas encore lu » n'est pas « offen ».
import { describe, it, expect, vi, beforeAll, afterAll } from "vitest";
vi.mock("@tanstack/react-query", async (orig) => ({ ...(await orig()), useQuery: () => ({ data: undefined, isLoading: false }) }));
const { createElement } = await import("react");
const { renderToStaticMarkup } = await import("react-dom/server");
const { weekEinsaetze, geplanteSchicht, setBestaetigungsTor } = await import("../../../lib/woche.js");
const { demoData } = await import("../../../lib/demoData.js");
const { Plan } = await import("../plan/Plan.jsx");

let W;
beforeAll(() => {
  vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-11-08T12:00:00+01:00"));
  const d = demoData(); const week = { ...JSON.parse(JSON.stringify(d.weeks[0])), tag: "09.11-15.11.26", monday: new Date(2026, 10, 9).toISOString() };
  setBestaetigungsTor({ conf: {}, conf2: {} });
  const all = weekEinsaetze(week); const name = all.find(geplanteSchicht).name; W = { d, week, all, name, eins: all.filter((e) => e.name === name) };
});
afterAll(() => { setBestaetigungsTor(null); vi.useRealTimers(); });
const html = (best) => renderToStaticMarkup(createElement(Plan, { k: { data: { weeks: [W.week], stammdaten: W.d.stammdaten }, name: W.name, me: { id: "ma-x", name: W.name }, week: W.week, wi: 0, abs: new Map(),
  eins: W.eins, all: W.all, karten: W.eins, total: 0, hinweise: [], toast: () => {}, nurLesen: false, wocheFreigegeben: true, bstBusy: false, nurUnbest: false, setNurUnbest: () => {}, antworte: () => {}, wocheOk: () => {},
  ist: {}, lnState: {}, anwesen: {}, psaq: {}, best: { conf2: {}, statusVon: () => ({ st: "offen" }), neueSeit: () => ({ neue: [] }), faellige: W.eins.filter(geplanteSchicht), geaenderte: [], ...best } } }));

describe("les réponses pas encore lues", () => {
  it("témoin, réponses lues et vides : la semaine attend une réponse, avec ses boutons", () => {
    const h = html({ laedt: false }); expect(h).toMatch(/warte[nt] auf deine Antwort/); expect(h).toContain("Ablehnen"); expect(h).toContain("Wochenplan bestätigen");
  });
  it("pendant la lecture : ni compte, ni « offen », ni bouton de réponse ; la Schicht elle-même se lit déjà", () => {
    const h = html({ laedt: true });
    expect(h).not.toMatch(/warte[nt] auf deine Antwort/); expect(h).not.toContain("Ablehnen"); expect(h).not.toContain("Wochenplan bestätigen"); expect(h).not.toMatch(/>offen</);
    expect(h).toContain("wird geladen …"); expect(h).toContain(W.eins.find(geplanteSchicht).baustelle);
  });
});
