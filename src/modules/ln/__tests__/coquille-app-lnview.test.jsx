// ============================================================
//  05.11.2026 · LA COQUILLE GARDÉE, LUE PAR LA TABLE LN LEGACY (App.jsx#LNView,
//  la vue « Klassisch » du LN-Management).
//
//  `lnDossierRepository.phaseZuruecknehmen` laisse `{}` sous la clé du jour
//  de `state:ln`. Décision : la coquille est GARDÉE (aucun retrait de
//  données) ; les lecteurs l'ignorent (`lnRecMitInhalt`). LNView lisait le
//  rec brut, et `{}` est vrai :
//   ① un jour planifié SANS équipe gagnait une ligne « fehlt » ;
//   ② sur un jour X du plan, `{}` remplaçait le repli `{st:"excel"}` ;
//   ③ « Fehlende anmahnen » ne relançait pas la ligne à coquille ;
//   ④ LN-VERLAUF comptait la coquille comme un Nachweis.
//
//  POURQUOI CE RENDU. LNView n'est pas exporté par App.jsx (et le jeton
//  App.jsx de ce correctif interdit d'en ajouter un) ; son seul hôte est
//  `LnManagementView` dans l'App Dispo entière (session, magasins), et le
//  dépôt n'a ni DOM (jsdom/happy-dom) ni @testing-library pour cliquer.
//  On rend donc le PLUS PETIT composant qui contient ces lignes, LNView
//  lui-même : une copie d'App.jsx (le texte du fichier, à l'octet, ses
//  imports relatifs réécrits en chemins absolus) + `export { LNView }`,
//  posée dans un dossier temporaire HORS de src/. On l'appelle une fois avec
//  un dispatcher de hooks minimal (rendu « superficiel ») : l'arbre rendu
//  donne les lignes de la table, la puce de statut de chacune, le titre du
//  Verlauf avec son compte, et le vrai `onClick` de « Fehlende anmahnen »,
//  qu'on appelle (frage → oui ; setMsgs capture les lettres).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const frageMock = vi.fn(async () => true);
vi.mock("../../../lib/frage.js", () => ({ frage: (...a) => frageMock(...a) }));

const HIER = path.dirname(fileURLToPath(import.meta.url));
const LEGACY = path.resolve(HIER, "../../../legacy");
const montag = (() => { const d = new Date(); const t = (d.getUTCDay() + 6) % 7; d.setUTCDate(d.getUTCDate() - t); return d.toISOString().slice(0, 10); })();
const STAMM = { mitarbeiter: [
  { id: "m-1", name: "Anna Muster", geburtstag: "1990-01-01", funktionen: ["300"] },
  { id: "m-2", name: "Bert Beispiel", geburtstag: "1991-02-02", funktionen: ["300"] }],
  baustellen: [{ id: "bs1", name: "Nord" }] };
const tagD = ["07:00", "Kunde A"];
//  Mo : Anna (équipe)           · coquille {}
//  Di : personne                · coquille {}            → aucune ligne
//  Mi : personne, LN « X »      · coquille {}            → ligne « Excel »
//  Do : Bert                    · vrai dépôt             → témoin
//  Fr : Bert                    · rien                   → témoin anmahnen
const WOCHE = { tag: "KW44", monday: montag + "T00:00:00.000Z", blocks: [
  { a: "Nord, Hauptstr. 1", rn: "R1", t: ["Nord", "Nord", "Nord", "Nord", "Nord", "", ""],
    d: [tagD, tagD, tagD, tagD, tagD, null, null],
    p: [[["300", "Anna Muster", "", "", "m-1", ""], null, null, ["300", "Bert Beispiel", "", "", "m-2", ""], ["300", "Bert Beispiel", "", "", "m-2", ""]]],
    m: [] }] };
const ECHT = { st: "hochgeladen", fileId: "f-ln4", wer: "Bert Beispiel", ts: "2026-11-02T08:00:00.000Z" };
const LN = { "KW44|0|0": {}, "KW44|0|1": {}, "KW44|0|2": {}, "KW44|0|3": ECHT };

let React, LNView, unpackWeek, normSd, tmp;

