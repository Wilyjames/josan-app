// ============================================================
//  ZWILLING · REJEU GLOBAL (M10, 04.12 ; lot G1, clé client zwilling:rejeu_global_1204) — ① AUS : l'app d'hier À L'OCTET.
//  Rendu serveur (VRAI React) : l'onglet Abläufe avec le Cockpit (Leitung, Büro), « Vorschläge des Netzes » avec la Steuerung, et la
//  carte « Einstellung testen » OUVERTE (verlauf + versions lus) pour chaque brouillon (vide, Frist, Träger, Stufe, chaîne d'une étape,
//  paliers) — sous chaque forme d'AUS (clé absente, « aus », « AN », « true », « », « 1 ») — comparé aux empreintes md5 prises sur la
//  prod 3ae450df14 AVANT toute modification (fixtures/zwilling-rejeu-global-1204-aus.json, commit séparé). Le DOM Chromium après
//  « Simulieren » : zwilling-rejeu-global-1204-browser.test.js (même fixture).
//  Écrire l'empreinte (une fois, sur la base) : GLOBAL_FIXTURE_SCHREIBEN=1. DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { createHash } from "node:crypto";
import { describe, it, expect, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup as roh } from "react-dom/server"; import { vorJahr } from "./_datumMitJahr1223.js"; const renderToStaticMarkup = (e) => vorJahr(roh(e));
import AblaufVerwaltung from "../components/AblaufVerwaltung.jsx";
import NetzVorschlaege from "../components/NetzVorschlaege.jsx";
import NetzRegelTest from "../components/NetzRegelTest.jsx";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { entwurfNeu, entwurfOeffnen, entwurfAbonnieren, _bancEntwurfZuruecksetzen } from "../zwillingEntwurf.js";
import { M, F, LAUFEND, VORSCHLAEGE, LEITUNG, VERSIONEN, ECHT, JETZT } from "./_netz-cockpit-daten.js";
import { GF } from "./_netz-leitstand-daten.js";
import { GLOBAL_SCHALTER_NAME, FIXTURE, KARTE_R, AUS_WERTE, VERLAUF, REGLAGE, ENTWUERFE } from "./_rejeu-global-daten.js";

const md5 = (s) => createHash("md5").update(s).digest("hex");
const START = { modelle: M, funktionen: F, laufend: LAUFEND, vorschlaege: VORSCHLAEGE, leitstand: GF, cockpit: { vorschlaege: VORSCHLAEGE, leitung: LEITUNG, echt: ECHT, versionen: VERSIONEN } };
const mit = (karte, f) => { schalterLeserSetzen(() => karte); try { return f(); } finally { schalterLeserSetzen(null); } };
const cockpit = (karte, drole) => mit(karte, () => renderToStaticMarkup(createElement(AblaufVerwaltung, { ich: { name: "Leitung", drole }, repo: {}, gesten: {}, stamm: {}, start: START, jetzt: JETZT })));
const steuerung = (karte) => mit(karte, () => renderToStaticMarkup(createElement(NetzVorschlaege, { darfEntscheiden: true, modelle: M, start: VORSCHLAEGE, startStand: { lauf: "x" }, jetzt: JETZT })));
const karteOffen = (karte, e) => mit(karte, () => {
  _bancEntwurfZuruecksetzen();
  const weg = entwurfAbonnieren(() => {});
  try {
    if (e) entwurfOeffnen(entwurfNeu(e));
    return renderToStaticMarkup(createElement(NetzRegelTest, { modelle: M, funktionen: F, start: { verlauf: VERLAUF, versionen: REGLAGE } }));
  } finally { weg(); _bancEntwurfZuruecksetzen(); }
});
const alle = (karte) => ({
  cockpit_leitung: md5(cockpit(karte, "chefin")), cockpit_verwaltung: md5(cockpit(karte, "verwaltung")), steuerung: md5(steuerung(karte)),
  ...Object.fromEntries(Object.entries(ENTWUERFE).map(([k, e]) => [`karte_${k}`, md5(karteOffen(karte, e))])),
});
afterEach(() => { schalterLeserSetzen(null); _bancEntwurfZuruecksetzen(); });

describe("ZWILLING · rejeu global — ① AUS : l'app d'hier à l'octet (rendu serveur)", () => {
  it("empreintes md5 de la prod 3ae450df14, sous toutes les formes d'AUS", () => {
    const datei = path.join(process.cwd(), FIXTURE);
    if (process.env.GLOBAL_FIXTURE_SCHREIBEN === "1") {
      const alt = fs.existsSync(datei) ? JSON.parse(fs.readFileSync(datei, "utf8")) : {};
      fs.writeFileSync(datei, `${JSON.stringify({ ...alt, basis: "3ae450df14", karte: KARTE_R, ssr: alle(KARTE_R) }, null, 2)}\n`);
    }
    const soll = JSON.parse(fs.readFileSync(datei, "utf8")).ssr;
    expect(Object.keys(soll).length).toBe(3 + Object.keys(ENTWUERFE).length);
    for (const w of AUS_WERTE) {
      const k = w === undefined ? { ...KARTE_R } : { ...KARTE_R, [GLOBAL_SCHALTER_NAME]: w };
      expect(alle(k), String(w)).toEqual(soll);
    }
  });
  it("lot R éteint : la clé G1 « an » ne monte rien (Cockpit = celui sans le lot R, aucune carte)", () => {
    const ohneR = { ...KARTE_R, "zwilling:rejeu_reglage_1203": "aus" };
    const h = cockpit({ ...ohneR, [GLOBAL_SCHALTER_NAME]: "an" }, "chefin");
    expect(md5(h)).toBe(md5(cockpit(ohneR, "chefin")));
    expect(h).not.toContain('data-cockpit="regel-test"');
    for (const d of ["verwaltung", "lohn", "einsatzleiter"]) expect(cockpit({ ...KARTE_R, [GLOBAL_SCHALTER_NAME]: "an" }, d)).not.toContain('data-cockpit="regel-test"');
  });
});
