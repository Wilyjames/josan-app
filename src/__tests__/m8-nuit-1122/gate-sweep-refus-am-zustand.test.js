// ============================================================
//  M8.p6 · nuit 22.11.2026 · n°607 (l4c-k12 : `refusAmZustand`, réécrit sur la prod 444f0ee967)
//  GATE SWEEP — UN REFUS DE SECOND CLIC DOIT PARLER DE L'ÉTAT RELU.
//
//  `IDIOM.refus` compte n'importe quel `throw` placé après la relecture comme la
//  garde du « DOUBLE CLICK ». Une validation d'ARGUMENT (`if (!clean(text)) throw`,
//  `if (fehler) throw`, `if (!(m > 0)) throw`, un mois fermé) refuse le PREMIER clic
//  autant que le second : elle ne dit rien de l'état déjà posé.
//  Mesuré sur la prod (AUS → AN) : 46 cellules DOUBLE CLICK bougent — 8 vert → rouge,
//  1 vert → ohne, 37 restent vertes mais citent leur vraie garde de rejeu.
//  (Les quatre portes de création visées en octobre ont depuis reçu une vraie garde —
//  `fahrzeugAnfrageStellen` : `if (gleicherRuf) return gleicherRuf` — et restent vertes.)
//  Interrupteur de l'outil `gate-sweep:refus_am_zustand_1122` (AUS par défaut) :
//  `balayen(SRC, { refusAmZustand: true })` ou GATE_SWEEP_REFUS_AM_ZUSTAND_1122=an.
//  AUS = la mesure d'aujourd'hui, empreinte KRITERIEN comprise. Portes réelles, aucune donnée.
// ============================================================
import { describe, it, expect } from "vitest"; import { readFileSync } from "node:fs";
import { SRC, KRITERIEN, balayen } from "../../../scripts/v10/gardes/gate-sweep.mjs";

// Vertes aujourd'hui sur une validation d'argument, sans garde de rejeu : AN les dit rouges.
const FAUX_VERTS = [
  "anschlaegeRepository.aendern",
  "sonstigeAntraegeRepository.antragLoeschen",
  "fahrgemeinschaftRepository.anlegen",
  "kraftstoffRepository.chatSenden",
  "kraftstoffRepository.doppelbelegFreigeben",
  "fuhrparkAbzugRepository.bestaetigen",
  "materialRepository.rueckgabeEinreichen",
];
const AUS = balayen(SRC);
const AN = balayen(SRC, { refusAmZustand: true });
const zelle = (tore, porte) => {
  const t = tore.find((x) => x.porte === porte);
  expect(t, `${porte} doit être au relevé`).toBeTruthy();
  return t.kontrollen["DOUBLE CLICK"];
};

describe("n°607 · gate-sweep:refus_am_zustand_1122 — AN : le refus compté parle de ce qu'on vient de lire", () => {
  for (const porte of FAUX_VERTS) {
    it(`${porte} ne se ferme plus sur une validation d'argument`, () => {
      expect(zelle(AN, porte).stand, "aucune garde ne parle de l'état relu : la cellule doit le dire").toBe("rot");
    });
  }
  // La porte porte sa vraie garde depuis le 29.10 (`if (gleicherRuf) return gleicherRuf`, au milieu d'une ligne : l'outil cite une autre ligne). Elle passe des faux verts aux témoins.
  it("témoin : psaBestellungSpeichern est vert, et sa garde de rejeu est dans son corps, avant l'écriture", () => {
    const c = zelle(AN, "verwaltungRepository.psaBestellungSpeichern");
    expect(c.stand).toBe("gruen");
    const t = readFileSync("src/modules/verwaltung/repository.js", "utf8"), rumpf = t.slice(t.indexOf("  async psaBestellungSpeichern(b) {")), garde = rumpf.indexOf("if (gleicherRuf) return gleicherRuf");
    expect(garde).toBeGreaterThan(0); expect(garde).toBeLessThan(rumpf.indexOf("await sSet("));
  });
  it("témoin : fahrzeugAnfrageStellen reste vert, sur sa garde de rejeu et non sur « Mitarbeiter fehlt »", () => {
    const c = zelle(AN, "fuhrparkRepository.fahrzeugAnfrageStellen");
    expect(c.stand).toBe("gruen");
    expect(c.beleg).toMatch(/gleicherRuf/);
  });
  it("témoin : une suppression garde son vert, sur `if (!alt) return { … schon: true }` et non sur « Grund ist Pflicht »", () => {
    const c = zelle(AN, "verwaltungRepository.schulungLoeschen");
    expect(c.stand).toBe("gruen");
    expect(c.beleg).toMatch(/schon: true/);
    expect(c.beleg).not.toMatch(/Grund ist Pflicht/);
  });
  it("témoin : une garde de rejeu sans jet (`if (schon) return …unveraendert`) ne bouge pas", () => {
    expect(zelle(AN, "statistikRepository.rechnungZeitraumZuruecksetzen")).toEqual(zelle(AUS, "statistikRepository.rechnungZeitraumZuruecksetzen"));
  });
});

describe("n°607 · AUS : la mesure d'aujourd'hui", () => {
  for (const porte of FAUX_VERTS) {
    it(`${porte} garde sa cellule d'aujourd'hui (verte)`, () => {
      expect(zelle(AUS, porte).stand).toBe("gruen");
    });
  }
  it("l'empreinte KRITERIEN ne nomme pas le critère tant que l'interrupteur est AUS", () => {
    expect(JSON.parse(KRITERIEN).gelernt).not.toContain("refusAmZustand");
  });
  it("hors DOUBLE CLICK, AN ne change aucune cellule", () => {
    const sansDc = (tore) => JSON.stringify(tore.map((t) => [t.porte, Object.entries(t.kontrollen || {}).filter(([k]) => k !== "DOUBLE CLICK")]));
    expect(sansDc(AN)).toBe(sansDc(AUS));
  });
});