// ---------- rendu superficiel : un dispatcher de hooks minimal ----------
function flach(Comp, props, startSeg) {
  const I = React.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;
  const alt = I.H;
  let erster = true;
  const init = (v) => (typeof v === "function" ? v() : v);
  I.H = {
    useState: (v) => { const w = erster && startSeg ? startSeg : init(v); erster = false; return [w, () => {}]; },
    useReducer: (r, a, i) => [i ? i(a) : a, () => {}],
    useMemo: (f) => f(), useCallback: (f) => f, useRef: (v) => ({ current: v }),
    useEffect: () => {}, useLayoutEffect: () => {}, useInsertionEffect: () => {},
    useContext: (c) => c._currentValue, useId: () => ":r0:", useDebugValue: () => {},
    useSyncExternalStore: (s, g) => g(), useTransition: () => [false, (f) => f()], useDeferredValue: (v) => v,
  };
  try { return Comp(props); } finally { I.H = alt; }
}
const kinder = (n) => (n && n.props ? React.Children.toArray(n.props.children) : []);
function alle(n, test, out = []) {
  if (Array.isArray(n)) { n.forEach((x) => alle(x, test, out)); return out; }
  if (!n || typeof n !== "object" || !n.props) return out;
  if (test(n)) out.push(n);
  kinder(n).forEach((x) => alle(x, test, out));
  for (const v of Object.values(n.props)) if (v && typeof v === "object" && v.props && v !== n.props.children) alle(v, test, out);
  return out;
}
const text = (n) => (n == null || typeof n === "boolean" ? "" : typeof n !== "object" ? String(n)
  : Array.isArray(n) ? n.map(text).join("") : kinder(n).map(text).join(""));

const msgs = [];
const noop = () => {};
const props = (extra = {}) => {
  const week = unpackWeek(WOCHE);
  week.blocks[0].days[2].ln = "X";
  return { data: { weeks: [week], stammdaten: normSd(STAMM) }, week, updateWeek: noop, lnState: LN, setLnState: noop,
    msgs: [], setMsgs: (m) => { const v = typeof m === "function" ? m(msgs.slice()) : m; msgs.splice(0, msgs.length, ...v); },   // comme frischerWert : valeur ou fonction (hygiène state:msgs, msgsErinnerungErneuern) toast: noop, drole: "master", nurLesen: false, ...extra };
};
const zeilen = (baum) => {
  const tb = alle(baum, (n) => n.type === "tbody")[0];
  return kinder(tb).map((tr) => { const td = kinder(tr); return { tag: text(td[0]), team: text(td[2]), status: text(td[3]) }; });
};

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
  tmp = fs.mkdtempSync(path.join(os.tmpdir(), "lnview-probe-"));
  const probe = path.join(tmp, "AppLnViewProbe.jsx");
  fs.writeFileSync(probe, abs + "\nexport { LNView };\n");
  React = await import("react");
  ({ LNView } = await import(/* @vite-ignore */ probe));
  ({ unpackWeek } = await import("../../../lib/woche.js"));
  ({ normSd } = await import("../../../lib/lohn.js"));
}, 600000);
afterAll(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); if (tmp) fs.rmSync(tmp, { recursive: true, force: true }); });

describe("LNView (Klassisch) · la coquille {} se lit comme pas de rec", () => {
  it("① pas de ligne « fehlt » en trop pour un jour sans équipe à coquille", () => {
    const z = zeilen(flach(LNView, props()));
    expect(z.length).toBe(4);   // Mo (Anna), Mi (X), Do (Bert, dépôt), Fr (Bert) — pas Di
    expect(z.filter((r) => /ohne Schicht/.test(r.team)).length).toBe(1);   // seul le jour X, sans équipe
  });
  it("② un jour X du plan garde son repli « Excel » malgré la coquille", () => {
    const z = zeilen(flach(LNView, props()));
    const x = z.find((r) => /ohne Schicht/.test(r.team));
    expect(x && x.status).toBe("✓ liegt vor (Excel/WhatsApp)");
    // témoins : la coquille de Mo et le vide de Fr disent « fehlt », le dépôt de Do « hochgeladen »
    expect(z.map((r) => r.status)).toEqual(["fehlt", "✓ liegt vor (Excel/WhatsApp)", "hochgeladen", "fehlt"]);
  });
  it("③ « Fehlende anmahnen » relance la ligne à coquille comme une ligne sans rec", async () => {
    msgs.length = 0; frageMock.mockClear();
    const baum = flach(LNView, props());
    const knopf = alle(baum, (n) => n.type === "button" && /Fehlende anmahnen/.test(text(n)))[0];
    expect(knopf, "le bouton est rendu").toBeTruthy();
    await knopf.props.onClick();
    expect(frageMock).toHaveBeenCalledTimes(1);
    expect(frageMock.mock.calls[0][0].text).toMatch(/^2 /);   // Mo (coquille) + Fr (rien)
    expect(msgs.map((m) => m.name).sort()).toEqual(["Anna Muster", "Bert Beispiel"]);
  });
  it("④ LN-VERLAUF ne compte pas la coquille", () => {
    const baum = flach(LNView, props(), "verlauf");
    const sec = alle(baum, (n) => typeof n.props.t === "string" && n.props.t.startsWith("LN-Verlauf"))[0];
    expect(sec, "le Verlauf est rendu").toBeTruthy();
    expect(sec.props.t).toMatch(/\(1\)$/);   // le seul vrai dépôt (Do)
  });
});
