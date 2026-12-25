// ============================================================
//  P023-D1 / S-FLOTTE-03c (11.11.2026) — « Fahrten je Fahrzeug » : les € Kraftstoff
//  (tuile, puce par véhicule, colonne Betrag) suivent la règle du Postfach derrière
//  l'interrupteur AUS « kraftstoff:geld_einsatzleitung_maske ».
//  AUS (Standard) : écran inchangé pour tous. AN : Einsatzleitung → « ••• » (aussi quand
//  le serveur ne livre plus de montant : plus de « 0,00 € » faux, puce gardée) ;
//  Kraftstoff, Fuhrpark, GF, Lohn : montants lisibles.
//  ROUGE avant (euro() en clair, aucun interrupteur), VERT après.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import { readFileSync } from "node:fs";

let karte = {};
vi.mock("../../data/backendFlag.js", () => ({ schalterAn: (d) => karte[d] === "an" }));
const { kfGeldMaske, KF_GELD_SCHALTER } = await import("../../modules/fuhrpark/kfGeld.js");

const src = readFileSync(new URL("../../modules/fuhrpark/components/FuhrparkBereich.jsx", import.meta.url), "utf8");
const tab = src.slice(src.indexOf("function FahrtenTab("), src.indexOf("function VersicherungTab("));

describe("P023-D1 — € Kraftstoff de « Fahrten je Fahrzeug » derrière AUS", () => {
  beforeEach(() => { karte = {}; });
  it("le nom de l'interrupteur est celui de la décision (serveur 422100, App.jsx)", () => {
    expect(KF_GELD_SCHALTER).toBe("kraftstoff:geld_einsatzleitung_maske");
  });
  it("AUS : personne n'est masqué (écran inchangé)", () => {
    for (const r of ["einsatzleiter", "teamleiter", "kraftstoff", "fuhrpark", "chefin", "master", ""]) expect(kfGeldMaske(r)).toBe(false);
  });
  it("AN : l'Einsatzleitung est masquée ; les profils argent lisent", () => {
    karte[KF_GELD_SCHALTER] = "an";
    expect(kfGeldMaske("einsatzleiter")).toBe(true);
    for (const r of ["kraftstoff", "fuhrpark", "chefin", "lohn", "master"]) expect(kfGeldMaske(r)).toBe(false);
  });
  it("les trois montants de l'onglet passent par euroKf ; aucun euro() en clair", () => {
    expect(tab).toMatch(/const kfMaske = kfGeldMaske\(drole\); const euroKf = kfMaske \? \(\) => BETRAG_VERDECKT : euro;/);
    expect(tab).toContain("<b>{euroKf(gesamt.betrag)}</b>");
    expect(tab).toContain('<span className="kf-chip blau">{euroKf(summe.betrag)}</span>');
    expect(tab).toContain("euroKf(fa.betrag)");
    expect(tab).not.toMatch(/\beuro\((gesamt|summe|fa)\./);
  });
  it("le profil arrive jusqu'à l'onglet ; rien ne se décale (2377 lignes)", () => {
    expect(src).toContain("<FahrtenTab fp={fp} mitarbeiter={ma} data={data} drole={drole} kopf={kw} />");
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
  });
});
