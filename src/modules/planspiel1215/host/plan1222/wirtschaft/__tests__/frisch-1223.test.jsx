// « Wenn? » relit ses coûts à l'ouverture et après un changement utile, jamais à cause d'un clic (planspiel:wenn_geld_frisch_1223). Tout est inventé.
import { describe, it, expect, vi, beforeEach, afterEach, beforeAll, afterAll } from "vitest";
import { buendeln, chromiumOeffnen } from "../../../../../../__tests__/mod-gemeinsam-1111/_chromium.js";
import { verfolgerNeu, teileVon, RUHE_MS, ABSTAND_MS, FILET_MS } from "../frisch.js";
import { preiseLesen } from "../preise.js";
import { wirtschaftLesen } from "../../../wirtschaftLesen1222.js";
import { geldFrischAn, GELD_FRISCH_SCHALTER } from "../../../wennGeldFrisch1223.js";
import { wennSimAnlegen } from "../../../wennSimulation1221.js";
import { schalterLeserSetzen } from "../../../../../../lib/schalterKarte.js";

beforeEach(() => vi.useFakeTimers()); afterEach(() => vi.useRealTimers());
const welt = ({ lebt = true } = {}) => {
  const z = { lebt, sichtbar: true }, w = { z, preise: vi.fn(async () => "p"), bild: vi.fn(async () => ({ bild: { projekte: [] } })), gezeigt: [], abos: 0 };
  const verfolgen = verfolgerNeu({ preise: w.preise, bild: w.bild, porten: { kanal: (f) => { w.klingel = f; w.abos += 1; }, eigene: (f) => { w.eigene = f; }, zurueck: (f) => { w.zurueck = f; }, lebt: () => z.lebt, sichtbar: () => z.sichtbar } });
  w.auf = (o = {}) => verfolgen({ heute: "2026-12-23", zeige: (q, nochmal) => w.gezeigt.push([q && q.preise, nochmal]), ...o });
  w.zahl = () => [w.preise.mock.calls.length, w.bild.mock.calls.length]; w.neu = () => [w.preise, w.bild].map((f) => f.mock.calls.at(-1)[0].neu);
  return w;
};
const ruhe = (ms = 0) => vi.advanceTimersByTimeAsync(ms);

