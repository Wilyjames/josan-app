// PLANSPIEL 1222 · VILLE-PROPAGATION — « Jetzt » et les autres modes (contrat leben/modus.js) ; les trois temps d'un fait. Ville imitée.
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { dossiersBilden } from "../../../../../v2/propagation/dossier.js";
import { signaleBilden } from "../../../../../v2/propagation/benachrichtigung.js";
import { modusStarten, modusBeenden, _modusLeer } from "../../leben/modus.js";
import { montieren, rechnen, kettenRechnen, _abbauen, FOLGEN_MS, RUHE_MS, EBEN_MS } from "../stadt.js";

// pas de DOM ici : ce que la bulle rend est gardé, le reste de la page est muet
const BILD = vi.hoisted(() => ({ el: null }));
vi.mock("react-dom/client", () => ({ createRoot: () => ({ render: (el) => { BILD.el = el; }, unmount: () => {} }) }));
vi.mock("../../../../../../lib/rechteSpeicher.js", async (o) => ({ ...(await o()), liveRollen: () => ["chefin"] }));
const JETZT = 29_700_000, von = JETZT + 600, S = { "k|0|1": { baustelle: "Nord", von, bis: von + 450 } };
const ev = (typ) => ({ typ, objektRef: `${typ}|x`, engagementIds: ["k|0|1"], frist: von });
const roh = (...typen) => { const { dossiers } = dossiersBilden({ ereignisse: typen.map(ev), zuteilungen: [] }); return { dossiers, signale: signaleBilden(dossiers, { jetzt: JETZT }), schichten: S, woche: new Set(Object.keys(S)), sperre: {}, leute: {}, jetzt: JETZT, faktenGelesen: true, fehlt: [] }; };
const lies = (...t) => rechnen({ lesen: async () => roh(...t) });
const CODE = ["baustelle_anlegen", "machbarkeit_entscheiden", "posten_eroeffnen", "material_planen", "unterkunft_pruefen", "einweisung_vorbereiten"];
let K, app, ruhe;
const text = () => (BILD.el ? renderToStaticMarkup(BILD.el).replace(/<button.*?<\/button>/g, "").replace(/<\/(b|span)>/g, " · ").replace(/<[^>]+>/g, "") : "");
const knoten = () => ({ isConnected: true, style: { setProperty() {} }, setAttribute() {}, removeAttribute() {}, toggleAttribute() {}, appendChild() {}, querySelector: () => null, getBoundingClientRect: () => ({ top: 0, bottom: 800, height: 800 }) });
const warte = async (ms) => { await vi.advanceTimersByTimeAsync(ms); };

beforeEach(async () => {
  vi.useFakeTimers(); _modusLeer(); ruhe = false;
  const pl = knoten(); BILD.el = null;
  vi.stubGlobal("document", { hidden: false, querySelector: (q) => (/\.pl/.test(q) ? pl : null), querySelectorAll: () => [], createElement: knoten });
  K = { waehlen: vi.fn(), bezuege: vi.fn(), fokus: vi.fn(), zeigen: vi.fn(), fxSignal: vi.fn(), neuZeichnen: vi.fn() };
  vi.stubGlobal("window", { innerHeight: 800, PL_SEITE: { stand: () => ({}), frage: vi.fn() }, PL: { karte: K, ORT: { has: () => true }, ruhig: () => ruhe, ruf: vi.fn(), auf: vi.fn(), app: { frage: () => null, blatt: () => null } } });
  app = { _profil: "chefin", _q: null }; montieren(app); await lies(); await warte(50);
});
afterEach(() => { _abbauen(); vi.runOnlyPendingTimers(); vi.useRealTimers(); _modusLeer(); vi.unstubAllGlobals(); });

