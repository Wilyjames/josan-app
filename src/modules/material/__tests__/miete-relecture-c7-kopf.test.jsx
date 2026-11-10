// ============================================================
//  10.11.2026 · MIETMATERIAL, RELECTURE C7 — L'EN-TÊTE COMPTAIT 0 QUAND
//  L'ONGLET MONTRAIT UNE ALERTE.
//
//  LE SCÉNARIO : une location ouverte, retour prévu dans un mois, sur une
//  Baustelle dont le dernier jour planifié est passé. L'onglet « Mietmaterial »
//  signale « Baustelle beendet » ; l'en-tête du module (pastille du Bereich et
//  bouton « Mietrückgabe fällig ») appelait `mieteKennzahlen` sans le plan et
//  ne comptait rien.
//
//  LA RÈGLE : un seul juge (`mieteEndeVon`) pour les deux. Rendu serveur des
//  DEUX composants sur les mêmes données. Noms fictifs.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import MaterialModulKopf from "../components/MaterialModulKopf.jsx";
import MaterialMiete from "../components/MaterialMiete.jsx";
import { mieteEndeVon, mieteKennzahlen } from "../miete.js";

const leerTag = () => ({});
const woche = (monday, titel, geplantBis) => ({ monday, blocks: [{ titles: [titel],
  days: Array.from({ length: 7 }, (_, d) => (d <= geplantBis ? { uhrzeit: "07:00", kunde: "Muster-Kunde" } : leerTag())) }] });
// Bahnhof Nord : dernier jour planifié le vendredi 30.10.2026. Brücke Süd : encore planifiée le 13.11.
const WEEKS = [woche("2026-10-26", "Bahnhof Nord", 4), woche("2026-11-09", "Brücke Süd", 4)];
const miete = (x = {}) => ({ id: "m1", bezeichnung: "Minibagger", menge: 1, vermieter: { name: "Muster-Verleih" }, baustelle: "Bahnhof Nord",
  beginn: "2026-10-20", rueckgabeGeplant: "2026-12-10", preisArt: "tag", preis: 45, nebenkosten: [], status: "im_einsatz", ...x });

beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-11-10T10:00:00Z")); });
afterEach(() => { vi.useRealTimers(); });

const kopf = (liste, weeks) => renderToStaticMarkup(createElement(MaterialModulKopf, { seg: "woche", setSeg: () => {}, mat: { miete: liste, inventar: [], rueckgaben: [] },
  engpass: [], total: 0, week: null, weeks }));
const reiter = (liste, weeks) => renderToStaticMarkup(createElement(MaterialMiete, { mat: { miete: liste }, weeks, drole: "material", kannSchreiben: true }));

describe("C7 · l'en-tête du module compte les mêmes retours dus que l'onglet", () => {
  it("le juge commun lit le dernier jour planifié de la Baustelle", () => {
    const ende = mieteEndeVon(WEEKS);
    expect(ende("Bahnhof Nord")).toBe("2026-10-30");
    expect(ende("Brücke Süd")).toBe("2026-11-13");
    expect(ende("Unbekannt")).toBe("");
    expect(mieteKennzahlen([miete()], "2026-11-10", ende)).toMatchObject({ faellig: 1, baustelleBeendet: 1, ueberfaellig: 0, bald: 0 });
    expect(mieteKennzahlen([miete()], "2026-11-10").faellig, "sans le plan : rien — c'était l'en-tête").toBe(0);
  });
  it("Baustelle terminée, retour prévu dans un mois : l'onglet alerte ET l'en-tête compte 1", () => {
    const tab = reiter([miete()], WEEKS);
    expect(tab).toContain('data-anker="material-miete-alarm"');
    expect(tab).toContain("Baustelle beendet — Mietmaterial noch nicht zurückgegeben");
    const html = kopf([miete()], WEEKS);
    expect(html).toContain("1 Mietrückgabe fällig");
  });
  it("deux locations sur la Baustelle terminée : « 2 Mietrückgaben fällig »", () => {
    expect(kopf([miete(), miete({ id: "m2", bezeichnung: "Bauzaun" })], WEEKS)).toContain("2 Mietrückgaben fällig");
  });
  it("Baustelle encore planifiée, ou location déjà rendue : ni l'onglet ni l'en-tête n'alertent", () => {
    for (const liste of [[miete({ baustelle: "Brücke Süd" })], [miete({ rueckgabeIst: "2026-11-02", status: "zurueckgegeben" })]]) {
      expect(reiter(liste, WEEKS)).not.toContain('data-anker="material-miete-alarm"');
      expect(kopf(liste, WEEKS)).not.toMatch(/Mietrückgaben? fällig/);
    }
  });
  it("les alertes de date comptent toujours, avec ou sans plan", () => {
    const bald = [miete({ baustelle: "Brücke Süd", rueckgabeGeplant: "2026-11-12" })];
    expect(kopf(bald, WEEKS)).toContain("1 Mietrückgabe fällig");
    expect(kopf(bald, [])).toContain("1 Mietrückgabe fällig");
    expect(kopf(bald, undefined)).toContain("1 Mietrückgabe fällig");
  });
});
