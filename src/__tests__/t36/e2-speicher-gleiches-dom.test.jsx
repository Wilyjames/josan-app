// T36 · W1 (train 37, M3.app37) — SpeicherView sort d'App.jsx À COMPORTEMENT ÉGAL, preuve 2/2 : le RENDU.
// Mêmes données inventées, même horloge → même HTML, avant (App.jsx) et après (src/modules/dateien/SpeicherView.jsx).
// Le banc importe d'abord App.jsx : le cycle App.jsx ↔ module s'évalue sans lire un nom trop tôt.
// Sur la base, SpeicherView n'était pas exporté : la fixture a été écrite sur ee18deeb2c avec le seul mot « export »
// posé devant `function SpeicherView` (même ligne, rien d'autre), puis retiré. Après, App.jsx le réexporte (l.14840).
// Limite déclarée : rendu serveur (pas d'useEffect, pas de clic) — E1 couvre le reste, le texte étant identique.
// T36_FIXTURE=schreiben réécrit les HTML attendus — à ne faire QUE sur la base, jamais après le déplacement.
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { tmpdir } from "node:os";
import path from "node:path";
import process from "node:process";

const FIX = new URL("./fixtures/speicher-e2.json", import.meta.url);
const sha = (t) => createHash("sha256").update(t).digest("hex");
const neu = {};
const noop = () => {};
const lnState = { "2026-11-09|B-1": { fileId: "f-ln-1", fileName: "ln-probe.pdf", freigegeben: false }, "2026-11-10|B-2": { fileId: "f-ln-2", freigegeben: true } };
const antraege = [{ id: "a-1", typ: "krank", maName: "Testperson Eins", fileId: "f-au-1", fileName: "au-probe.pdf", freigegeben: false }, { id: "a-2", typ: "urlaub", maName: "Testperson Zwei" }];
const lohn = [{ id: "l-1", ma: "Testperson Eins", monat: "2026-10", fileId: "f-lohn-1", fileName: "lohn-probe.pdf", freigegeben: false }];
const qualis = [{ id: "q-1", maName: "Testperson Zwei", art: "Ersthelfer", fileId: "f-q-1", fileName: "q-probe.pdf" }];
const FAELLE = [
  ["master-voll", { drole: "master", lnState, antraege, lohn, qualis }],
  ["master-leer", { drole: "master", lnState: {}, antraege: [], lohn: [], qualis: [] }],
  ["lohn-voll", { drole: "lohn", lnState, antraege, lohn, qualis }],
  ["buero-voll", { drole: "buero", lnState, antraege, lohn, qualis }],
  ["einsatzleiter-voll", { drole: "einsatzleiter", lnState, antraege, lohn, qualis }],
];

describe("T36 · E2 — SpeicherView : même DOM pour les mêmes données", () => {
  let h, renderToString, SpeicherView;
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
    ({ SpeicherView } = await import("../../legacy/App.jsx"));
  }, 300000);
  afterAll(() => { if (process.env.T36_FIXTURE === "schreiben") writeFileSync(FIX, JSON.stringify(neu, null, 1) + "\n"); vi.useRealTimers(); vi.unstubAllGlobals(); vi.restoreAllMocks(); });

  it("App.jsx fournit SpeicherView", () => { expect(typeof SpeicherView).toBe("function"); });

  for (const [name, props] of FAELLE) {
    it(`${name} : le HTML est celui de la base`, () => {
      const roh = renderToString(h(SpeicherView, { setLnState: noop, setAntraege: noop, setLohn: noop, toast: noop, ...props }));
      // A3-PERSONAL (23.12.2026, entschieden) : la case des Leistungsnachweise, jamais cochée d'avance, et les mots qui vont avec ; ramenés à la forme d'avant, le reste octet pour octet.
      expect(roh).not.toMatch(/data-testid="speicher-mit-ln"[^>]*checked/);
      const html = roh.replace(/<label class="chk"><input type="checkbox" data-testid="speicher-mit-ln".*?<\/label>/, "").replace("Empfangene Uploads löschen", "Alle empfangenen Uploads löschen")
        .replace("Empfangene Dateien (Krankmeldungen und Lohn, Leistungsnachweise nur auf Wunsch) auf einmal", "Alle empfangenen Dateien (Krankmeldungen, Leistungsnachweise, Lohn) auf einmal");
      if (process.env.T36_FIXTURE === "schreiben") { neu[name] = { laenge: html.length, sha: sha(html) }; return; }
      const soll = JSON.parse(readFileSync(FIX, "utf8"))[name];
      if (sha(html) !== soll.sha) writeFileSync(path.join(tmpdir(), `t36-w1-e2-${name}.html`), html);   // l'écart se lit à côté
      expect(html.length).toBe(soll.laenge);
      expect(sha(html)).toBe(soll.sha);
    });
  }
});
