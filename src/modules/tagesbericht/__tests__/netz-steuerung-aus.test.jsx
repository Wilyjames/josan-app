// ============================================================
//  NETZ · « Steuerung des Netzes » — clé client zwilling:steuerung_1201 (M9, 01.12). Rendu serveur de
//  « Vorschläge des Netzes » :
//   ① clé AUS (absente, "aus", sans carte) : le rendu d'hier À L'OCTET (= le rendu AN privé du seul bloc replié) ;
//      aucun appel au dépôt de la Steuerung ;
//   ② clé AN : le bloc replié « Steuerung des Netzes » (Leitung seule ; le Büro ne le voit jamais), aucune lecture au montage ;
//   ③ aucune liste native, aucun import() dynamique neuf dans les fichiers de la Steuerung.
//   M9 (01.12) netz-simulationsbericht : ① vérifie aussi qu'aucun élément du « Simulationsbericht » n'apparaît sous AUS.
//   M9 (01.12) netz-simulationsbericht (echt) : ① ni la vue « Echtbetrieb (simuliert) », ni ses onglets, sous AUS.
//  DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, vi, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import NetzVorschlaege from "../components/NetzVorschlaege.jsx";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";

const KARTE = { "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:netz": "an" };
const V = [{ id: "11111111-1111-4111-8111-111111111111", tun: "starten", ablauf_id: "arbeitsunfall", nr: null, anlass: "arbeitsunfall:u1",
  quelle: "glocke:arbeitsunfall", draht_id: "S07", stufe: 1, erstellt_am: "2026-12-01T08:15:00Z" }];
const M = [{ id: "arbeitsunfall", name: "Arbeitsunfall", version: 1, schritte: [{ nr: 1, funktion_id: "einsatzleitung", titel: "Unfall", frist_werktage: 0 }] }];
const sRepo = () => ({ verlauf: vi.fn(), versionen: vi.fn(), simulationMelden: vi.fn(), anwenden: vi.fn(), zurueck: vi.fn() });
const html = (karte, p = {}) => {
  schalterLeserSetzen(karte === null ? null : () => karte);
  return renderToStaticMarkup(createElement(NetzVorschlaege, { darfEntscheiden: true, modelle: M, start: V, startStand: { lauf: "x" },
    jetzt: Date.parse("2026-12-02T10:00:00Z"), ...p }));
};
const BLOCK = /<div data-anker="tagesbericht\.netz\.steuerung">.*?<\/div><\/div>/;
afterEach(() => { schalterLeserSetzen(null); });

describe("NETZ · Steuerung — clé client zwilling:steuerung_1201", () => {
  it("① AUS : le rendu d'hier à l'octet, aucun appel", () => {
    const r = sRepo();
    const aus = html(KARTE, { steuerungRepo: r });
    expect(html({ ...KARTE, "zwilling:steuerung_1201": "aus" }, { steuerungRepo: r })).toBe(aus);
    expect(html(KARTE)).toBe(aus);
    expect(aus).not.toMatch(/Steuerung des Netzes|tagesbericht\.netz\.steuerung|Zwilling im Browser/);   // M9 (01.12) netz-steuerung-5 (b) : sous AUS, aucune phrase de plus (hier : sans « Zwilling im Browser »)
    expect(aus).not.toMatch(/Simulationsbericht|steuerung-bericht|Drucken|<table/);   // M9 (01.12) netz-simulationsbericht : sous AUS, rien du rapport (hier : sans)
    expect(aus).not.toMatch(/Echtbetrieb|nichts wird gesendet|angenommen wird|steuerung-ansicht|tablist/);   // M9 (01.12) netz-simulationsbericht (echt) : sous AUS, aucune vue « Echtbetrieb (simuliert) » (hier : sans)
    const an = html({ ...KARTE, "zwilling:steuerung_1201": "an" }, { steuerungRepo: r });
    expect(an).toMatch(BLOCK);
    expect(an.replace(BLOCK, "")).toBe(aus);
    for (const f of Object.values(r)) expect(f).not.toHaveBeenCalled();
  });

  it("② AN : le bloc replié pour la Leitung seule ; le Büro ne le voit pas", () => {
    const r = sRepo();
    const an = html({ ...KARTE, "zwilling:steuerung_1201": "an" }, { steuerungRepo: r });
    expect(an).toMatch(/<button type="button" class="tb-knopf" aria-expanded="false"[^>]*>Steuerung des Netzes<\/button>/);
    const buero = html({ ...KARTE, "zwilling:steuerung_1201": "an" }, { darfEntscheiden: false, steuerungRepo: r });
    expect(buero).not.toMatch(/Steuerung des Netzes/);
    for (const f of Object.values(r)) expect(f).not.toHaveBeenCalled();
  });

  it("③ aucune liste native ; aucun import() dynamique neuf", () => {
    for (const f of ["components/NetzSteuerung.jsx", "netzSteuerung.js", "../../lib/zwilling/reglerSimulation.js"]) {
      const src = fs.readFileSync(path.join(process.cwd(), "src/modules/tagesbericht", f), "utf8").replace(/\/\/[^\n]*/g, "");
      expect(src, f).not.toMatch(/<select|import\(/);
    }
  });
});
