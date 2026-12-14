// T36 · W3 (train 38, M3.gf38) — MsgsView sort d'App.jsx À COMPORTEMENT ÉGAL, preuve 2/2 : le RENDU.
// Mêmes données inventées, même horloge → même HTML, avant (App.jsx) et après (src/modules/mitteilungen/MsgsView.jsx).
// Le banc importe App.jsx : le cycle App.jsx ↔ module s'évalue sans lire un nom trop tôt.
// Sur la base, MsgsView n'était pas exporté : la fixture a été écrite avec le seul mot « export » posé devant
// `function MsgsView` (même ligne, rien d'autre), puis retiré. Après, App.jsx le réexporte (l.13651).
// Limite déclarée : rendu serveur (pas d'useEffect, pas de clic) — E1 couvre le reste, le texte étant identique.
// Stabilité : l'écran monte un composant `faul()` (SchwarzesBrett) ; on rend tous les cas jusqu'à ce que plus rien ne change
// (comme e2-stammdaten), et l'attribut `data-cstck` (pile de composants que React écrit en dev, avec chemins absolus et
// numéros de ligne) est retiré avant l'empreinte : il dépend du dossier de travail et de la ligne, pas de l'écran.
// T36_FIXTURE=schreiben réécrit les HTML attendus — à ne faire QUE sur la base, jamais après le déplacement.
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { tmpdir } from "node:os";
import path from "node:path";
import process from "node:process";
import { ROLE_TOPICS } from "../../lib/roles.js";

const FIX = new URL("./fixtures/msgs-e2.json", import.meta.url);
const sha = (t) => createHash("sha256").update(t).digest("hex");
const neu = {};
const noop = () => {};
const mitarbeiter = [
  { id: "t-1", name: "Testperson Eins", tel: "0151 000" },
  { id: "t-2", name: "Testperson Zwei" },
];
const msgs = [
  { id: "m-1", maId: "t-1", name: "Testperson Eins", from: "ma", topic: "allgemein", text: "Frage zur Schicht", ts: "2026-11-13T07:00:00.000Z", rd: false, rm: false },
  { id: "m-2", maId: "t-1", name: "Testperson Eins", from: "dispo", von: "Geschäftsführung", topic: "allgemein", text: "Antwort", ts: "2026-11-13T08:50:00.000Z", rd: true, rm: false },
  { id: "m-3", maId: "t-2", name: "Testperson Zwei", from: "ma", topic: "problem", text: "Problem gemeldet", ts: "2026-11-12T16:00:00.000Z", rd: true, rm: false },
];
const voll = { weeks: [], stammdaten: { mitarbeiter } };
const leer = { weeks: [], stammdaten: { mitarbeiter: [] } };
const FAELLE = [
  ["master-voll", { data: voll, msgs, drole: "master", topics: ROLE_TOPICS.master }],
  ["master-leer", { data: leer, msgs: [], drole: "master", topics: ROLE_TOPICS.master }],
  ["einsatzleiter-voll", { data: voll, msgs, drole: "einsatzleiter", topics: ROLE_TOPICS.einsatzleiter }],
  ["statistiker-voll", { data: voll, msgs, drole: "statistiker", topics: ROLE_TOPICS.statistiker }],
  ["chefin-voll", { data: voll, msgs, drole: "chefin", topics: ROLE_TOPICS.chefin, michId: "p-1", michName: "Person Eins" }],
];

describe("T36 · E2 — MsgsView : même DOM pour les mêmes données", () => {
  let h, renderToString, MsgsView, QueryClient, QueryClientProvider;
  beforeAll(async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-11-13T09:00:00Z"));
    const ls = new Map();
    vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)),
      removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; } });
    vi.stubGlobal("window", { addEventListener: () => {}, removeEventListener: () => {}, dispatchEvent: () => true,
      location: { pathname: "/", search: "", hostname: "localhost", href: "http://localhost/" },
      history: { pushState: () => {}, replaceState: () => {} }, localStorage: globalThis.localStorage });
    vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.spyOn(console, "error").mockImplementation(() => {});
    ({ createElement: h } = await import("react"));
    ({ renderToString } = await import("react-dom/server"));
    ({ MsgsView } = await import("../../legacy/App.jsx"));
    ({ QueryClient, QueryClientProvider } = await import("@tanstack/react-query"));
  }, 300000);
  const rendern = (props) => renderToString(h(QueryClientProvider, { client: new QueryClient() }, h(MsgsView, { toast: noop, setMsgs: noop, dispoProfiles: [], ...props })))
    .replace(/ data-cstck="[^"]*"/g, "");
  beforeAll(async () => {
    // Fini quand AUCUN cas ne porte plus la marque d'un Suspense abandonné (le composant faul est chargé) ET que deux
    // tours de suite rendent la même chose. Sous charge, deux tours « Wird geladen » identiques ne suffisent pas.
    const ABGEBROCHEN = "Switched to client rendering";
    let vorher = "";
    for (let runde = 0; runde < 400; runde++) {
      const htmls = FAELLE.map(([, props]) => rendern(props));
      const jetzt = htmls.map(sha).join("");
      if (jetzt === vorher && !htmls.some((x) => x.includes(ABGEBROCHEN))) return;
      vorher = jetzt;
      await new Promise((r) => setTimeout(r, 50));
    }
    throw new Error("le rendu de MsgsView ne se stabilise pas");
  }, 600000);
  afterAll(() => { if (process.env.T36_FIXTURE === "schreiben") writeFileSync(FIX, JSON.stringify(neu, null, 1) + "\n"); vi.useRealTimers(); vi.unstubAllGlobals(); vi.restoreAllMocks(); });

  it("App.jsx fournit MsgsView", () => { expect(typeof MsgsView).toBe("function"); });

  for (const [name, props] of FAELLE) {
    it(`${name} : le HTML est celui de la base`, () => {
      const html = rendern(props).replace(/<div class="sec" data-anker="statistiker-mitteilungen" data-wert="[^"]*">/, '<div class="sec">')
        .replace(/<button class="btn-prim sendbtn" aria-label="Senden" title="Senden">/g, '<button class="btn-prim sendbtn">').replace(/<button class="linkbtn" aria-label="Abbrechen">✕<\/button>/g, '<button class="linkbtn">✕</button>');   // Q10 (13.12, ordre Z1) : le nom accessible de deux boutons à icône seule, retiré mot pour mot ; tout le reste = la base   // ST-24 (41) : l ancre de banc posée exprès est retirée avant l empreinte (attributs seuls)
      if (process.env.T36_FIXTURE === "schreiben") { neu[name] = { laenge: html.length, sha: sha(html) }; return; }
      const soll = JSON.parse(readFileSync(FIX, "utf8"))[name];
      if (sha(html) !== soll.sha) writeFileSync(path.join(tmpdir(), `t36-w3-e2-${name}.html`), html);   // l'écart se lit à côté
      expect(html.length).toBe(soll.laenge);
      expect(sha(html)).toBe(soll.sha);
    });
  }
});
