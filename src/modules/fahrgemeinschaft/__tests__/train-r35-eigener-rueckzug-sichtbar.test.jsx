// ============================================================
//  train-r35 · 28.10.2026 — Komposition EXT-02 × Los D (Koordinator, Option (a)).
//
//  EXT-02 (r34) nimmt den EIGENEN Eintrag aus der Liste « Abgesagt … deine
//  Zusage gilt weiter » (sie spricht zu den anderen) und zeigt die eigene
//  Absage oben für sich. Los D (r35 E9) zeigt einen Grund nur beim eigenen
//  Eintrag. Zusammen verschwand der eigene RÜCKZUG (« Doch nicht mitfahren »,
//  Grund Pflicht) samt Grund ganz vom Schirm : er stand nicht mehr in der
//  Liste, und oben stand nur die Absage.
//   ① eigener Rückzug → genau die Zeile « ↩ Du hast deine Zusage
//     zurückgezogen (Grund) — Die Einsatzleitung organisiert neu. », und
//     KEIN « Abgesagt: <ich> … deine Zusage gilt weiter » (ROT OHNE DEN COMMIT) ;
//   ② die eigene Absage bleibt, wie sie war ; sie hat Vorrang ;
//   ③ ohne eigenen Eintrag : keine der beiden Zeilen, die Liste wie zuvor.
//  Gerendert wird der ECHTE Schirm (App.jsx#MA, Reiter Profil), wie in
//  w4/r35-view-as-ma-gleich-ma-sitzung, nur ohne Datenbank. Nur Anzeige.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";

const NAME = "Anna Muster";
const montag = (() => { const d = new Date(); const t = (d.getUTCDay() + 6) % 7; d.setUTCDate(d.getUTCDate() - t); return d.toISOString().slice(0, 10); })();
const morgen = (() => { const d = new Date(); d.setDate(d.getDate() + 1); return d.toISOString().slice(0, 10); })();
const STAMM = { mitarbeiter: [
  { id: "m-1", name: "Anna Muster", geburtstag: "1990-01-01", funktionen: ["150"] },
  { id: "m-2", name: "Bert Beispiel", geburtstag: "1991-02-02", funktionen: ["300"] },
  { id: "m-3", name: "Carla Clever", geburtstag: "1992-03-03", funktionen: ["300"] }],
  baustellen: [{ id: "bs1", name: "Nord" }] };
const WOCHE = { tag: "KW44", monday: montag + "T00:00:00.000Z", blocks: [] };
const fahrt = (extra) => ({ id: "fg1", datum: morgen, baustelle: "Nord", status: "Bestätigt", plaetze: 3, treffpunkt: "Bahnhof Nord",
  abfahrtZeit: "06:15", fahrer: { maId: "m-2", name: "Bert Beispiel" }, mitfahrer: [{ maId: "m-1", name: "Anna Muster" }], ...extra });
const CARLA = { "m-3": { grund: "Arzttermin", name: "Carla Clever", ts: "2026-10-26T08:00:00Z" } };

let MA, h, prerenderToNodeStream, QueryClient, QueryClientProvider, unpackWeek, normSd;
const noop = () => {};
async function profil(fg) {
  window.location.pathname = "/ma/profil";
  const props = {
    data: { weeks: [unpackWeek(WOCHE)], stammdaten: normSd(STAMM) },
    name: NAME, wi: 0, hinweise: {}, conf: {}, lohn: [], qualis: [], ist: {}, verf: {}, ui: {}, waState: {},
    antraege: [], msgs: [], anwesen: {}, psaq: {}, lnState: {},
    toast: noop, setWi: noop, updateWeek: noop, setAntraege: noop, setConf: noop, setMsgs: noop, setStammdaten: noop,
    onHome: noop, onTutorial: noop, setQualis: noop, setLnState: noop, setIst: noop, setPsaq: noop, setAnwesen: noop,
    mutiereAnwesen: noop, setVerf: noop, setUi: noop, setUiWieImHaus: noop, setWaState: noop };
  const qc = new QueryClient();
  qc.setQueryData(["fahrgemeinschaft", "bestaetigt"], [fg]);
  const { prelude } = await prerenderToNodeStream(h(QueryClientProvider, { client: qc }, h(MA, props)));
  let html = "";
  for await (const t of prelude) html += t;
  const text = html.replace(/<!--.*?-->/g, "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ");   // FIX-TANK 08.11 : le séparateur <!-- --> de React n'est pas un espace affiché (« Abgesagt : » n'existait qu'ici)
  const i = text.indexOf("MEINE FAHRGEMEINSCHAFT");
  expect(i, "das Paneel ist gerendert").toBeGreaterThan(0);
  return text.slice(i);
}
const abgesagtZeile = (t) => (t.match(/↩ Abgesagt: [^—]*— Die Einsatzleitung organisiert neu; deine Zusage gilt weiter\./) || [""])[0];

beforeAll(async () => {
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)),
    removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; } });
  vi.stubGlobal("window", { addEventListener: noop, removeEventListener: noop, dispatchEvent: () => true,
    location: { pathname: "/ma/profil", search: "", hostname: "localhost", href: "http://localhost/ma/profil" },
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

describe("train-r35 · Komposition EXT-02 × D : der eigene Rückzug bleibt sichtbar", () => {
  it("① eigener Rückzug : seine Zeile mit Grund, und er steht nicht in « Abgesagt … deine Zusage gilt weiter »", async () => {
    const t = await profil(fahrt({ absagen: CARLA, empfangZurueckgezogen: { "m-1": { grund: "Kind krank", name: NAME, ts: "2026-10-26T09:00:00Z" } } }));
    expect(t).toContain("↩ Du hast deine Zusage zurückgezogen (Kind krank) — Die Einsatzleitung organisiert neu.");
    const liste = abgesagtZeile(t);
    expect(liste, "die anderen stehen weiter da").toContain("Carla Clever");
    expect(liste).not.toContain(NAME);
    expect(t, "der Grund der anderen nie (E9)").not.toContain("Arzttermin");
    expect(t).not.toContain("Du hast abgesagt");
  });

  it("② die eigene Absage bleibt, wie sie war, und hat Vorrang vor dem Rückzug", async () => {
    const t = await profil(fahrt({ absagen: { ...CARLA, "m-1": { grund: "Zug verpasst", name: NAME, ts: "2026-10-26T10:00:00Z" } },
      empfangZurueckgezogen: { "m-1": { grund: "Kind krank", name: NAME, ts: "2026-10-26T09:00:00Z" } } }));
    expect(t).toContain("↩ Du hast abgesagt (Zug verpasst) — Die Einsatzleitung organisiert neu.");
    expect(t).not.toContain("Du hast deine Zusage zurückgezogen");
    expect(abgesagtZeile(t)).not.toContain(NAME);
  });

  it("③ ohne eigenen Eintrag : keine der beiden Zeilen, die Liste nennt die anderen", async () => {
    const t = await profil(fahrt({ absagen: CARLA }));
    expect(t).not.toContain("Du hast deine Zusage zurückgezogen");
    expect(t).not.toContain("Du hast abgesagt");
    expect(abgesagtZeile(t)).toContain("Carla Clever");
  });
});
