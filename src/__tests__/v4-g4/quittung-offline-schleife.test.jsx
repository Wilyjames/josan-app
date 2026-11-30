// ============================================================
//  M3 vague 4 · G4 point 8 (30.11.2026) · réserve G2 — la quittance de lecture AUTOMATIQUE boucle hors ligne.
//  La couche G2 de setMsgs (App.jsx l.1965) montre la liste lue, puis, refusée, REMET la liste d'avant et rend false :
//  l'effet « ouvrir le fil le lit » revoit des non-lus et réécrit, sans fin. Banc de COMPORTEMENT (miniHooks, pas de
//  jsdom) sur les trois écrans : MaFaden (Team, Dispo → MA), DispoFaden (Team du MA), MsgsView (Mitteilungen).
//  Un tour = rendu (l'effet écrit) → rendu de la liste lue → le réseau refuse (liste d'avant remise) → rendu.
//  komm:quittung_einmal_1130 AUS : une écriture par tour (la boucle, le rouge) ; AN : une seule, puis rien.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { miniReact, rendern, finden, zuruecksetzen } from "../../modules/anforderungen/__tests__/miniHooks.js";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";

vi.hoisted(() => {
  const ls = new Map();
  globalThis.localStorage = { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; } };
  globalThis.window = { addEventListener: () => {}, removeEventListener: () => {}, dispatchEvent: () => true, location: { pathname: "/", search: "", hostname: "localhost", href: "http://localhost/" },
    history: { pushState: () => {}, replaceState: () => {} }, localStorage: globalThis.localStorage };
});
vi.mock("react", async (orig) => miniReact(await orig()));
vi.mock("../../legacy/App.jsx", () => ({ Avatar: () => null, Empty: () => null, I: () => null, SchwarzesBrett: () => null }));   // l'écran seul : ses voisins d'App.jsx n'ont pas d'effet de lecture
const R = await import("react");
const { default: MaFaden } = await import("../../modules/dispoteam/komm/MaFaden.jsx");
const { default: DispoFaden } = await import("../../modules/maTeamB1/DispoFaden.jsx");
const { MsgsView } = await import("../../modules/mitteilungen/MsgsView.jsx");
const { QUITTUNG_EINMAL_SCHALTER } = await import("../../lib/quittungAuto.js");

const TS = "2026-11-30T08:00:00.000Z";
const vomMa = (id, x = {}) => ({ id, maId: "ma-7", name: "Max Muster", from: "ma", topic: "allgemein", text: "Hallo " + id, ts: TS, rd: false, rm: true, ...x });
const vonDispo = (id, x = {}) => ({ id, maId: "ma-7", name: "Max Muster", from: "dispo", topic: "allgemein", text: "Info " + id, ts: TS, rd: true, rm: false, ...x });
const MA = { id: "ma-7", name: "Max Muster" };

// l'hôte : l'état de l'app et la couche G2 (optimiste ; refus → la liste d'avant, false)
let host, schreibt, offen, netzOk;
function setMsgs(v) {
  schreibt += 1;
  const vorher = host.msgs; const n = typeof v === "function" ? v(vorher) : v; host.msgs = n;
  return new Promise((res) => offen.push(() => { if (netzOk) res(true); else { host.msgs = vorher; res(false); } }));
}
const netz = async () => { for (const f of offen.splice(0)) f(); for (let k = 0; k < 10; k++) await Promise.resolve(); };
const EKRANE = {
  MaFaden: () => R.createElement(MaFaden, { ma: MA, msgs: host.msgs, setMsgs, themen: ["allgemein"], von: "Disposition" }),
  DispoFaden: () => R.createElement(DispoFaden, { me: { id: "ma-7" }, name: "Max Muster", msgs: host.msgs, setMsgs, quittiert: true }),
  MsgsView: () => R.createElement(MsgsView, { data: { stammdaten: { mitarbeiter: [MA] } }, msgs: host.msgs, setMsgs, toast: () => {}, topics: ["allgemein"], drole: "master", dispoProfiles: [] }),
};
const START = { MaFaden: () => [vomMa("a1"), vomMa("a2", { rd: true })], DispoFaden: () => [vonDispo("d1"), vonDispo("d2", { rm: true })], MsgsView: () => [vomMa("a1"), vomMa("a2", { rd: true })] };
async function oeffnen(name) {
  const b = await rendern(EKRANE[name](), R, 1);
  if (name === "MsgsView") { finden(b, "className", (c) => String(c).startsWith("msgs-item"))[0].props.onClick(); await rendern(EKRANE[name](), R, 1); }
}
/** n tours hors ligne ; rend le nombre d'écritures */
async function touren(name, n) {
  for (let t = 0; t < n; t++) { await rendern(EKRANE[name](), R, 1); await rendern(EKRANE[name](), R, 1); await netz(); await rendern(EKRANE[name](), R, 1); }
  return schreibt;
}
const karte = (an) => schalterLeserSetzen(() => (an ? { [QUITTUNG_EINMAL_SCHALTER]: "an" } : {}));

beforeEach(() => { zuruecksetzen(); vi.useFakeTimers({ toFake: ["setInterval", "clearInterval", "setTimeout", "clearTimeout"] }); schreibt = 0; offen = []; netzOk = false; });
afterEach(() => { schalterLeserSetzen(null); vi.useRealTimers(); });

describe("G4 · 8 — la quittance automatique ne boucle plus hors ligne (komm:quittung_einmal_1130)", () => {
  for (const name of Object.keys(EKRANE)) {
    it(`${name} · AUS (rouge mesuré) : une écriture refusée par tour — la boucle`, async () => {
      karte(false); host = { msgs: START[name]() };
      await oeffnen(name);
      expect(await touren(name, 6)).toBeGreaterThanOrEqual(6);
    });
    it(`${name} · AN : refusée, la quittance n'est écrite qu'une fois ; le non-lu reste non-lu`, async () => {
      karte(true); host = { msgs: START[name]() };
      await oeffnen(name);
      expect(await touren(name, 6)).toBe(1);
      expect(host.msgs).toEqual(START[name]());
    });
    it(`${name} · AN : un message neuf relance UNE quittance ; en ligne, elle passe et reste`, async () => {
      karte(true); host = { msgs: START[name]() };
      await oeffnen(name); await touren(name, 3);
      const neu = name === "DispoFaden" ? vonDispo("d3", { rm: false }) : vomMa("a3");
      host = { msgs: [...host.msgs, neu] };
      expect(await touren(name, 3)).toBe(2);
      netzOk = true;
      host = { msgs: [...host.msgs, name === "DispoFaden" ? vonDispo("d4") : vomMa("a4")] };
      expect(await touren(name, 3)).toBe(3);
      const feld = name === "DispoFaden" ? "rm" : "rd";
      expect(host.msgs.filter((m) => m.from === (name === "DispoFaden" ? "dispo" : "ma")).every((m) => m[feld] === true)).toBe(true);
    });
  }
  it("MaFaden · AN : rouvrir le fil (nouvelle instance) relance la quittance", async () => {
    karte(true); host = { msgs: START.MaFaden() };
    await oeffnen("MaFaden"); await touren("MaFaden", 3);
    zuruecksetzen();
    await oeffnen("MaFaden"); await touren("MaFaden", 3);
    expect(schreibt).toBe(2);
  });
});
