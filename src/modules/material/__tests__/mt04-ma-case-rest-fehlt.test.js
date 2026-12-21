// ============================================================
//  TRAIN 41 · MT-04 — LA CASE « Der Rest fehlt » DANS L'APP DU MA.
//  Le plan demande, pour la Teilannahme « fehlt », « le motif MA lu, le
//  reliquat gesperrt, la cloche `restFehlt` ». Les deux premiers viennent
//  du wagon ba-05-suite. LA TROISIÈME N'EXISTAIT NULLE PART : la porte
//  (`uebergabeBestaetigen` → `fehltRestVon`) juge bien `restFehlt`, et
//  AUCUN écran ne le posait — j'ai cherché le mot dans tout le wagon, il
//  n'apparaît que dans repository.js et dans son propre banc. Sans la
//  case, la seule façon de déclencher le reliquat gesperrt était d'écrire
//  « fehlt » dans le motif.
//  La case vit SOUS LA MÊME CLÉ AUS `material_teilannahme_fehlt` : sous
//  AUS elle n'est pas rendue du tout, l'écran d'aujourd'hui ne bouge pas.
//  Données inventées.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../../lib/storage.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { materialRepository as R, teilannahmeFehltAn, TEILANNAHME_FEHLT_SCHALTER } from "../repository.js";
import { artikelStand } from "../logic.js";

const CARTE = readFileSync(new URL("../components/MaterialMaBereich.jsx", import.meta.url), "utf8");
const KEY = "state:material";
const ts = new Date().toISOString();
const neu = () => { MEM[KEY] = {
  inventar: [{ id: "rf-x", name: "Warnweste RF", einheit: "Stück", bestand: 5, kategorie: "sonstiges" }],
  bewegungen: [{ id: "aus-1", artikelId: "rf-x", typ: "ausgabe", menge: 3, baustelle: "BS Probe",
    empfaenger: "MA Probe", empfaengerId: "ma-probe", uebergabeArt: "depot", zustand: "einsatzbereit", ts }],
  rueckgaben: [], verbrauch: [], audit: [] }; };
const stand = () => artikelStand(MEM[KEY].inventar[0], MEM[KEY].bewegungen, { verbrauch: MEM[KEY].verbrauch });

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); neu(); });
afterEach(() => _readFromFuerBank(null));

describe("MT-04 · la case vit sous la clé", () => {
  it("la clé est AUS par défaut, et EIN seulement sur son nom", () => {
    _readFromFuerBank(null);
    expect(TEILANNAHME_FEHLT_SCHALTER).toBe("material_teilannahme_fehlt");
    expect(teilannahmeFehltAn()).toBe(false);
    _readFromFuerBank({ material_teilannahme_fehlt: "an" });
    expect(teilannahmeFehltAn()).toBe(true);
    _readFromFuerBank({ autre_schalter: "an" });
    expect(teilannahmeFehltAn()).toBe(false);
  });

  it("AUS : la case n'est pas rendue — l'écran d'aujourd'hui ne bouge pas", () => {
    const i = CARTE.indexOf('data-anker="material-ma-rest-fehlt"');
    expect(i, "la case existe dans la source").toBeGreaterThan(-1);
    const avant = CARTE.slice(CARTE.lastIndexOf("{", i - 200), i);
    expect(avant, "elle est gardée par la clé, pas seulement grisée").toContain("teilannahmeFehltAn()&&");
  });

  it("la case voyage jusqu'à la porte, et le nom de la clé n'est écrit que dans le magasin", () => {
    expect(CARTE).toContain('annahme:"teilweise",mengeErhalten:d.mengeErhalten,restFehlt:!!d.restFehlt');
    expect(CARTE, "la carte lit l'autorité, elle ne recopie pas le nom de la clé")
      .not.toContain("material_teilannahme_fehlt");
  });

  it("la case suit le verrou de lecture seule, comme les autres gestes de la carte", () => {
    const i = CARTE.indexOf('data-anker="material-ma-rest-fehlt"');
    const bloc = CARTE.slice(i, i + 400);
    expect(bloc).toContain("disabled={nurLesen}");
  });
});

describe("MT-04 · ce que la case change à la porte", () => {
  it("AUS : cochée ou non, le reliquat rentre einsatzbereit — rien ne change", async () => {
    _readFromFuerBank(null);
    await R.uebergabeBestaetigen("aus-1", "MA Probe", { annahme: "teilweise", mengeErhalten: 2,
      notiz: "zwei genommen", restFehlt: true });
    const g = MEM[KEY].bewegungen.find((b) => b.quelle === "teilannahme");
    expect(g.zustand).toBe("einsatzbereit");
    expect(g.fehltLautMa).toBeUndefined();
    expect(stand().imLager).toBe(3);
  });

  it("EIN : cochée, le reliquat rentre gesperrt, SANS le mot « fehlt » dans le motif", async () => {
    _readFromFuerBank({ material_teilannahme_fehlt: "an" });
    await R.uebergabeBestaetigen("aus-1", "MA Probe", { annahme: "teilweise", mengeErhalten: 2,
      notiz: "zwei genommen", restFehlt: true });
    const g = MEM[KEY].bewegungen.find((b) => b.quelle === "teilannahme");
    expect(g.zustand).toBe("defekt");
    expect(g.fehltLautMa).toBe(true);
    expect(g.notiz).toContain("gesperrt");
  });

  it("EIN : NON cochée et sans le mot, le reliquat rentre normalement", async () => {
    _readFromFuerBank({ material_teilannahme_fehlt: "an" });
    await R.uebergabeBestaetigen("aus-1", "MA Probe", { annahme: "teilweise", mengeErhalten: 2,
      notiz: "zwei genommen", restFehlt: false });
    const g = MEM[KEY].bewegungen.find((b) => b.quelle === "teilannahme");
    expect(g.zustand).toBe("einsatzbereit");
    expect(g.fehltLautMa).toBeUndefined();
  });
});
