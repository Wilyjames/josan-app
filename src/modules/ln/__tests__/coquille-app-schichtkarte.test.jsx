// ============================================================
//  05.11.2026 · LA COQUILLE GARDÉE, LUE PAR LA CARTE DE SCHICHT (App.jsx#MaPlan).
//
//  `lnDossierRepository.phaseZuruecknehmen` laisse `{}` sous la clé du jour
//  de `state:ln`. Décision : la coquille est GARDÉE (aucun retrait de
//  données) ; ce sont les lecteurs qui l'ignorent (`lnRecMitInhalt`).
//  La carte de Schicht du salarié lisait le rec brut : `{}` est vrai, donc
//  la puce disait « hochgeladen ✓ » et le bouton « hochladen » était MASQUÉ
//  — le salarié ne pouvait plus redéposer le Nachweis qu'on venait de
//  reprendre.
//   ① coquille `{}` : le bouton de dépôt (data-anker="mitarbeiter-ln") est
//     là, la puce dit « fehlt », jamais « hochgeladen ✓ » ;
//   ② témoin : un vrai rec `{st:"hochgeladen", fileId}` garde « hochgeladen ✓ »
//     et pas de bouton de dépôt.
//  Rendu : le VRAI écran MA (exporté d'App.jsx), onglet /ma/plan, comme
//  fahrgemeinschaft/__tests__/train-r35-eigener-rueckzug-sichtbar.test.jsx.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";

const NAME = "Anna Muster";
const montag = (() => { const d = new Date(); const t = (d.getUTCDay() + 6) % 7; d.setUTCDate(d.getUTCDate() - t); return d.toISOString().slice(0, 10); })();
const STAMM = { mitarbeiter: [
  { id: "m-1", name: "Anna Muster", geburtstag: "1990-01-01", funktionen: ["150"] },
  { id: "m-2", name: "Bert Beispiel", geburtstag: "1991-02-02", funktionen: ["300"] }],
  baustellen: [{ id: "bs1", name: "Nord" }] };
const WOCHE = { tag: "KW44", monday: montag + "T00:00:00.000Z", blocks: [
  { a: "Nord, Hauptstr. 1", rn: "R1", t: ["Nord", "", "", "", "", "", ""],
    d: [["07:00", "Kunde A"], null, null, null, null, null, null],
    p: [[["300", "Anna Muster", "", "", "m-1", ""]]], m: [] }] };
const KEY = "KW44|0|0";

let MA, h, prerenderToNodeStream, QueryClient, QueryClientProvider, unpackWeek, normSd;
const noop = () => {};
async function karte(lnState) {
  window.location.pathname = "/ma/plan";
  const props = {
    data: { weeks: [unpackWeek(WOCHE)], stammdaten: normSd(STAMM) },
    name: NAME, wi: 0, hinweise: {}, conf: {}, lohn: [], qualis: [], ist: {}, verf: {}, ui: {},
    //  06.11.2026, ordre de le propriétaire (hotfix Schicht) : la Schicht n'existe pour le Mitarbeiter qu'ENVOYÉE (state:wa).
    waState: { [`KW44_${NAME.toLowerCase()}`]: "2026-01-01T00:00:00.000Z" },
    antraege: [], msgs: [], anwesen: {}, psaq: {}, lnState,
    toast: noop, setWi: noop, updateWeek: noop, setAntraege: noop, setConf: noop, setMsgs: noop, setStammdaten: noop,
    onHome: noop, onTutorial: noop, setQualis: noop, setLnState: noop, setIst: noop, setPsaq: noop, setAnwesen: noop,
    mutiereAnwesen: noop, setVerf: noop, setUi: noop, setUiWieImHaus: noop, setWaState: noop };
  const qc = new QueryClient();
  const { prelude } = await prerenderToNodeStream(h(QueryClientProvider, { client: qc }, h(MA, props)));
  let html = "";
  for await (const t of prelude) html += t;
  const i = html.indexOf('data-testid="mc-ln-nachweis"');
  expect(i, "la ligne LN de la carte est rendue").toBeGreaterThan(0);
  return html.slice(i, html.indexOf("</div>", i));   // la seule ligne LN de la carte (elle ne contient aucun <div>)
}

beforeAll(async () => {
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)),
    removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; } });
  vi.stubGlobal("window", { addEventListener: noop, removeEventListener: noop, dispatchEvent: () => true,
    location: { pathname: "/ma/plan", search: "", hostname: "localhost", href: "http://localhost/ma/plan" },
    history: { pushState: noop, replaceState: noop }, localStorage: globalThis.localStorage });
  vi.spyOn(console, "warn").mockImplementation(noop);
  vi.spyOn(console, "error").mockImplementation(noop);
  ({ createElement: h } = await import("react"));
  ({ prerenderToNodeStream } = await import("react-dom/static"));
  ({ QueryClient, QueryClientProvider } = await import("@tanstack/react-query"));
  ({ MA } = await import("../../../legacy/App.jsx"));
  ({ unpackWeek } = await import("../../../lib/woche.js"));
  ({ normSd } = await import("../../../lib/lohn.js"));
}, 600000);
afterAll(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); });

describe("carte de Schicht · la coquille {} se lit comme pas de rec", () => {
  it("① coquille {} : bouton de dépôt visible, « fehlt », jamais « hochgeladen ✓ »", async () => {
    const t = await karte({ [KEY]: {} });
    expect(t).toContain('data-anker="mitarbeiter-ln"');
    expect(t).not.toContain("hochgeladen ✓");
    expect(t).toContain("fehlt");
  });
  it("② témoin : un vrai dépôt garde « hochgeladen ✓ » et pas de bouton de dépôt", async () => {
    const t = await karte({ [KEY]: { st: "hochgeladen", fileId: "f-ln1", wer: NAME } });
    expect(t).toContain("hochgeladen ✓");
    expect(t).not.toContain('data-anker="mitarbeiter-ln"');
  });
  it("③ témoin : sans rec du tout, le bouton de dépôt est là (comme la coquille)", async () => {
    const t = await karte({});
    expect(t).toContain('data-anker="mitarbeiter-ln"');
    expect(t).not.toContain("hochgeladen ✓");
  });
});
