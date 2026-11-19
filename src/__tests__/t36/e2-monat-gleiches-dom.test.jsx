// T36 · W2 (train 38, M3.app37) — MonatView sort d'App.jsx À COMPORTEMENT ÉGAL, preuve 2/2 : le RENDU.
// Mêmes données inventées, même horloge → même HTML, avant (App.jsx) et après (src/modules/statistik/MonatView.jsx).
// Le banc importe App.jsx : le cycle App.jsx ↔ module s'évalue sans lire un nom trop tôt.
// Sur la base, MonatView n'était pas exporté : la fixture a été écrite avec le seul mot « export » posé devant
// `function MonatView` (même ligne, rien d'autre), puis retiré. Après, App.jsx le réexporte (l.12528).
// Limite déclarée : rendu serveur (pas d'useEffect, pas de clic) — E1 couvre le reste, le texte étant identique.
// T36_FIXTURE=schreiben réécrit les HTML attendus — à ne faire QUE sur la base, jamais après le déplacement.
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { tmpdir } from "node:os";
import path from "node:path";
import process from "node:process";
import { emptyBlock } from "../../lib/woche.js";

const FIX = new URL("./fixtures/monat-e2.json", import.meta.url);
const sha = (t) => createHash("sha256").update(t).digest("hex");
const neu = {};
const noop = () => {};
const mkPers = (f, n) => { const p = { perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) }; p.perDay[0] = { funktion: f, gemeldet: n, abgerechnet: "", auto: "" }; p.perDay[2] = { funktion: f, gemeldet: n, abgerechnet: "", auto: "" }; return p; };
function woche(tag, montag, ort) {
  const b = emptyBlock();
  b.titles[0] = ort;
  b.days[0] = { ...b.days[0], uhrzeit: "07:00 - 15:00", kunde: "Kunde Probe", ln: "x", status: "" };
  b.days[2] = { ...b.days[2], uhrzeit: "22:00 - 06:00", kunde: "Kunde Probe", ln: "", status: "" };
  b.pers = [mkPers("100 SI", "Testperson Eins"), mkPers("150 SA", "Testperson Zwei")];
  return { tag, monday: montag.toISOString(), blocks: [b] };
}
const stammdaten = { mitarbeiter: [{ id: "t-1", name: "Testperson Eins" }, { id: "t-2", name: "Testperson Zwei" }] };
const voll = { weeks: [woche("12.10-18.10.26", new Date(2026, 9, 12), "Baustelle Probe"), woche("09.11-15.11.26", new Date(2026, 10, 9), "Baustelle Zwei")], stammdaten };
const leer = { weeks: [], stammdaten: { mitarbeiter: [] } };
const FAELLE = [
  ["master-voll", { data: voll, drole: "master" }],
  ["master-leer", { data: leer, drole: "master" }],
  ["statistiker-voll", { data: voll, drole: "statistiker" }],
  ["lohn-voll", { data: voll, drole: "lohn" }],
  ["einsatzleiter-voll", { data: voll, drole: "einsatzleiter" }],
];

describe("T36 · E2 — MonatView : même DOM pour les mêmes données", () => {
  let h, renderToString, MonatView, QueryClient, QueryClientProvider;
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
    ({ MonatView } = await import("../../legacy/App.jsx"));
    ({ QueryClient, QueryClientProvider } = await import("@tanstack/react-query"));
  }, 300000);
  afterAll(() => { if (process.env.T36_FIXTURE === "schreiben") writeFileSync(FIX, JSON.stringify(neu, null, 1) + "\n"); vi.useRealTimers(); vi.unstubAllGlobals(); vi.restoreAllMocks(); });

  it("App.jsx fournit MonatView", () => { expect(typeof MonatView).toBe("function"); });

  for (const [name, props] of FAELLE) {
    it(`${name} : le HTML est celui de la base`, () => {
      const html = renderToString(h(QueryClientProvider, { client: new QueryClient() }, h(MonatView, { toast: noop, goto: noop, ...props })));
      if (process.env.T36_FIXTURE === "schreiben") { neu[name] = { laenge: html.length, sha: sha(html) }; return; }
      const soll = JSON.parse(readFileSync(FIX, "utf8"))[name];
      if (sha(html) !== soll.sha) writeFileSync(path.join(tmpdir(), `t36-w2-e2-${name}.html`), html);   // l'écart se lit à côté
      expect(html.length).toBe(soll.laenge);
      expect(sha(html)).toBe(soll.sha);
    });
  }
});
