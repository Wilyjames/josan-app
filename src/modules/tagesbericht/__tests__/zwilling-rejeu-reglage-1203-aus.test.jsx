// ============================================================
//  ZWILLING · « Einstellung testen » (lot R, M10 03.12) — RENDU SERVEUR, VRAI React. AUS = l'app d'hier À L'OCTET :
//  empreintes md5 prises sur la base fc3f77f57a (fixtures/zwilling-rejeu-reglage-1203-aus.json) — l'onglet Abläufe avec le
//  Cockpit (Leitung ; et hors Leitung) et « Vorschläge des Netzes » avec la Steuerung — sous la clé absente, « aus », « AN »,
//  et « an » hors Leitung. AN (Leitung) : la seule différence est la carte repliée (aucune lecture au rendu). DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import process from "node:process";
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup as roh } from "react-dom/server"; import { vorJahr } from "./_datumMitJahr1223.js"; const renderToStaticMarkup = (e) => vorJahr(roh(e));
import AblaufVerwaltung from "../components/AblaufVerwaltung.jsx";
import NetzVorschlaege from "../components/NetzVorschlaege.jsx";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { REJEU_REGLAGE_SCHALTER } from "../rejeuReglageDienst.js";
import { M, F, LAUFEND, VORSCHLAEGE, LEITUNG, VERSIONEN, ECHT, JETZT } from "./_netz-cockpit-daten.js";
import { GF } from "./_netz-leitstand-daten.js";

const BASIS = JSON.parse(fs.readFileSync(path.join(process.cwd(), "src/modules/tagesbericht/__tests__/fixtures/zwilling-rejeu-reglage-1203-aus.json"), "utf8"));
const md5 = (s) => crypto.createHash("md5").update(s).digest("hex");
const START = { modelle: M, funktionen: F, laufend: LAUFEND, vorschlaege: VORSCHLAEGE, leitstand: GF, cockpit: { vorschlaege: VORSCHLAEGE, leitung: LEITUNG, echt: ECHT, versionen: VERSIONEN } };
const mit = (karte, f) => { schalterLeserSetzen(() => karte); try { return f(); } finally { schalterLeserSetzen(null); } };
const cockpit = (karte, drole) => mit(karte, () => renderToStaticMarkup(createElement(AblaufVerwaltung, { ich: { name: "Leitung", drole }, repo: {}, gesten: {}, stamm: {}, start: START, jetzt: JETZT })));
const steuerung = (karte) => mit(karte, () => renderToStaticMarkup(createElement(NetzVorschlaege, { darfEntscheiden: true, modelle: M, start: VORSCHLAEGE, startStand: { lauf: "x" }, jetzt: JETZT })));

describe("lot R — AUS à l'octet", () => {
  it("clé absente, « aus », « AN » : Cockpit (Leitung et hors Leitung) et Steuerung = la base", () => {
    for (const w of [undefined, "aus", "AN", "true", ""]) {
      const k = w === undefined ? { ...BASIS.karte } : { ...BASIS.karte, [REJEU_REGLAGE_SCHALTER]: w };
      expect(md5(cockpit(k, "chefin")), String(w)).toBe(BASIS.cockpit_leitung);
      expect(md5(cockpit(k, "verwaltung")), String(w)).toBe(BASIS.cockpit_verwaltung);
      expect(md5(steuerung(k)), String(w)).toBe(BASIS.steuerung);
    }
  });
  it("« an » hors Leitung (Büro, Abteilungen, Lohn) : la base ; la Steuerung : la base même sous « an »", () => {
    const k = { ...BASIS.karte, [REJEU_REGLAGE_SCHALTER]: "an" };
    expect(md5(cockpit(k, "verwaltung"))).toBe(BASIS.cockpit_verwaltung);
    for (const d of ["lohn", "einsatzleiter", "qm"]) expect(cockpit(k, d)).not.toContain('data-cockpit="regel-test"');
    expect(md5(steuerung(k))).toBe(BASIS.steuerung);
    expect(md5(cockpit({ ...k, "tagesbericht:netz": "aus" }, "chefin"))).toBe(md5(cockpit({ ...BASIS.karte, "tagesbericht:netz": "aus" }, "chefin")));
  });
  it("AN (Leitung) : la base + la seule carte repliée (aucun éditeur, aucun résultat au rendu)", () => {
    const h = cockpit({ ...BASIS.karte, [REJEU_REGLAGE_SCHALTER]: "an" }, "chefin");
    expect(md5(h)).not.toBe(BASIS.cockpit_leitung);
    const a = h.indexOf('<div style="'); expect(a).toBeGreaterThan(-1);
    const m = h.match(/<div[^>]*data-cockpit="regel-test"[^>]*>.*?<\/button><\/div>/);
    expect(m).not.toBe(null);
    expect(md5(h.replace(m[0], ""))).toBe(BASIS.cockpit_leitung);
    expect(m[0]).toContain('aria-expanded="false"');
    expect(m[0]).not.toMatch(/data-regel-form|data-regel-ergebnis|<select/);
  });
});