describe("quand « Wenn? » relit", () => {
  it("l'ouverture relit tout ; un clic (l'écran remonté) ne relit rien", async () => {
    const w = welt(); let zu = w.auf({ neu: true }); await ruhe(); expect(w.neu()).toEqual([true, true]); expect(w.gezeigt).toEqual([["p", false]]);
    zu(); zu = w.auf({ hat: true }); await ruhe(60000); expect(w.zahl()).toEqual([1, 1]); expect(w.abos).toBe(1);
    zu(); zu = w.auf({ hat: true, neu: true }); await ruhe(); expect(w.zahl()).toEqual([2, 2]); expect(w.neu()).toEqual([true, true]); zu();
  });
  it("un changement utile relit SA partie ; une clé étrangère, rien ; une rafale, une seule fois", async () => {
    const w = welt(), zu = w.auf({ neu: true }); await ruhe(ABSTAND_MS);
    w.klingel("state:chat"); w.klingel(null); await ruhe(60000); expect(w.zahl()).toEqual([1, 1]);
    w.klingel("plan:week:2026-12-21"); await ruhe(1000); w.eigene("plan:week:2026-12-28"); await ruhe(1900); expect(w.zahl()).toEqual([1, 1]);
    await ruhe(200); expect(w.zahl()).toEqual([2, 2]); expect(w.neu()).toEqual([false, true]); expect(w.gezeigt.at(-1)).toEqual(["p", true]);
    w.klingel("state:distanzmatrix"); await ruhe(RUHE_MS); expect(w.zahl()).toEqual([2, 2]); await ruhe(ABSTAND_MS); expect(w.zahl()).toEqual([3, 3]); expect(w.neu()).toEqual([true, false]); zu();
  });
  it("un changement entre deux questions, écran démonté, compte à la suivante ; fermé, rien ne se lit", async () => {
    const w = welt(); w.auf({ neu: true })(); await ruhe(); w.klingel("state:projekte"); await ruhe(FILET_MS * 2); expect(w.zahl()).toEqual([1, 1]);
    const zu = w.auf({ hat: true }); await ruhe(); expect(w.zahl()).toEqual([2, 2]); expect(w.neu()).toEqual([true, true]); zu();
  });
  it("onglet caché : au retour ; canal mort : le filet ; canal vivant : jamais sans raison", async () => {
    const w = welt(), zu = w.auf({ neu: true }); await ruhe(ABSTAND_MS); w.z.sichtbar = false; w.klingel("state:ist"); await ruhe(60000); expect(w.zahl()).toEqual([1, 1]);
    w.z.sichtbar = true; w.zurueck(); await ruhe(RUHE_MS); expect(w.zahl()).toEqual([2, 2]); await ruhe(FILET_MS * 3); expect(w.zahl()).toEqual([2, 2]); zu();
    const m = welt({ lebt: false }), z2 = m.auf({ neu: true }); await ruhe(FILET_MS + RUHE_MS); expect(m.zahl()).toEqual([2, 2]); expect(m.neu()).toEqual([true, true]); z2();
  });
  it("une lecture tombée le dit (null), et se refait à la question suivante ; une réponse dépassée ne s'affiche pas", async () => {
    const w = welt(); w.preise.mockRejectedValueOnce(new Error("x")); let zu = w.auf({ neu: true }); await ruhe(); expect(w.gezeigt).toEqual([[null, false]]); zu();
    zu = w.auf({ hat: true }); await ruhe(); expect(w.neu()).toEqual([true, true]); expect(w.gezeigt.at(-1)[0]).toBe("p"); await ruhe(ABSTAND_MS);
    let spaet; w.preise.mockImplementationOnce(() => new Promise((ok) => { spaet = ok; })); w.klingel("state:projekte"); await ruhe(RUHE_MS); w.preise.mockImplementation(async () => "neu"); w.klingel("state:projekte"); await ruhe(ABSTAND_MS);
    spaet("alt"); await ruhe(); expect(w.gezeigt.at(-1)[0]).toBe("neu"); expect(w.gezeigt.map(([q]) => q)).not.toContain("alt"); zu();
  });
});

describe("les clés suivies", () => {
  it("chaque clé que les deux lectures demandent est suivie, dans la bonne partie", async () => {
    const p = [], b = [], kv = (l) => async (k, leer) => { l.push(k); return k === "app:stammdaten" ? { mitarbeiter: [] } : leer; };
    await preiseLesen({ tueren: { kv: kv(p), regeln: async () => null } });
    await wirtschaftLesen({ heute: "2026-12-23", tueren: { kv: kv(b), wochenListe: async () => ["2026-12-21"], wochen: async (t) => t.map(() => ({ tag: "2026-12-21", baustellen: [] })), statistik: async () => null, arbeit: async () => ({}), arbeitMonate: async () => null, entscheidungen: async () => [], regeln: async () => null } });
    expect(p.length).toBeGreaterThan(8); expect(b).toContain("state:finanzen");
    expect(p.filter((k) => !teileVon(k).includes("preise"))).toEqual([]); expect(b.filter((k) => !teileVon(k).includes("bild"))).toEqual([]);
    expect(teileVon("state:lohnsaetze")).toEqual([]);
  });
  it("clé stricte", () => { expect(geldFrischAn(() => true)).toBe(true); expect(geldFrischAn(() => "an")).toBe(false); expect(geldFrischAn(() => { throw new Error("x"); })).toBe(false); });
});

