// ============================================================
//  05.11.2026 · LA COQUILLE GARDÉE, LUE PAR LE COMPTE DES NACHWEISE MANQUANTS
//  (App.jsx#Dispo, `lnOffen`).
//
//  `lnDossierRepository.phaseZuruecknehmen` laisse `{}` sous la clé du jour
//  de `state:ln`. Décision : la coquille est GARDÉE (aucun retrait de
//  données) ; ce sont les lecteurs qui l'ignorent (`lnRecMitInhalt`).
//  `lnOffen` lisait le rec brut : `{}` est vrai, donc le jour repris n'était
//  plus compté manquant — le badge LN, `lnFehlt` de la file, `altZaehler.ln`
//  et dispoErledigen sous-comptaient.
//   ① trois jours planifiés, tous en coquille `{}` : lnFehlt = 3 ;
//   ② témoin : un vrai rec `{st:"hochgeladen", fileId}` sur un jour, les deux
//     autres en coquille : lnFehlt = 2 (le porteur n'est pas compté) ;
//   ③ témoin du montage : aucune clé du tout, lnFehlt = 3 (vrai avant comme
//     après le correctif).
//  Rendu : le VRAI écran Disposition (copie d'App.jsx à l'octet, plus un
//  export, hors de src/), prerender serveur ; `lnFehlt` est lu à l'endroit
//  où la Disposition le remet à `weltFuerKoordination` (espion sur le module
//  importé, implémentation d'origine conservée). DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const welten = [];
vi.mock("../../koordination/sichten.js", async (orig) => {
  const m = await orig();
  return { ...m, weltFuerKoordination: (arg, ...rest) => { welten.push(arg); return m.weltFuerKoordination(arg, ...rest); } };
});

const HIER = path.dirname(fileURLToPath(import.meta.url));
const LEGACY = path.resolve(HIER, "../../../legacy");
// S5-LAGE 23.12.2026 : seule une Schicht finie peut manquer. Les trois jours sont donc ceux de la semaine PASSÉE (avant : la semaine en cours, vrai seulement en fin de semaine).
const montagVor = (wochen) => { const d = new Date(); const t = (d.getUTCDay() + 6) % 7; d.setUTCDate(d.getUTCDate() - t - 7 * wochen); return d.toISOString().slice(0, 10); };
const montag = montagVor(1);
const STAMM = { mitarbeiter: [
  { id: "m-1", name: "Anna Muster", geburtstag: "1990-01-01", funktionen: ["300"] },
  { id: "m-2", name: "Bert Beispiel", geburtstag: "1991-02-02", funktionen: ["300"] }],
  baustellen: [{ id: "bs1", name: "Nord" }] };
const tagD = ["07:00", "Kunde A"];
const WOCHE = { tag: "KW44", monday: montag + "T00:00:00.000Z", blocks: [
  { a: "Nord, Hauptstr. 1", rn: "R1", t: ["Nord", "Nord", "Nord", "", "", "", ""],
    d: [tagD, tagD, tagD, null, null, null, null],
    p: [[["300", "Anna Muster", "", "", "m-1", ""], ["300", "Anna Muster", "", "", "m-1", ""], ["300", "Bert Beispiel", "", "", "m-2", ""]]],
    m: [] }] };
const ECHT = { st: "hochgeladen", fileId: "f-ln1", wer: "Anna Muster", ts: "2026-11-02T08:00:00.000Z" };

let h, prerenderToNodeStream, QueryClient, QueryClientProvider, Dispo, unpackWeek, normSd, tmp;
const noop = () => {};

