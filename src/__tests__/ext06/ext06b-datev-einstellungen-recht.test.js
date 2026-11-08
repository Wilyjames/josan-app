// ============================================================
//  EXT-06b · 28.10.2026 — LA PORTE DES RÉGLAGES DATEV N'OUVRE QU'AUX PROFILS
//  QUI RÈGLENT DÉJÀ LA STATISTIK (Koordinator #23, point 2).
//
//  `statistikRepository.datevEinstellungenSetzen` ne crée AUCUN droit : elle
//  passe par les deux gardes de la maison que portent déjà les réglages de la
//  Statistik (`kostenmodellSetzen`) — `rollenWacheGeregelt` (matrice
//  « kosten », surcharge des Stammdaten lue par la porte) et la `torWache`
//  du repository sérialisé. Ce banc le prouve par l'écriture elle-même :
//   ① master / chefin / statistiker écrivent, et le journal le dit ;
//   ② qm, lohn, mitarbeiter sont refusés, et rien n'est écrit ;
//   ③ le droit retiré au statistiker par la Geschäftsführung (S59) agit ici aussi ;
//   ④ OUVRIR le panneau n'écrit rien, et sans droit il ne propose aucun bouton.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { createElement } from "react";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo, sGet, sSet } from "../../lib/storage.js";
import { STAMMDATEN_KEY } from "../../lib/lohnsaetze.js";
import { setVerlaufAkteur, verlaufListe } from "../../lib/verlauf.js";
import { statistikRepository } from "../../modules/statistik/repository.js";
import DatevEinstellungen from "../../modules/statistik/components/DatevEinstellungen.jsx";

const DATEV = { berater: "29098", mandant: "55003", wjBeginn: "01-01", sachkontenlaenge: 4, skr: "SKR03",
  konten: { erloes: { konto: "8400", gegenkonto: "1400" } } };
const gespeichert = async () => ((await sGet("state:statistik", null)) || {}).einstellungen?.datev || null;
const setzen = (drole) => {
  setVerlaufAkteur({ name: "Probe " + drole, rolle: drole, drole });
  return statistikRepository.datevEinstellungenSetzen({ datev: DATEV, akteur: "Probe " + drole, drole });
};

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

describe("① les profils qui règlent la Statistik écrivent", () => {
  for (const drole of ["master", "chefin", "statistiker"]) {
    it(drole, async () => {
      await setzen(drole);
      expect(await gespeichert()).toEqual(expect.objectContaining({ berater: "29098", mandant: "55003", skr: "SKR03" }));
      const j = (await verlaufListe()).filter((e) => e.aktion === "datev_einstellungen_gesetzt");
      expect(j.length).toBeGreaterThan(0);
    });
  }
});

describe("② les autres profils sont refusés, et rien n'est écrit", () => {
  for (const drole of ["qm", "lohn", "mitarbeiter", "verwaltung"]) {
    it(drole, async () => {
      await expect(setzen(drole)).rejects.toThrow();
      expect(await gespeichert()).toBeNull();
    });
  }
});

describe("③ S59 : le droit retiré au statistiker agit sur cette porte", () => {
  it("matrice réglée sans statistiker → refus, aucune écriture", async () => {
    await sSet(STAMMDATEN_KEY, { schreibrechte: { kosten: ["master", "chefin"] } });
    await expect(setzen("statistiker")).rejects.toThrow();
    expect(await gespeichert()).toBeNull();
  });
});

describe("④ ouvrir le panneau n'écrit rien", () => {
  it("rendu avec et sans droit : le magasin reste vide ; sans droit, ni Speichern ni Vorschlag", () => {
    const vorher = JSON.stringify(MEM);
    const mit = renderToStaticMarkup(createElement(DatevEinstellungen, { einstellungen: {}, akteur: "x", drole: "statistiker", darf: true }));
    const ohne = renderToStaticMarkup(createElement(DatevEinstellungen, { einstellungen: {}, akteur: "x", drole: "qm", darf: false }));
    expect(JSON.stringify(MEM)).toBe(vorher);
    expect(mit).toContain("Speichern");
    expect(ohne).not.toContain("Speichern");
    expect(ohne).not.toContain("für leere Kategorien");   // le bouton « Vorschlag … für leere Kategorien »
    expect(mit).toContain("für leere Kategorien");
    expect(ohne).toMatch(/disabled/);
  });
  it("le seul appel d'écriture du panneau est dans le geste « Speichern »", () => {
    const src = readFileSync(new URL("../../modules/statistik/components/DatevEinstellungen.jsx", import.meta.url), "utf8");
    expect(src.match(/datevEinstellungenSetzen\(/g)).toHaveLength(1);
    expect(src).toMatch(/const speichern = async \(\) => \{\s*try \{\s*await statistikRepository\.datevEinstellungenSetzen\(/);
    expect(src).not.toMatch(/useEffect/);
  });
});