describe("les trois temps d'une absence (AU-3b.8)", () => {
  it("0 s : un repère, rien d'autre ; 0,3 s : les suites ; 1,2 s : le reste discret, puis l'état reste ; la caméra ne bouge pas", async () => {
    await lies("nicht_verfuegbar"); await warte(1);
    expect(K.waehlen).toHaveBeenLastCalledWith("g2"); expect(K.bezuege).toHaveBeenLastCalledWith(null); expect(K.fxSignal).not.toHaveBeenCalled(); expect(text()).toMatch(/Gerade passiert: Schicht ohne Besetzung.*Nord · 7,5 Std\. gefährdet/);
    await warte(FOLGEN_MS); expect(K.bezuege.mock.lastCall[0][0]).toMatchObject({ von: "g2", nach: "g3", text: "7,5 Std. gefährdet" }); expect(K.fokus).toHaveBeenLastCalledWith(null); const n = K.bezuege.mock.lastCall[0].length; expect(n).toBeGreaterThan(3);
    await warte(RUHE_MS); expect(K.fokus.mock.lastCall[0]).toContain("g2"); await warte(10 * EBEN_MS); expect(text()).toMatch(/Schicht ohne Besetzung/); expect(K.bezuege.mock.lastCall[0]).toHaveLength(n);
    K.waehlen.mockClear(); await lies("nicht_verfuegbar"); await warte(2000); expect(K.waehlen).not.toHaveBeenCalled(); expect(K.fxSignal).not.toHaveBeenCalled(); expect(K.zeigen).not.toHaveBeenCalled();   // le même fait relu : aucun deuxième passage
  });
  it("mouvement réduit : aucun signal, l'état final d'emblée", async () => {
    ruhe = true;
    await lies("nicht_verfuegbar"); await warte(1); expect(K.fokus.mock.lastCall[0]).toContain("g2"); await warte(3000); expect(K.fxSignal).not.toHaveBeenCalled();
  });
});

describe("une chaîne avance pendant qu'un blocage reste montré", () => {
  it("elle s'annonce après les 20 premières secondes, puis le blocage encore ouvert revient ; réglé, il ne revient pas", async () => {
    const kette = (n) => ({ ende: {}, todos: [0, 1, 2].slice(0, n + 1).map((i) => ({ id: `kette:nachweis:x:${CODE[i]}`, status: i < n ? "erledigt" : "zugewiesen" })), beobachtet: {}, defs: {}, ketten: [{ id: "nachweis:x", kette: "neuer_auftrag", kontext: { baustelle: "Süd" }, eroeffnetRolle: "chefin", schritte: CODE.map((code, i) => ({ code, stand: i < n ? "erledigt" : "offen", ergebnis: null })) }] });
    const k = (n) => kettenRechnen({ lesen: async () => kette(n) });
    await k(0); await lies("nicht_verfuegbar"); await warte(2000); await k(1); await warte(1); expect(text()).toMatch(/Gerade passiert/);
    await warte(EBEN_MS); await k(2); await warte(1); expect(text()).toMatch(/Kette geht weiter: Neuer Auftrag/);
    await warte(EBEN_MS + 1); expect(text()).toMatch(/Schicht ohne Besetzung/); expect(K.bezuege.mock.lastCall[0].length).toBeGreaterThan(3); expect(K.fxSignal).not.toHaveBeenCalled();
    await k(1); await warte(1); await k(2); await warte(1); await lies(); await warte(EBEN_MS + 1); expect(text()).toBe("");
  });
});

describe("hors « Jetzt » rien ne bouge", () => {
  it("un fait est compté une fois, sans trait ; au retour il est dit « Inzwischen passiert », montré sans signal", async () => {
    const m = modusStarten("verlauf", { titel: "Montag" }); K.bezuege.mockClear(); K.waehlen.mockClear();
    await lies("nicht_verfuegbar"); await warte(3000); await lies("nicht_verfuegbar"); await warte(3000);
    expect([K.fxSignal, K.bezuege, K.waehlen].map((f) => f.mock.calls.length)).toEqual([0, 0, 0]); expect(text()).toMatch(/Inzwischen: 1 neue Änderung.*„Verlauf“/);
    m.beenden(); await warte(1); expect(text()).toMatch(/Inzwischen passiert: Schicht ohne Besetzung/); expect(K.bezuege.mock.lastCall[0].length).toBeGreaterThan(3); expect(K.fxSignal).not.toHaveBeenCalled();
  });
  it("démarrer un mode pendant la séquence l'arrête et rend la carte ; un fait réglé entre-temps n'est plus annoncé", async () => {
    await lies("nicht_verfuegbar"); await warte(100); modusStarten("simulation", {}); await warte(3000);
    expect(K.fxSignal).not.toHaveBeenCalled(); expect(K.fokus.mock.lastCall[0]).toBe(null); expect(text()).toBe("");
    await lies(); await lies("panne"); expect(text()).toMatch(/Simulation/); await lies(); modusBeenden(); await warte(1); expect(text()).toBe("");
  });
});
