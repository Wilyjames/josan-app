// T36 · MaPlan · E2 (12.11.2026, M2.u-app1-a) — MaPlan sort d'App.jsx À COMPORTEMENT ÉGAL, preuve 2/2 : le RENDU.
// MaPlan n'est pas exporté : on rend son seul hôte, MA (exporté, App.jsx l.6933), sur l'onglet « plan » (/ma/plan),
// comme src/modules/ln/__tests__/coquille-app-schichtkarte.test.jsx. Mêmes données inventées, même horloge → même HTML,
// avant (MaPlan dans App.jsx) et après (MaPlan dans src/modules/ma/MaPlan.jsx). Rien d'autre que MaPlan ne bouge.
// Limite déclarée : rendu serveur (pas d'useEffect, pas de clic) — E1 couvre le reste, le texte étant identique.
// T36_FIXTURE=schreiben réécrit les HTML attendus — à ne faire QUE sur la base, jamais après le déplacement.
import { nameVorher } from "../wily-1224/_nameVorher.js";   // WILY-1224 : l'empreinte d'avant se prend avec l'ancien nom
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { tmpdir } from "node:os";
import path from "node:path";
import process from "node:process";

const FIX = new URL("./fixtures/maplan-e2.json", import.meta.url);
const sha = (t) => createHash("sha256").update(nameVorher(t)).digest("hex");
const neu = {};
const noop = () => {};
const NAME = "Testperson Eins";
const MONTAG = "2026-11-09";   // horloge figée : jeudi 12.11.2026
const STAMM = { mitarbeiter: [
  { id: "t-1", name: NAME, geburtstag: "1990-01-01", funktionen: ["150"] },
  { id: "t-2", name: "Testperson Zwei", geburtstag: "1991-02-02", funktionen: ["300"] }],
  baustellen: [{ id: "b-1", name: "Baustelle Probe" }] };
const WOCHE = { tag: "KW46", monday: MONTAG + "T00:00:00.000Z", blocks: [
  { a: "Baustelle Probe, Teststr. 1", rn: "R1", t: ["Baustelle Probe", "Baustelle Probe", "", "", "", "", ""],
    d: [["07:00", "Kunde A"], ["06:00", "Kunde A"], null, null, null, null, null],
    p: [[["150", NAME, "", "", "t-1", ""]], [["150", NAME, "", "", "t-1", ""], ["300", "Testperson Zwei", "", "", "t-2", ""]]], m: [] }] };
const KEY = "KW46|0|0";

let MA, h, prerenderToNodeStream, QueryClient, QueryClientProvider, unpackWeek, normSd;
const basis = () => ({
  data: { weeks: [unpackWeek(WOCHE)], stammdaten: normSd(STAMM) },
  name: NAME, wi: 0, hinweise: {}, conf: {}, lohn: [], qualis: [], ist: {}, verf: {}, ui: {},
  waState: { [`KW46_${NAME.toLowerCase()}`]: "2026-11-01T00:00:00.000Z" },
  antraege: [], msgs: [], anwesen: {}, psaq: {}, lnState: {},
  toast: noop, setWi: noop, updateWeek: noop, setAntraege: noop, setConf: noop, setMsgs: noop, setStammdaten: noop,
  onHome: noop, onTutorial: noop, setQualis: noop, setLnState: noop, setIst: noop, setPsaq: noop, setAnwesen: noop,
  mutiereAnwesen: noop, setVerf: noop, setUi: noop, setUiWieImHaus: noop, setWaState: noop });
const FAELLE = [
  ["woche-voll", (p) => p],
  ["woche-leer", (p) => ({ ...p, data: { ...p.data, weeks: [] } })],
  ["ln-hochgeladen", (p) => ({ ...p, lnState: { [KEY]: { st: "hochgeladen", fileId: "f-ln1", wer: NAME } } })],
  ["ln-coquille", (p) => ({ ...p, lnState: { [KEY]: {} } })],
  ["andere-person", (p) => ({ ...p, name: "Testperson Zwei", waState: { "KW46_testperson zwei": "2026-11-01T00:00:00.000Z" } })],
  ["nicht-freigegeben", (p) => ({ ...p, waState: {} })],
];

