// ============================================================
//  ZWILLING · « Neue Verteilung » (lot T16, M10 04.12) — RENDU SERVEUR, VRAI React. AUS = l'app d'hier À L'OCTET :
//  les empreintes md5 du lot R (fixtures/zwilling-rejeu-reglage-1203-aus.json) — l'onglet Abläufe avec le Cockpit (Leitung ;
//  hors Leitung) et la Steuerung — sous la clé zwilling:verteilung_1204 absente, « aus », « AN », « true », « », et « an » hors
//  Leitung. AN (Leitung) : la seule différence est la carte repliée (aucune lecture, aucun calcul au rendu). DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import process from "node:process";
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import AblaufVerwaltung from "../components/AblaufVerwaltung.jsx";
import NetzVorschlaege from "../components/NetzVorschlaege.jsx";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { VERTEILUNG_SCHALTER } from "../zwillingVerteilung.js";
import { M, F, LAUFEND, VORSCHLAEGE, LEITUNG, VERSIONEN, ECHT, JETZT } from "./_netz-cockpit-daten.js";
import { GF } from "./_netz-leitstand-daten.js";

const BASIS = JSON.parse(fs.readFileSync(path.join(process.cwd(), "src/modules/tagesbericht/__tests__/fixtures/zwilling-rejeu-reglage-1203-aus.json"), "utf8"));
const md5 = (s) => crypto.createHash("md5").update(s).digest("hex");
const START = { modelle: M, funktionen: F, laufend: LAUFEND, vorschlaege: VORSCHLAEGE, leitstand: GF, cockpit: { vorschlaege: VORSCHLAEGE, leitung: LEITUNG, echt: ECHT, versionen: VERSIONEN } };
const mit = (karte, f) => { schalterLeserSetzen(() => karte); try { return f(); } finally { schalterLeserSetzen(null); } };
const cockpit = (karte, drole) => mit(karte, () => renderToStaticMarkup(createElement(AblaufVerwaltung, { ich: { name: "Leitung", drole }, repo: {}, gesten: {}, stamm: {}, start: START, jetzt: JETZT })));
const steuerung = (karte) => mit(karte, () => renderToStaticMarkup(createElement(NetzVorschlaege, { darfEntscheiden: true, modelle: M, start: VORSCHLAEGE, startStand: { lauf: "x" }, jetzt: JETZT })));

describe("lot T16 — AUS à l'octet", () => {
  it("clé absente, « aus », « AN », « true », « » : Cockpit (Leitung et hors Leitung) et Steuerung = la base", () => {
    for (const w of [undefined, "aus", "AN", "true", ""]) {
      const k = w === undefined ? { ...BASIS.karte } : { ...BASIS.karte, [VERTEILUNG_SCHALTER]: w };
      expect(md5(cockpit(k, "chefin")), String(w)).toBe(BASIS.cockpit_leitung);
      expect(md5(cockpit(k, "verwaltung")), String(w)).toBe(BASIS.cockpit_verwaltung);
      expect(md5(steuerung(k)), String(w)).toBe(BASIS.steuerung);
    }
  });
  it("« an » hors Leitung : la base ; sans tagesbericht:netz : rien ; la Steuerung : la base", () => {
    const k = { ...BASIS.karte, [VERTEILUNG_SCHALTER]: "an" };
    expect(md5(cockpit(k, "verwaltung"))).toBe(BASIS.cockpit_verwaltung);
    for (const d of ["lohn", "einsatzleiter", "qm", "verwaltung"]) expect(cockpit(k, d)).not.toContain('data-cockpit="verteilung"');
    expect(md5(steuerung(k))).toBe(BASIS.steuerung);
    expect(md5(cockpit({ ...k, "tagesbericht:netz": "aus" }, "chefin"))).toBe(md5(cockpit({ ...BASIS.karte, "tagesbericht:netz": "aus" }, "chefin")));
  });
  it("AN (Leitung) : la base + la seule carte repliée (aucune liste, aucun résultat, aucun bouton d'écriture) ; rendu < 1 s", () => {
    const t = performance.now();
    const h = cockpit({ ...BASIS.karte, [VERTEILUNG_SCHALTER]: "an" }, "chefin");
    expect(performance.now() - t).toBeLessThan(1000);
    expect(md5(h)).not.toBe(BASIS.cockpit_leitung);
    const m = h.match(/<div[^>]*data-cockpit="verteilung"[^>]*>.*?<\/button><\/div>/);
    expect(m).not.toBe(null);
    expect(md5(h.replace(m[0], ""))).toBe(BASIS.cockpit_leitung);
    expect(m[0]).toContain('data-verteilung-geste="anzeigen"');
    expect(m[0]).not.toMatch(/data-verteilung="|data-verteilung-eintrag|uebernehmen|zuruecksetzen/);
  });
});
