// ============================================================
//  NETZ · STEUERUNG SCHNELL (M10, 04.12 ; lot P, clé client zwilling:steuerung_tempo_1204) — ① AUS : les GESTES d'hier à l'octet.
//  Mini-rendu (bancs mod-1111) : ouvrir, choisir un niveau, motif, « Simulieren » (synchrone, l'ancien jumeau), chaque vue du
//  rapport ; puis « Zurücksetzen » refusé (55000 hebt) → « Zurücksetzen simulieren ». À chaque étape l'arbre entier (balises,
//  attributs, textes) et l'annonce au serveur sont réduits en md5 et comparés aux empreintes de la prod 35e5c3b641 prises AVANT
//  toute modification (fixtures/netz-steuerung-tempo-1204-aus.json). Sous chaque forme d'AUS (absente, « aus », « AN », sans carte).
//  Écrire l'empreinte (une fois, sur la base) : TEMPO_FIXTURE_SCHREIBEN=1.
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
import { createElement } from "react";
import { zeichnen, zuruecksetzen, abbauen, ruhe } from "../../einsatzsteuerung/__tests__/mod-1111-mini.js";
import NetzSteuerung from "../components/NetzSteuerung.jsx";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { M, F, VERLAUF, VERSIONEN, AUS_KARTEN, FIXTURE } from "./_netz-steuerung-tempo-daten.js";

const KARTE = { "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:netz": "an", "zwilling:steuerung_1201": "an" };
const md5 = (s) => createHash("md5").update(s).digest("hex");
/** L'arbre rendu, réduit : balises, attributs (sans fonctions ni enfants), textes — dans l'ordre. */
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

async function ablauf() {
  const calls = []; const spur = {};
  const el = createElement(NetzSteuerung, { modelle: M, funktionen: F, repo: repoMit(calls), startOffen: true, schutzListe: false });
  zeichnen(el); await ruhe(); zeichnen(el); await ruhe(); let r = zeichnen(el);
  spur.offen = baum(r);
  knopf(r, "Abläufe und Schritte").props.onClick(); r = zeichnen(el);
  wahl(r, "stufe-schritt-arbeitsunfall#1").props.onChange({ target: { value: "3" } }); r = zeichnen(el);
  r.finde((k) => k.props["data-steuerung-feld"] === "grund")[0].props.onChange({ target: { value: "Q-A Schritt 1" } }); r = zeichnen(el);
  spur.bereit = baum(r);
  await geste(r, "simulieren")[0].props.onClick(); zeichnen(el); await ruhe(); r = zeichnen(el);
  spur.simuliert = baum(r);
  for (const a of r.finde((k) => k.props["data-steuerung-ansicht"]).map((k) => k.props["data-steuerung-ansicht"])) {
    r.finde((k) => k.props["data-steuerung-ansicht"] === a)[0].props.onClick(); r = zeichnen(el);
    spur[`ansicht:${a}`] = baum(r);
  }
  await geste(r, "zuruecksetzen")[0].props.onClick(); zeichnen(el); await ruhe(); r = zeichnen(el);
  spur.zurueckVerweigert = baum(r);
  await geste(r, "zurueck-simulieren")[0].props.onClick(); zeichnen(el); await ruhe(); r = zeichnen(el);
  spur.zurueckSimuliert = baum(r);
  spur.server = JSON.stringify(calls);
  abbauen();
  return Object.fromEntries(Object.entries(spur).map(([k, v]) => [k, md5(v)]));
}

beforeEach(() => { zuruecksetzen(); });
afterEach(() => { abbauen(); schalterLeserSetzen(null); });

describe("NETZ · Steuerung schnell — ① AUS : les gestes d'hier à l'octet (mini-rendu)", () => {
  it("empreintes md5 de la prod 35e5c3b641, sous toutes les formes d'AUS", async () => {
    const datei = path.join(process.cwd(), FIXTURE);
    if (process.env.TEMPO_FIXTURE_SCHREIBEN === "1") {
      schalterLeserSetzen(() => KARTE);
      const ist = await ablauf();
      const alt = fs.existsSync(datei) ? JSON.parse(fs.readFileSync(datei, "utf8")) : {};
      fs.writeFileSync(datei, `${JSON.stringify({ ...alt, basis: "35e5c3b641", klick: ist }, null, 2)}\n`);
    }
    const soll = JSON.parse(fs.readFileSync(datei, "utf8")).klick;
    expect(Object.keys(soll).length).toBeGreaterThanOrEqual(8);
    for (const karte of AUS_KARTEN) {
      zuruecksetzen();
      schalterLeserSetzen(karte === null ? null : () => ({ ...KARTE, ...karte }));
      expect(await ablauf(), JSON.stringify(karte)).toEqual(soll);
    }
  });
});
