// ============================================================
//  NETZ · STEUERUNG SCHNELL (M10, 04.12 ; lot P, clé client zwilling:steuerung_tempo_1204) — ① AUS : l'écran d'hier À L'OCTET.
//  Rendu serveur (VRAI React) de « Steuerung des Netzes » : replié, ouvert (verlauf + versions), avec message du Cockpit —
//  sous chaque forme d'AUS (clé absente, « aus », « AN », sans carte) — comparé aux empreintes md5 prises sur la prod
//  35e5c3b641 AVANT toute modification (fixtures/netz-steuerung-tempo-1204-aus.json, commit séparé).
//  Écrire l'empreinte (une fois, sur la base) : TEMPO_FIXTURE_SCHREIBEN=1.
//  DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { createHash } from "node:crypto";
import { describe, it, expect, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import NetzSteuerung from "../components/NetzSteuerung.jsx";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { M, F, VERLAUF, VERSIONEN, AUS_KARTEN, FIXTURE } from "./_netz-steuerung-tempo-daten.js";

const KARTE = { "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:netz": "an", "zwilling:steuerung_1201": "an" };
const md5 = (s) => createHash("md5").update(s).digest("hex");
const repo = { verlauf: async () => VERLAUF, versionen: async () => VERSIONEN, simulationMelden: async () => ({}), anwenden: async () => ({}), zurueck: async () => ({}) };
const FAELLE = {
  zu: {},
  offen: { start: VERLAUF, startVersionen: VERSIONEN, startOffen: true },
  offenHinweis: { start: VERLAUF, startVersionen: VERSIONEN, startOffen: true, hinweis: "Bitte prüfen", oeffnen: 1 },
  offenLeer: { startOffen: true },
};
const ssr = (karte, p) => {
  schalterLeserSetzen(karte === null ? null : () => karte);
  try { return renderToStaticMarkup(createElement(NetzSteuerung, { modelle: M, funktionen: F, repo, schutzListe: false, ...p })); } finally { schalterLeserSetzen(null); }
};
afterEach(() => { schalterLeserSetzen(null); });

describe("NETZ · Steuerung schnell — ① AUS : l'écran d'hier à l'octet (rendu serveur)", () => {
  it("empreintes md5 de la prod 35e5c3b641, sous toutes les formes d'AUS", () => {
    const ist = Object.fromEntries(Object.entries(FAELLE).map(([k, p]) => [k, md5(ssr(KARTE, p))]));
    const datei = path.join(process.cwd(), FIXTURE);
    if (process.env.TEMPO_FIXTURE_SCHREIBEN === "1") {
      const alt = fs.existsSync(datei) ? JSON.parse(fs.readFileSync(datei, "utf8")) : {};
      fs.writeFileSync(datei, `${JSON.stringify({ ...alt, basis: "35e5c3b641", ssr: ist }, null, 2)}\n`);
    }
    const soll = JSON.parse(fs.readFileSync(datei, "utf8")).ssr;
    for (const karte of AUS_KARTEN) {
      for (const [k, p] of Object.entries(FAELLE)) {
        const h = ssr(karte === null ? null : { ...KARTE, ...karte }, p);
        expect(md5(h), `${k} · ${JSON.stringify(karte)}`).toBe(soll[k]);
        expect(h).not.toMatch(/Abbrechen|data-steuerung-fortschritt|role="progressbar"/);
      }
    }
  });
});