describe("l'ouverture dans la ville", () => {
  afterEach(() => { vi.unstubAllGlobals(); schalterLeserSetzen(null); });
  const knoten = () => ({ addEventListener() {}, remove() {}, isConnected: true, parentNode: null });
  const spiel = (an) => { schalterLeserSetzen(() => (an ? { [GELD_FRISCH_SCHALTER]: "an" } : {})); vi.stubGlobal("document", { createElement: knoten, activeElement: null });
    const app = { _heute: "2026-12-23", _profil: "chefin" }, ort = () => ({ closest: () => null, appendChild(k) { k.parentNode = this; } }); wennSimAnlegen(app, { an: () => true, einsAn: () => true, optAn: () => false, moAn: () => false, hdAn: () => false }); return { W: app.wennSim, ort }; };
  it("ouvrir demande une relecture, repeindre le tiroir non, rouvrir oui ; AUS : rien n'est posé", () => {
    const { W, ort } = spiel(true); W.montieren(ort()); expect(W.merk.geldNeu).toBe(true); W.merk.geldNeu = false; W.montieren(ort()); expect(W.merk.geldNeu).toBe(false);
    W.montieren(null); W.montieren(ort()); expect(W.merk.geldNeu).toBe(true); W.montieren(null);
    const aus = spiel(false); aus.W.montieren(aus.ort()); expect(aus.W.merk).toEqual({ art: null, wahl: null }); aus.W.montieren(null);
  });
});

