// BA-05 · DÉCISION M1 (12.11.2026) « Teilannahme fehlt » : le Lager ne croit
// jamais rentrée une pièce qui manque. (1) Affichage seul : le motif du MA se
// lit dans Ausgabe · Rückgabe. (2) Règle derrière `material_teilannahme_fehlt`
// (AUS = cahier §8 actuel). Fiche : docs/schalter/material-teilannahme-fehlt.md.
// Données inventées.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { materialRepository as R } from "../repository.js";
import { artikelStand } from "../logic.js";
import { materialAusgabeRueckgabe, FEHLT_LAUT_MA } from "../ausgabeRueckgabe.js";

const KEY = "state:material";
const ts = new Date().toISOString();
const neu = () => { MEM[KEY] = {
  inventar: [{ id: "tf-x", name: "Warnweste TF", einheit: "Stück", bestand: 5, kategorie: "sonstiges" }],
  bewegungen: [{ id: "aus-1", artikelId: "tf-x", typ: "ausgabe", menge: 3, baustelle: "BS Probe",
    empfaenger: "MA Probe", empfaengerId: "ma-probe", uebergabeArt: "depot", zustand: "einsatzbereit", ts }],
  rueckgaben: [], verbrauch: [], audit: [] }; };
const stand = () => artikelStand(MEM[KEY].inventar[0], MEM[KEY].bewegungen, { verbrauch: MEM[KEY].verbrauch });
const rueck = () => MEM[KEY].bewegungen.find((b) => b.quelle === "teilannahme");
beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); neu(); });
afterEach(() => _readFromFuerBank(null));

describe("Teilannahme fehlt — affichage (sans interrupteur)", () => {
  it("le motif du MA se lit sur la sortie ET sur la contre-écriture", async () => {
    await R.uebergabeBestaetigen("aus-1", "MA Probe", { annahme: "teilweise", mengeErhalten: 2, notiz: "fehlt im Container" });
    const ar = materialAusgabeRueckgabe({ inventar: MEM[KEY].inventar, bewegungen: MEM[KEY].bewegungen });
    expect(ar.ausgabe[0].meta).toContain("1 fehlt laut MA: fehlt im Container");
    expect(ar.rueckgabe[0].meta).toContain("1 fehlt laut MA: fehlt im Container");
  });
});

describe("material_teilannahme_fehlt", () => {
  it("AUS (défaut) : le reliquat rentre au Lager, comme le cahier §8 d'aujourd'hui", async () => {
    await R.uebergabeBestaetigen("aus-1", "MA Probe", { annahme: "teilweise", mengeErhalten: 2, notiz: "fehlt im Container" });
    expect(rueck().zustand).toBe("einsatzbereit");
    expect(rueck().fehltLautMa).toBeUndefined();
    expect(stand().imLager).toBe(3);
  });
  it("AN, motif « fehlt » : le reliquat est gesperrt, pas au disponible, et l'écran le dit", async () => {
    _readFromFuerBank({ material_teilannahme_fehlt: "an" });
    await R.uebergabeBestaetigen("aus-1", "MA Probe", { annahme: "teilweise", mengeErhalten: 2, notiz: "fehlt im Container" });
    expect(rueck().fehltLautMa).toBe(true);
    expect(rueck().zustand).toBe("defekt");
    const s = stand();
    expect([s.imLager, s.defekt, s.draussen]).toEqual([2, 1, 2]);
    const ar = materialAusgabeRueckgabe({ inventar: MEM[KEY].inventar, bewegungen: MEM[KEY].bewegungen });
    expect(ar.rueckgabe[0].marke).toEqual(FEHLT_LAUT_MA);
  });
  it("AN, case `restFehlt` sans le mot : gesperrt aussi", async () => {
    _readFromFuerBank({ material_teilannahme_fehlt: "an" });
    await R.uebergabeBestaetigen("aus-1", "MA Probe", { annahme: "teilweise", mengeErhalten: 2, notiz: "nur zwei da", restFehlt: true });
    expect(stand().imLager).toBe(2);
  });
  it("AN, vrai refus partiel (le MA rend la pièce) : retour au Lager gardé", async () => {
    _readFromFuerBank({ material_teilannahme_fehlt: "an" });
    await R.uebergabeBestaetigen("aus-1", "MA Probe", { annahme: "teilweise", mengeErhalten: 2, notiz: "eine zu viel, zurückgegeben" });
    expect(stand().imLager).toBe(3);
  });
  it("AN : le Lager tranche — retrouvé → disponible ; perdu → sort du Bestand", async () => {
    _readFromFuerBank({ material_teilannahme_fehlt: "an" });
    await R.uebergabeBestaetigen("aus-1", "MA Probe", { annahme: "teilweise", mengeErhalten: 2, notiz: "fehlt im Container" });
    await R.defektErledigen({ artikelId: "tf-x", menge: 1, art: "repariert", grund: "wiedergefunden im Container", rolle: "material" });
    expect(stand().imLager).toBe(3);
    neu();
    await R.uebergabeBestaetigen("aus-1", "MA Probe", { annahme: "teilweise", mengeErhalten: 2, notiz: "fehlt im Container" });
    await R.defektErledigen({ artikelId: "tf-x", menge: 1, art: "verschrottet", grund: "verloren", rolle: "material" });
    const s = stand();
    expect([s.bestand, s.imLager, s.defekt]).toEqual([4, 2, 0]);
  });
  it("AN : la correction garde le reliquat gesperrt", async () => {
    _readFromFuerBank({ material_teilannahme_fehlt: "an" });
    await R.uebergabeBestaetigen("aus-1", "MA Probe", { annahme: "teilweise", mengeErhalten: 2, notiz: "fehlt im Container" });
    await R.annahmeKorrigieren("aus-1", { annahme: "teilweise", mengeErhalten: 1, grund: "nur eine angekommen" }, "Lager", { rolle: "material" });
    const s = stand();
    expect([s.draussen, s.defekt, s.imLager]).toEqual([1, 2, 2]);
  });
});
