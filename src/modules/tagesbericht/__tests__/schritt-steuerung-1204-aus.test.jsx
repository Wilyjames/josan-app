// ============================================================
//  NETZ · STEUERUNG EINES SCHRITTS (M10-A9, 04.12 ; lot t8, clé zwilling:schritt_steuerung_1204) — AUS : l'écran d'hier À L'OCTET.
//  Rendu serveur (VRAI React) de « Steuerung des Netzes » : replié, ouvert (verlauf + versions), ouvert avec les blocs
//  « Einstufung » / « Automatisch ohne Schutz », ouvert avec le message du Cockpit — sous chaque forme d'AUS (clé absente,
//  « aus », « AN », « true », « », sans carte) — comparé aux empreintes md5 prises sur la base ecb654f141 AVANT toute
//  modification (fixtures/schritt-steuerung-1204-aus.json, commit séparé).
//  Écrire l'empreinte (une fois, sur la base) : SCHRITT_FIXTURE_SCHREIBEN=1.
//  AN : la carte neuve « Schritt steuern » apparaît, repliée, APRÈS les blocs d'hier ; tout ce qui la précède et la suit est
//  l'écran d'hier. DONNÉES INVENTÉES.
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
import { M, F, VERLAUF, VERSIONEN } from "./_netz-steuerung-tempo-daten.js";

const SCHALTER = "zwilling:schritt_steuerung_1204";
const FIXTURE = "src/modules/tagesbericht/__tests__/fixtures/schritt-steuerung-1204-aus.json";
const KARTE = { "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:netz": "an", "zwilling:steuerung_1201": "an" };
const AUS_KARTEN = [{}, { [SCHALTER]: "aus" }, { [SCHALTER]: "AN" }, { [SCHALTER]: "true" }, { [SCHALTER]: "" }, null];
const md5 = (s) => createHash("md5").update(s).digest("hex");
const nie = async () => ({});
const repo = { verlauf: async () => VERLAUF, versionen: async () => VERSIONEN, simulationMelden: nie, anwenden: nie, zurueck: nie };
const einstufungRepo = { einstufung: nie, einstufen: nie };
const schutzRepo = { liste: nie };
const FAELLE = {
  zu: { schutzListe: false },
  offen: { schutzListe: false, start: VERLAUF, startVersionen: VERSIONEN, startOffen: true },
  offenSchutz: { schutzListe: true, einstufungRepo, schutzRepo, start: VERLAUF, startVersionen: VERSIONEN, startOffen: true },
  offenHinweis: { schutzListe: false, start: VERLAUF, startVersionen: VERSIONEN, startOffen: true, hinweis: "Bitte prüfen", oeffnen: 1 },
  offenLeer: { schutzListe: false, startOffen: true },
};
const ssr = (karte, p) => {
  schalterLeserSetzen(karte === null ? null : () => karte);
  try { return renderToStaticMarkup(createElement(NetzSteuerung, { modelle: M, funktionen: F, repo, ...p })); } finally { schalterLeserSetzen(null); }
};
afterEach(() => { schalterLeserSetzen(null); });

describe("NETZ · Steuerung eines Schritts — AUS : l'écran d'hier à l'octet (rendu serveur)", () => {
  it("empreintes md5 de la base ecb654f141, sous toutes les formes d'AUS", () => {
    const ist = Object.fromEntries(Object.entries(FAELLE).map(([k, p]) => [k, md5(ssr(KARTE, p))]));
    const datei = path.join(process.cwd(), FIXTURE);
    if (process.env.SCHRITT_FIXTURE_SCHREIBEN === "1") {
      fs.writeFileSync(datei, `${JSON.stringify({ basis: "ecb654f141", ssr: ist,
        laengen: Object.fromEntries(Object.entries(FAELLE).map(([k, p]) => [k, ssr(KARTE, p).length])) }, null, 2)}\n`);
    }
    const soll = JSON.parse(fs.readFileSync(datei, "utf8")).ssr;
    for (const karte of AUS_KARTEN) {
      for (const [k, p] of Object.entries(FAELLE)) {
        const h = ssr(karte === null ? null : { ...KARTE, ...karte }, p);
        expect(md5(h), `${k} · ${JSON.stringify(karte)}`).toBe(soll[k]);
        expect(h).not.toMatch(/data-schritt-steuerung|Schritt steuern/);
      }
    }
  });
  it("tagesbericht:netz éteint : rien, même sous « an »", () => {
    const soll = JSON.parse(fs.readFileSync(path.join(process.cwd(), FIXTURE), "utf8")).ssr;
    const ohneNetz = { "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "zwilling:steuerung_1201": "an", [SCHALTER]: "an" };
    for (const [k, p] of Object.entries(FAELLE)) expect(md5(ssr(ohneNetz, p)), k).toBe(soll[k]);
  });
  it("AN (contre-épreuve) : la carte repliée apparaît APRÈS les blocs d'hier ; sans elle, l'écran d'hier à l'octet", () => {
    const soll = JSON.parse(fs.readFileSync(path.join(process.cwd(), FIXTURE), "utf8")).ssr;
    // la carte (avec ses styles de composant, porte visuelle 04.12) : <section class="sst-schritt" …><style>…</style>…</section>
    // M10-A16c (04.12, décision M10 107) : préfixe des classes de la carte « tb-schritt* » → « sst-schritt* » (CSS local, hors feuille du module ; garde styles.test ①) — seule l'ancre de la carte change (hier : class="tb-schritt")
    const KARTE_RE = /<section class="sst-schritt" data-anker="tagesbericht\.netz\.steuerung\.schritt" data-schritt-steuerung=""><style>[^]*?Schritt steuern<\/button><\/div><\/section>/;
    for (const [k, p] of Object.entries(FAELLE)) {
      const h = ssr({ ...KARTE, [SCHALTER]: "an" }, p);
      if (k === "zu" || k === "offenLeer") { expect(md5(h), k).toBe(soll[k]); continue; }
      expect(h, k).toMatch(KARTE_RE);
      expect(h.indexOf("Schritt steuern"), k).toBeLessThan(h.indexOf("Grund der Änderung"));
      if (k === "offenSchutz") expect(h.indexOf("data-schritt-steuerung"), k).toBeGreaterThan(h.lastIndexOf("Einstufung"));
      expect(md5(h.replace(KARTE_RE, "")), k).toBe(soll[k]);
    }
  });
});