// Le vrai écran dans Chromium : un prix change pendant que la personne regarde.
const EINGANG = `
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { gesamtPruefen } from "src/modules/v2/szenario/gesamt.js";
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
import * as M from "src/modules/planspiel1215/host/wennEinsModell1222.js";
import { WennEinsOptionen } from "src/modules/planspiel1215/host/WennEinsOptionen1222.jsx";
import { weltStand, H, P, LESER } from "src/modules/planspiel1215/host/__tests__/_wennEinsWelt.js";
// Carla et Dora peuvent remplacer Britta ; seule la distance les départage
const stand = () => { const s = weltStand(); s.sd.mitarbeiter.push({ id: "p14", name: "Dora SA-4", kuerzel: "K-SA4", gesperrteFunktionen: ["100"] }); s.verf.p14 = { ...s.verf[P.SA3] }; s.qualis.push({ maId: "p14", name: "Prüfungsschein SAKRA", ablauf: "2027-06-30" }); return s; };
const tank = (carla, dora) => ({ anfragen: [[P.SA3, "Carla SA-3", carla], ["p14", "Dora SA-4", dora]].map(([maId, name, kmEinfach], i) => ({ id: "t" + i, maId, name, mitarbeiter: name, schichtInfo: { baustelle: "Süd" }, kmEinfach, status: "bezahlt", createdAt: "2026-12-0" + (i + 1) })) });
window.fahrt = (c, d) => window.aendern("state:fuelreq", tank(c, d));
const lager = window.LAGER = { "app:stammdaten": { preis: 2, verbrauch: 10, mitarbeiter: [{ id: P.SA3, name: "Carla SA-3" }, { id: "p14", name: "Dora SA-4" }] }, "state:fuelreq": tank(10, 20),
  "state:unterkunft_entscheidungen": { entscheidungen: [{ id: "u1", baustelle: "Süd", wahl: "unterkunft", angebotName: "Probepension", kostenEuro: 200, naechte: 4, von: "2026-11-01", bis: "2026-11-05", schritt: "beendet" }], kandidaten: [] } }; window.GELESEN = []; let ruf = null;
window.storage = { get: async (k) => { window.GELESEN.push(k); return k in lager ? { key: k, value: JSON.stringify(lager[k]) } : null; }, set: async () => { window.GESCHRIEBEN = true; }, list: async () => ({ keys: [] }), subscribe: (f) => { ruf = f; return () => { ruf = null; }; } };
window.aendern = (k, v) => { lager[k] = v; if (ruf) ruf({ key: k }); };
const E = [M.ereignis("person", P.SA2)], merk = { geldNeu: true }; let wurzel = null;
window.zeigen = (an) => { schalterLeserSetzen(() => ({ "plan.sperre_serveur": "ein", "planspiel:wirtschaft_1222": "an", ...(an ? { "planspiel:wenn_geld_frisch_1223": "an" } : {}) }));
  if (wurzel) wurzel.unmount(); wurzel = createRoot(document.getElementById("wurzel")); const b = window.B || (window.B = M.basisLesen(stand(), { heute: H, profil: "chefin", leser: LESER })), r = M.durchspielen(b, E);
  wurzel.render(h(WennEinsOptionen, { b, r, ereignisse: E, namen: new Map(), rechnen: async (w) => gesamtPruefen(w), merk, schluessel: "s", Zeile: () => null })); };
window.lage = () => { const K = [...document.querySelectorAll("[data-wo-option]")], t = (k, q) => ((k && k.querySelector(q)) || {}).textContent || "", an = K.find((k) => k.getAttribute("aria-pressed") === "true");
  return { an: t(an, "[data-wo-wer-kurz]"), empfohlen: t(K.find((k) => /empfohlen/.test(k.textContent)), "[data-wo-wer-kurz]"), geld: K.map((k) => t(k, "[data-wk-kosten] strong")), liest: window.GELESEN.filter((k) => k === "state:fuelreq").length }; };
`;
describe("l'écran", () => {
  let C, skript;
  beforeAll(async () => { vi.useRealTimers(); C = await chromiumOeffnen(); if (!C.grund) skript = await buendeln(EINGANG); }, 180000);
  afterAll(async () => { if (C && C.browser) await C.browser.close(); });
  it("AN : une distance changée ailleurs est relue, la personne montrée reste, un clic ne relit rien, rien n'est écrit ; AUS : aucune relecture", async (ctx) => {
    vi.useRealTimers(); if (C.grund) return ctx.skip();
    const p = await C.seite(skript), lage = () => p.evaluate(() => window.lage());
    const da = () => p.waitForSelector("[data-wk-blatt]", { timeout: 30000 }), bis = (f, x) => p.waitForFunction(f, x, { timeout: 45000 });
    await p.evaluate(() => window.zeigen(true)); await da(); const vor = await lage(); expect(vor).toMatchObject({ an: "mit Carla SA-3", empfohlen: "mit Carla SA-3" }); expect(vor.geld[0]).toMatch(/€/);
    // un clic : l'écran est remonté, rien n'est relu
    await p.evaluate(() => window.zeigen(true)); await da(); await p.waitForTimeout(3000); expect((await lage()).liest).toBe(vor.liest);
    // ailleurs, la route de Carla devient plus longue : montants et « empfohlen » suivent, Carla reste à l'écran
    await p.evaluate(() => window.fahrt(40, 20)); await bis((a) => window.lage().geld[0] !== a, vor.geld[0]);
    const nach = await lage(); expect(nach).toMatchObject({ an: "mit Carla SA-3", empfohlen: "mit Dora SA-4" }); expect(nach.liest).toBeGreaterThan(vor.liest);
    expect(await p.evaluate(() => window.GESCHRIEBEN)).toBeUndefined(); expect(p.fehler || []).toEqual([]); await p.close();
    // AUS : la règle d'hier, le changement n'arrive pas
    const q = await C.seite(skript); await q.evaluate(() => window.zeigen(false)); await q.waitForSelector("[data-wk-blatt]", { timeout: 30000 }); const a = await q.evaluate(() => window.lage());
    await q.evaluate(() => window.fahrt(40, 20)); await q.waitForTimeout(4000); await q.evaluate(() => window.zeigen(false)); await q.waitForSelector("[data-wk-blatt]"); expect(await q.evaluate(() => window.lage())).toEqual(a); await q.close();
  }, 120000);
});
