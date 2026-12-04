// ============================================================
//  NETZ · STEUERUNG SCHNELL (M10, 04.12 ; lot P, clé client zwilling:steuerung_tempo_1204) — l'écran, mini-rendu (bancs mod-1111).
//   ① AUS (absente, « aus », « AN », sans carte) : l'ANCIEN jumeau est appelé, jamais le rapide ;
//   ② AN : le jumeau rapide (simulierenZerlegt), jamais l'ancien — et l'écran après « Simulieren », chaque vue du rapport,
//      « Zurücksetzen simulieren » et les annonces au serveur sont À L'OCTET ceux de la prod (empreintes md5 de
//      fixtures/netz-steuerung-tempo-1204-aus.json) : mêmes résultats, même écran ;
//   ③ AN : pendant le calcul, la progression et « Abbrechen » ; « Abbrechen » : rien n'est annoncé, le message le dit, on peut
//      relancer ; hors calcul, rien de neuf n'est rendu.
//  DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { createHash } from "node:crypto";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
vi.mock("react", async (orig) => (await import("../../einsatzsteuerung/__tests__/mod-1111-mini.js")).reactMock(await orig()));
vi.mock("../../gemeinsam/JosanWahl.jsx", async () => {
  const { createElement } = await import("react");
  return { default: (p) => createElement("josan-wahl", p, p.children) };
});
const zaehler = { alt: 0, schnell: 0, budget: null };
vi.mock("../../../lib/zwilling/reglerSimulation.js", async (orig) => {
  const m = await orig();
  return { ...m, simuliereEinstellung: (...a) => { zaehler.alt += 1; return m.simuliereEinstellung(...a); },
    simuliereEchtbetrieb: (...a) => { zaehler.alt += 1; return m.simuliereEchtbetrieb(...a); } };
});
vi.mock("../../../lib/zwilling/reglerSimulationSchnell.js", async (orig) => {
  const m = await orig();
  return { ...m, simulierenZerlegt: (o) => { zaehler.schnell += 1; return m.simulierenZerlegt(zaehler.budget === null ? o : { ...o, budgetMs: zaehler.budget }); } };
});
import { createElement } from "react";
import { zeichnen, zuruecksetzen, abbauen, ruhe } from "../../einsatzsteuerung/__tests__/mod-1111-mini.js";
import NetzSteuerung from "../components/NetzSteuerung.jsx";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { STEUERUNG_TEMPO_SCHALTER, steuerungTempoAn } from "../steuerungTempo.js";
import { M, F, VERLAUF, VERSIONEN, AUS_KARTEN, TEMPO_SCHALTER, FIXTURE } from "./_netz-steuerung-tempo-daten.js";

const KARTE = { "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:netz": "an", "zwilling:steuerung_1201": "an" };
const AN = { ...KARTE, [TEMPO_SCHALTER]: "an" };
const SOLL = JSON.parse(fs.readFileSync(path.join(process.cwd(), FIXTURE), "utf8")).klick;
const md5 = (s) => createHash("md5").update(s).digest("hex");
const baum = (r) => JSON.stringify(r.alle.map((k) => [k.tag, Object.fromEntries(Object.entries(k.props).filter(([n, v]) => n !== "children" && typeof v !== "function")), r.text(k)]));
const repoMit = (calls) => ({
  verlauf: async () => VERLAUF, versionen: async () => VERSIONEN,
  simulationMelden: async (a) => { calls.push(["melden", a]); return { simulation_id: `sim-${calls.length}`, version: 4 }; },
  anwenden: async (a) => { calls.push(["anwenden", a]); return { version: 5 }; },
  zurueck: async (a) => { calls.push(["zurueck", a]); return a.simulation ? { version: 5, zurueck_auf: 3, nicht_exakt: [] } : { fehler: "hebt an", code: "55000", hebt: true }; },
});
const knopf = (r, text) => r.finde((k) => k.tag === "button" && r.text(k) === text)[0] || null;
const geste = (r, g) => r.finde((k) => k.tag === "button" && k.props["data-steuerung-geste"] === g);
const wahl = (r, name) => r.finde((k) => k.tag === "josan-wahl" && k.props.name === name)[0] || null;
/** Attend la fin d'une simulation par tranches (le bouton se rallume). */
async function fertig(el) {
  for (let i = 0; i < 400; i += 1) { await ruhe(); const r = zeichnen(el); if (!r.finde((k) => k.props["data-steuerung-fortschritt"] !== undefined).length) return r; }
  throw new Error("Simulation nicht fertig");
}
async function bereit(calls) {
  const el = createElement(NetzSteuerung, { modelle: M, funktionen: F, repo: repoMit(calls), startOffen: true, schutzListe: false });
  zeichnen(el); await ruhe(); zeichnen(el); await ruhe(); let r = zeichnen(el);
  const offen = baum(r);
  knopf(r, "Abläufe und Schritte").props.onClick(); r = zeichnen(el);
  wahl(r, "stufe-schritt-arbeitsunfall#1").props.onChange({ target: { value: "3" } }); r = zeichnen(el);
  r.finde((k) => k.props["data-steuerung-feld"] === "grund")[0].props.onChange({ target: { value: "Q-A Schritt 1" } }); r = zeichnen(el);
  return { el, r, offen, bereit: baum(r) };
}

