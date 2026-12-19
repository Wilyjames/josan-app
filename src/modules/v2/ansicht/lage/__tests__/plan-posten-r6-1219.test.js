// ============================================================
//  BANC R2 R-6 (19.12.2026, audit FAUX-VERTS F2) — la Lage compte les postes du PLAN, pas `fehlend` (ce que le moteur
//  ne peut pas pourvoir). Un poste vide du plan que le moteur remplit lui-même (posten[].fest === false, fehlend vide)
//  ne dit plus « Posten offen: 0 · Teams vollständig: 1 von 1 » ni « Bedarfsdeckung 100 % ».
//  AUS (concept:v2_echte_daten_1217) : le calcul d'avant, mot pour mot. Données inventées, aucun nom.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { kette7, kennzahlen } from "../modell.js";
import { planPosten, planZusatz } from "../planPosten1219.js";

const karte = (k) => schalterLeserSetzen(() => k);
afterEach(() => schalterLeserSetzen(null));
const ECHT = { "concept:v2_echte_daten_1217": "an" };

const H = 60;   // une Schicht de 8 Std.
const v = (id, posten, extra = {}) => ({
  id, zustand: "bereit", fehlend: [], quellen: { Wochenplan: "gelesen", Stammdaten: "gelesen" },
  segment: { von: 0, bis: 8 * H }, detail: posten === null ? undefined : { teams: [{ team: "T", posten }] }, ...extra,
});
const fest = { funktion: "A", fest: true }, leer = { funktion: "B", fest: false };
const VOLL = v("v1", [fest, fest]), LUECKE = v("v2", [fest, leer]), OHNE = v("v3", null);
const zus = (verdikte) => kette7(null, verdikte).find((g) => g.nr === 2).zusatz;
const bedarf = (verdikte) => kennzahlen(verdikte).find((k) => k.key === "bedarf").wert;

describe("R-6 · echte AN : le plan", () => {
  it("un poste vide du plan (fehlend vide) : 1 offen, 0 von 1 vollständig, Bedarfsdeckung 0 %", () => {
    karte(ECHT);
    expect(zus([LUECKE])).toBe("Posten offen: 1 · Teams vollständig: 0 von 1");
    expect(bedarf([LUECKE])).not.toMatch(/100/);
    expect(bedarf([LUECKE])).toMatch(/^0\s?%/);
  });
  it("plan complet : 0 offen, 1 von 1, 100 % (le vrai 0 reste)", () => {
    karte(ECHT);
    expect(zus([VOLL])).toBe("Posten offen: 0 · Teams vollständig: 1 von 1");
    expect(bedarf([VOLL])).toMatch(/^100\s?%/);
    expect(bedarf([VOLL, LUECKE])).toMatch(/^50\s?%/);
  });
  it("détail des équipes absent : « nicht gelesen » / « nicht gemessen », jamais un chiffre", () => {
    karte(ECHT);
    expect(planPosten(OHNE)).toBeNull();
    expect(zus([VOLL, OHNE])).toBe("Posten im Plan: nicht gelesen");
    expect(bedarf([VOLL, OHNE])).toBe("nicht gemessen");
    expect(planZusatz([v("x", [{ funktion: "A" }])])).toBe("Posten offen: 1 · Teams vollständig: 0 von 1");   // `fest` absent = non tenu
  });
});

describe("R-6 · AUS : le calcul d'avant", () => {
  it("clé echte AUS : `fehlend` comme avant (le faux vert d'avant, inchangé)", () => {
    karte({});
    expect(zus([LUECKE])).toBe("Posten offen: 0 · Teams vollständig: 1 von 1");
    expect(bedarf([LUECKE])).toMatch(/^100\s?%/);
    expect(zus([OHNE])).toBe("Posten offen: 0 · Teams vollständig: 1 von 1");
  });
});