async function lnFehlt(lnState, woche = WOCHE) {
  welten.length = 0;
  const props = {
    data: { weeks: [unpackWeek(woche)], stammdaten: normSd(STAMM) }, wi: 0, drole: "master", droleList: ["master"],
    hinweise: {}, conf: {}, lohn: [], qualis: [], ist: {}, verf: {}, ui: {}, waState: {}, antraege: [], msgs: [],
    anwesen: {}, psaq: {}, lnState, dispoProfiles: {}, dispoMsgs: [], dpEintragRef: { current: null },
    toast: noop, setWi: noop, updateWeek: noop, addWeek: noop, copyWeek: noop, setAntraege: noop, setConf: noop,
    setMsgs: noop, setStammdaten: noop, onHome: noop, onTutorial: noop, setQualis: noop, setLnState: noop, setIst: noop,
    setPsaq: noop, setAnwesen: noop, mutiereAnwesen: noop, setVerf: noop, setUi: noop, setUiWieImHaus: noop,
    setWaState: noop, setDispoProfiles: noop, setDispoMsgs: noop, dispoMsgsAnzeigen: noop, setShowroom: noop,
    onExport: noop, onImport: noop, onViewAsMa: noop, setHinweise: noop, setLohn: noop };
  const qc = new QueryClient();
  try {
    const { prelude } = await prerenderToNodeStream(h(QueryClientProvider, { client: qc }, h(Dispo, props)), { onError: noop });
    for await (const _ of prelude) { void _; /* vider le flux */ }
  } catch { /* un enfant peut tomber au rendu serveur : lnFehlt est déjà lu plus haut dans le corps de Dispo */ }
  const w = welten.find((x) => x && "lnFehlt" in x);
  expect(w, "la Disposition a remis sa file à weltFuerKoordination").toBeTruthy();
  return w.lnFehlt;
}

beforeAll(async () => {
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)),
    removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; } });
  vi.stubGlobal("window", { addEventListener: noop, removeEventListener: noop, dispatchEvent: () => true,
    location: { pathname: "/", search: "", hostname: "localhost", href: "http://localhost/" },
    history: { pushState: noop, replaceState: noop }, localStorage: globalThis.localStorage });
  vi.spyOn(console, "warn").mockImplementation(noop);
  vi.spyOn(console, "error").mockImplementation(noop);
  // La copie d'App.jsx, à l'octet, plus un export : hors de src/, effacée après.
  const quelle = fs.readFileSync(path.join(LEGACY, "App.jsx"), "utf8");
  const abs = quelle.replace(/(from\s*|import\s*\(\s*|import\s+)"(\.\.?\/[^"]+)"/g,
    (_, vor, rel) => `${vor}"${path.resolve(LEGACY, rel).split(path.sep).join("/")}"`);
  tmp = fs.mkdtempSync(path.join(os.tmpdir(), "lnoffen-probe-"));
  const probe = path.join(tmp, "AppLnOffenProbe.jsx");
  fs.writeFileSync(probe, abs + "\nexport { Dispo };\n");
  ({ createElement: h } = await import("react"));
  ({ prerenderToNodeStream } = await import("react-dom/static"));
  ({ QueryClient, QueryClientProvider } = await import("@tanstack/react-query"));
  ({ Dispo } = await import(/* @vite-ignore */ probe));
  ({ unpackWeek } = await import("../../../lib/woche.js"));
  ({ normSd } = await import("../../../lib/lohn.js"));
}, 600000);
afterAll(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); if (tmp) fs.rmSync(tmp, { recursive: true, force: true }); });

describe("Disposition · lnOffen compte la coquille {} comme un Nachweis manquant", () => {
  it("① trois jours planifiés en coquille {} : lnFehlt = 3", async () => {
    expect(await lnFehlt({ "KW44|0|0": {}, "KW44|0|1": {}, "KW44|0|2": {} })).toBe(3);
  }, 600000);
  it("② témoin : un vrai dépôt n'est pas compté, les deux coquilles le sont : lnFehlt = 2", async () => {
    expect(await lnFehlt({ "KW44|0|0": ECHT, "KW44|0|1": {}, "KW44|0|2": {} })).toBe(2);
  }, 600000);
  it("③ témoin du montage : sans aucune clé, les trois jours manquent : lnFehlt = 3", async () => {
    expect(await lnFehlt({})).toBe(3);
  }, 600000);
  // S5-LAGE 23.12.2026 — un Nachweis ne peut manquer qu'après la Schicht (lnSchichtBeendet)
  it("④ les jours à venir ne manquent pas encore : lnFehlt = 0", async () => {
    expect(await lnFehlt({}, { ...WOCHE, monday: montagVor(-1) + "T00:00:00.000Z" })).toBe(0);
  }, 600000);
  it("⑤ un Nachweis refusé d'une Schicht finie reste compté ; accepté, il ne l'est plus", async () => {
    expect(await lnFehlt({ "KW44|0|0": { st: "abgelehnt", motiv: "unleserlich", fileId: "f" } })).toBe(3);
    expect(await lnFehlt({ "KW44|0|0": { st: "geprueft", fileId: "f" } })).toBe(2);
  }, 600000);
});