describe("T36 · E2 — MaPlan : même DOM pour les mêmes données (rendu par MA, onglet plan)", () => {
  beforeAll(async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-11-12T09:00:00Z"));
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
    ({ MA } = await import("../../legacy/App.jsx"));
    ({ unpackWeek } = await import("../../lib/woche.js"));
    ({ normSd } = await import("../../lib/lohn.js"));
  }, 600000);
  afterAll(() => { if (process.env.T36_FIXTURE === "schreiben") writeFileSync(FIX, JSON.stringify(neu, null, 1) + "\n"); vi.useRealTimers(); vi.unstubAllGlobals(); vi.restoreAllMocks(); });

  const rendern = async (fall) => {
    window.location.pathname = "/ma/plan";
    // A1 23.12 : les réponses de la semaine sont LUES (et vides). Pas encore lues, le Plan dit « wird geladen … » au lieu de « offen » ; la base figée ici est l'écran lu.
    const client = new QueryClient(); client.setQueryData(["bestaetigung", WOCHE.tag], { conf: {}, conf2: {} });
    const { prelude } = await prerenderToNodeStream(h(QueryClientProvider, { client }, h(MA, fall(basis()))));
    let html = "";
    for await (const t of prelude) html += t;
    // Z5 23.12 : l'Ersteinrichtung (FirstLogin, hors de MaPlan) cache le salut, qui couvrait ses boutons. Cette balise-là, une fois, rien d'autre.
    const SALUT = "<style>.wtoast{display:none}</style>";
    if (html.split(SALUT).length > 2) throw new Error("la balise du salut est là plus d'une fois");
    return html.replace(SALUT, "");
  };

  // Les écrans `faul()` (lazy) se chargent au premier rendu : on rend tous les cas jusqu'à ce que plus rien ne change.
  beforeAll(async () => {
    let vorher = "";
    for (let runde = 0; runde < 60; runde++) {
      let jetzt = "";
      for (const [, fall] of FAELLE) jetzt += sha(await rendern(fall));
      if (jetzt === vorher) return;
      vorher = jetzt;
      await new Promise((r) => setTimeout(r, 50));
    }
    throw new Error("le rendu de MA/plan ne se stabilise pas");
  }, 600000);

  it("le plan est bien rendu (la carte de la Schicht et l'ancre ma-plan sont là)", async () => {
    const html = await rendern(FAELLE[0][1]);
    expect(html).toContain('data-anker="ma-plan"');
    expect(html).toContain("mcard");
  }, 300000);

  for (const [name, fall] of FAELLE) {
    it(`${name} : le HTML est celui de la base`, async () => {
      // MA-1 (23.12, INFO-STANDARD) : la carte dit quand commence la première Schicht sans réponse, et ce qui se passe sinon — cette seule phrase, ramenée à celle d'hier
      const html = nameVorher(await rendern(fall)).replace(/<small>(?:Die erste|Beginn): [A-Z][a-z]\. \d\d\.\d\d\., \d\d:\d\d\. Ohne deine Antwort weiß die Einsatzleitung nicht, ob du kommst\.<\/small>/, "<small>Die Einsatzleitung sieht deine Antwort sofort.</small>")
        .replace(/(data-testid="mc-ln-nachweis") data-ln="[^"]*"/g, "$1")   // 25.12 (e41475fc290) : la marque invisible du jour de la ligne, pour que la photo du Leistungsnachweis aille au bon jour
        .replace(/(\d)\u00a0(Einsatz|Einsätze) · /g, "$1 $2 · ")   // 26.12 : die Zahl bricht nicht mehr von ihrem Wort ab (geschütztes Leerzeichen), einzige Abweichung
        .replace(/(\d) Std\.<\/small>/g, "$1 h</small>");   // 24.12 (Chef) : « Std. » dans l'en-tête de la semaine, seul écart de mot
      if (process.env.T36_FIXTURE === "schreiben") { neu[name] = { laenge: html.length, sha: sha(html) }; return; }
      const soll = JSON.parse(readFileSync(FIX, "utf8"))[name];
      if (sha(html) !== soll.sha) writeFileSync(path.join(tmpdir(), `t36-maplan-e2-${name}.html`), html);   // l'écart se lit à côté
      expect(html.length).toBe(soll.laenge);
      expect(sha(html)).toBe(soll.sha);
    }, 300000);
  }
});
