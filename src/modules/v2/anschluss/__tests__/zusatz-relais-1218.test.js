// V2-RACCORD LOT 4b · partie 3 — relais partiel : Fuhrpark, Material, Unterkünfte, Katalog lus par la porte injectée de l'hôte.
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { V2_ECHTE_DATEN } from "../schalter.js";
import { appStand, appStandMelden, appStandTeilMelden, _appStandLeeren } from "../appStand.js";
import { zusatzLesen, v2ZusatzMelden, _zusatzLeeren, ZUSATZ_SCHLUESSEL } from "../zusatz.js";
import { echtLesen } from "../echt.js";
import { echtStand } from "./_echtWelt.js";

const AN = () => true;
afterEach(() => { schalterLeserSetzen(null); _appStandLeeren(); _zusatzLeeren(); });
const SPEICHER = {
  "state:fuhrpark": { fahrzeuge: [{ id: "f1", kennzeichen: "XX-V2 1", tuevBis: "2027-05-01" }], zuordnungen: [] },
  "state:material": { inventar: [{ id: "m1", name: "Absperrung", bestand: 10 }], bewegungen: [] },
  "state:unterkunft": { unterkuenfte: [{ id: "u1", name: "Haus A", betten: 4 }] },
};
const leser = (log = []) => async (k, d) => { log.push(k); return k in SPEICHER ? SPEICHER[k] : d; };
const KATALOG = () => [{ id: "regel-1", profile: ["chefin"] }];

describe("relais partiel", () => {
  it("clé AUS : rien lu, rien déposé", async () => {
    const log = [];
    expect(v2ZusatzMelden(leser(log), { katalog: KATALOG })).toBe(false);
    expect(log).toEqual([]);
    expect(appStandTeilMelden({ fuhrpark: SPEICHER["state:fuhrpark"] })).toBe(false);
  });
  it("lecture : trois clés de stockage + le catalogue de la file, rien d'autre", async () => {
    const log = [];
    const t = await zusatzLesen({ lesen: leser(log), katalog: KATALOG });
    expect(log.sort()).toEqual(Object.values(ZUSATZ_SCHLUESSEL).sort());
    expect(t.fuhrpark.fahrzeuge).toHaveLength(1);
    expect(t.material.inventar).toHaveLength(1);
    expect(t.unterkuenfte).toHaveLength(1);
    expect(t.katalog).toEqual([{ id: "regel-1", profile: ["chefin"] }]);
  });
  it("clé AN : déposé, fusionné au plan ; les sources passent « gelesen » ; Vertretungsplan reste « nicht gelesen »", async () => {
    schalterLeserSetzen(() => ({ [V2_ECHTE_DATEN]: "an" }));
    appStandMelden(echtStand(), { an: AN });
    const avant = echtLesen(appStand(), {}).a.quellen;
    expect(avant).toMatchObject({ Fahrzeuge: "nicht gelesen", Material: "nicht gelesen", "Unterkünfte": "nicht gelesen", "Zwilling-Katalog": "nicht gelesen" });
    await v2ZusatzMelden(leser(), { katalog: KATALOG });
    const q = echtLesen(appStand(), {}).a.quellen;
    expect(q).toMatchObject({ Fahrzeuge: "gelesen", "Fahrzeug-Zuordnungen": "gelesen", Material: "gelesen", "Material-Bewegungen": "gelesen",
      "Unterkünfte": "gelesen", "Zwilling-Katalog": "gelesen", Vertretungsplan: "nicht gelesen" });
    expect(appStand()).toBe(appStand());   // valeur stable (useSyncExternalStore)
  });
  it("au plus une lecture par 5 minutes", async () => {
    const log = [];
    let t = 0;
    await v2ZusatzMelden(leser(log), { an: AN, jetzt: () => t });
    t = 60 * 1000; expect(v2ZusatzMelden(leser(log), { an: AN, jetzt: () => t })).toBe(false);
    t = 6 * 60 * 1000; await v2ZusatzMelden(leser(log), { an: AN, jetzt: () => t });
    expect(log).toHaveLength(8);   // 4 clés × 2 lectures (LOT 4c : + state:verwaltung)
  });
  it("erreur de lecture : la source reste « nicht gelesen », rien d'inventé ; sans plan déposé : rien", async () => {
    const t = await zusatzLesen({ lesen: async () => { throw new Error("403"); }, katalog: () => { throw new Error("x"); } });
    expect(t).toEqual({ fuhrpark: null, material: null, unterkuenfte: null, katalog: null, dokumentTypen: null, maDokumente: null, schulungen: null });
    appStandTeilMelden({ unterkuenfte: [] }, { an: AN });
    expect(appStand()).toBe(null);
  });
  it("aucune ligne dans les hôtes : laden.js intouché ; le déclencheur est dans anschluss (QuellenBand.jsx), clé AUS = rien", async () => {
    const laden = readFileSync(join(process.cwd(), "src/modules/zwillingRegler/leitstand/laden.js"), "utf8");
    expect(laden).not.toMatch(/v2ZusatzMelden|v2\/anschluss/);
    const band = readFileSync(join(process.cwd(), "src/modules/v2/anschluss/QuellenBand.jsx"), "utf8");
    expect(band).not.toMatch(/import\(/);   // A61 (C) : plus aucun import() dans QuellenBand (keine-paie)
    expect(band).toContain('appTorTeil("v2Zufuhr")');
    expect(readFileSync(join(process.cwd(), "src/lib/v2Zufuhr.js"), "utf8")).toMatch(/import\("\.\/storage\.js"\)/);   // la même lecture, hors V2
    expect(readFileSync(join(process.cwd(), "src/supabase.js"), "utf8")).toContain('v2Zufuhr: () => import("./lib/v2Zufuhr.js")');
    const { zusatzAnstossen } = await import("../QuellenBand.jsx");
    expect(zusatzAnstossen({ an: () => false })).toBe(null);
    expect(readFileSync(join(process.cwd(), "src/modules/v2/anschluss/zusatz.js"), "utf8")).not.toMatch(/^import .*(storage|zwillingRegler|supabase)/m);
  });
});