beforeEach(() => { zuruecksetzen(); zaehler.alt = 0; zaehler.schnell = 0; zaehler.budget = null; });
afterEach(() => { abbauen(); schalterLeserSetzen(null); });

describe("NETZ · Steuerung schnell — l'écran (clé zwilling:steuerung_tempo_1204)", () => {
  it("la clé : seul « an » allume, et seulement avec « Vorschläge des Netzes »", () => {
    expect(STEUERUNG_TEMPO_SCHALTER).toBe("zwilling:steuerung_tempo_1204");
    for (const k of AUS_KARTEN) { schalterLeserSetzen(k === null ? null : () => ({ ...KARTE, ...k })); expect(steuerungTempoAn()).toBe(false); }
    schalterLeserSetzen(() => ({ [TEMPO_SCHALTER]: "an" })); expect(steuerungTempoAn()).toBe(false);
    schalterLeserSetzen(() => AN); expect(steuerungTempoAn()).toBe(true);
    schalterLeserSetzen(() => { throw new Error("x"); }); expect(steuerungTempoAn()).toBe(false);
  });

  it("① AUS : l'ancien jumeau, jamais le rapide", async () => {
    for (const k of AUS_KARTEN) {
      zuruecksetzen(); zaehler.alt = 0; zaehler.schnell = 0;
      schalterLeserSetzen(k === null ? null : () => ({ ...KARTE, ...k }));
      const calls = [];
      const { el, r } = await bereit(calls);
      await geste(r, "simulieren")[0].props.onClick(); zeichnen(el);
      expect(zaehler, JSON.stringify(k)).toMatchObject({ alt: 2, schnell: 0 });
      expect(calls.filter((c) => c[0] === "melden")).toHaveLength(1);
      abbauen();
    }
  });

  it("② AN : le jumeau rapide seul ; écran et annonces À L'OCTET ceux de la prod (md5)", async () => {
    schalterLeserSetzen(() => AN);
    const calls = []; const spur = {};
    const b = await bereit(calls);
    spur.offen = b.offen; spur.bereit = b.bereit;
    const { el } = b; let r = b.r;
    await geste(r, "simulieren")[0].props.onClick(); r = await fertig(el);
    spur.simuliert = baum(r);
    for (const a of r.finde((k) => k.props["data-steuerung-ansicht"]).map((k) => k.props["data-steuerung-ansicht"])) {
      r.finde((k) => k.props["data-steuerung-ansicht"] === a)[0].props.onClick(); r = zeichnen(el);
      spur[`ansicht:${a}`] = baum(r);
    }
    await geste(r, "zuruecksetzen")[0].props.onClick(); zeichnen(el); await ruhe(); r = zeichnen(el);
    spur.zurueckVerweigert = baum(r);
    await geste(r, "zurueck-simulieren")[0].props.onClick(); r = await fertig(el);
    spur.zurueckSimuliert = baum(r);
    spur.server = JSON.stringify(calls);
    expect(zaehler).toMatchObject({ alt: 0, schnell: 2 });
    expect(Object.fromEntries(Object.entries(spur).map(([k, v]) => [k, md5(v)]))).toEqual(SOLL);
  });

  it("③ AN : progression et « Abbrechen » pendant le calcul ; arrêt : rien n'est annoncé ; relancer aboutit", async () => {
    schalterLeserSetzen(() => AN);
    zaehler.budget = 0;   // une tranche par passage : le calcul s'étend sur plusieurs tours
    const calls = [];
    const { el, r: r0 } = await bereit(calls);
    expect(baum(r0)).not.toMatch(/Abbrechen|data-steuerung-fortschritt/);   // hors calcul : rien de neuf
    const lauf = geste(r0, "simulieren")[0].props.onClick();
    await ruhe(); let r = zeichnen(el);
    const f = r.finde((k) => k.props["data-steuerung-fortschritt"] !== undefined);
    expect(f).toHaveLength(1);
    expect(f[0].props.role).toBe("status");
    expect(r.finde((k) => k.tag === "progress")).toHaveLength(1);
    expect(r.allesText()).toMatch(/Simulation läuft: \d+ %/);
    expect(geste(r, "simulieren")[0].props.disabled).toBe(true);
    geste(r, "abbrechen")[0].props.onClick();
    await lauf; r = await fertig(el);
    expect(calls).toEqual([]);
    expect(r.allesText()).toMatch(/Simulation abgebrochen — nichts gespeichert, nichts an den Server gemeldet\./);
    expect(r.anker("tagesbericht.netz.steuerung.ergebnis")).toHaveLength(0);
    expect(geste(r, "simulieren")[0].props.disabled).toBe(false);
    zaehler.budget = null;
    await geste(r, "simulieren")[0].props.onClick(); r = await fertig(el);
    expect(calls.filter((c) => c[0] === "melden")).toHaveLength(1);
    expect(r.anker("tagesbericht.netz.steuerung.ergebnis")).toHaveLength(1);
  });
});
