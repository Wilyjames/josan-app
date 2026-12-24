// ============================================================
//  T41 · VW-18 (seul morceau manquant, PLAN-4 n°15) — MaStunden « Urlaubsanspruch <année> ».
//  Sous `urlaub:jahreswechsel_18h` (P1 P37, AUS par défaut). Source fix/k1-urlaub-jahreswechsel @b621430c68.
//  Un compte SANS poche (`genommenJahre`), écrit sur 2026, lu en 2027 : AUS, l'écran du Mitarbeiter dit
//  « Urlaubsanspruch 2026 » (la lecture d'aujourd'hui) ; AN, il montre le compte tel que le passage l'écrira
//  (année 2027, report = reste au 31.12), comme la liste de la Verwaltung.
//  Les deux écrans (App.jsx MaStunden, maDesign2 Stunden) lisent la même aide : urlaubMaAnzeige.js.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { luSchalterSetzen, LU_SCHALTER } from "../../abwesenheit/luSchalter.js";
import { urlaubMaKonto } from "../urlaubMaAnzeige.js";

const K = LU_SCHALTER.JAHRESWECHSEL;
const FEB_2027 = new Date("2027-02-01T09:00:00");
const OHNE_POCHE = () => ({ jahr: 2026, anspruch: 24, genommen: 10, uebertrag: 3 });
const MIT_POCHE = () => ({ jahr: 2026, anspruch: 24, genommen: 10, uebertrag: 3, genommenJahre: { 2027: 2 } });
const STUNDEN = readFileSync(new URL("../../maDesign2/stunden/Stunden.jsx", import.meta.url), "utf8");

describe("VW-18 · le titre MaStunden suit le compte montré", () => {
  afterEach(() => luSchalterSetzen(K, null));

  describe("AUS (la prod d'aujourd'hui)", () => {
    beforeEach(() => luSchalterSetzen(K, null));
    it("compte sans poche, en 2027 : « Urlaubsanspruch 2026 », le compte reste celui écrit", () => {
      const r = urlaubMaKonto(OHNE_POCHE(), FEB_2027, { standard: 24, belegt: [] });
      expect(r.yr).toBe(2026);
      expect(r.konto.jahr).toBe(2026);
      expect(r.konto.genommen).toBe(10);
    });
    it("compte avec poche : l'année courante, comme avant", () => {
      const r = urlaubMaKonto(MIT_POCHE(), FEB_2027, { standard: 24, belegt: [] });
      expect(r.yr).toBe(2027);
    });
  });

  describe("AN (urlaub:jahreswechsel_18h)", () => {
    beforeEach(() => luSchalterSetzen(K, true));
    it("compte sans poche, en 2027 : plus jamais « Urlaubsanspruch 2026 »", () => {
      const r = urlaubMaKonto(OHNE_POCHE(), FEB_2027, { standard: 24, belegt: [] });
      expect(r.yr).toBe(2027);
      expect(r.konto.jahr).toBe(2027);
    });
    it("le report montré est le reste de 2026 au 31.12 (24 − 10 = 14 ; le report 2025 échu ne compte pas, comme P37)", () => {
      const r = urlaubMaKonto(OHNE_POCHE(), FEB_2027, { standard: 24, belegt: [] });
      expect(+r.konto.uebertrag).toBe(14);
    });
    it("rien n'est écrit : le compte passé n'est pas modifié", () => {
      const roh = OHNE_POCHE(); urlaubMaKonto(roh, FEB_2027, { standard: 24, belegt: [] });
      expect(roh).toEqual(OHNE_POCHE());
    });
  });

  it("maDesign2 Stunden lit la même aide (urlaubMaKonto), App.jsx par ses lignes T41/VW-18.txt", () => {
    expect(STUNDEN).toContain('from "../../verwaltung/urlaubMaAnzeige.js"');
    expect(STUNDEN).toMatch(/urlaubMaKonto\(kontoRoh, now, \{ standard: stdKonto, belegt: belegtU, ma \}\)/);   // 24.12 : « ma » donne le droit de l'année MONTRÉE
  });
});
