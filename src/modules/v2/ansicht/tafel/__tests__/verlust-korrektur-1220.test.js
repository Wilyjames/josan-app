// 6.4 « Perte établie » — lot c3/v2-verlust-korrektur-1220. Clé concept:v2_verlust_korrektur_1220 AUS = tafelBild à l'octet (gold = af681c95c5) ;
// AN : « keine Eingabe » n'est pas une perte ; une correction garde l'ancienne valeur visible. Heures (Std.) et nombres : aucun montant, aucun nom.
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { tafelBild } from "../tafelWelt.js";
import { verlustKorrektur, datumTT, V2_VERLUST_KORREKTUR, verlustKorrekturAn } from "../verlust1220/verlustKorrektur1220.js";
import { kopieVerdikte, KOPIE_JETZT, KOPIE_STAND } from "../../lage/kopie.js";

afterEach(() => schalterLeserSetzen(null));
const GOLD = JSON.parse(readFileSync(new URL("./verlust-korrektur-1220.gold.json", import.meta.url), "utf8"));
const KOPIE = () => ({ verdikte: kopieVerdikte(), kopie: true, jetzt: KOPIE_JETZT, stand: KOPIE_STAND, quellen: {} });
const LEER = () => ({ verdikte: [], kopie: false, stand: null, quellen: {}, jetzt: 1000 });
const mit = (k) => schalterLeserSetzen(() => k);
const AN = { [V2_VERLUST_KORREKTUR]: "an" };
const T = (iso) => Math.floor(Date.parse(iso) / 60000);
const EIN = [
  { id: "a", stunden: 8, durchfuehrung: [{ am: T("2026-12-10T08:00:00Z"), zustand: "endgueltig_nicht_erbracht" }], ln: [] },               // perte établie
  { id: "b", stunden: 6, durchfuehrung: [], ln: [] },                                                                                         // aucune saisie
  { id: "c", stunden: 4, durchfuehrung: [{ am: T("2026-12-09T08:00:00Z"), zustand: "keine_eingabe" }], ln: [{ am: T("2026-12-11T08:00:00Z"), zustand: "offen" }] },   // en retard / ouvert
  { id: "d", stunden: 5, durchfuehrung: [{ am: T("2026-12-08T08:00:00Z"), zustand: "endgueltig_nicht_erbracht" }], ln: [{ am: T("2026-12-12T08:00:00Z"), zustand: "erbracht" }] },   // corrigé
];

describe("AUS : à l'octet", () => {
  it("clé absente ou ≠ an : tafelBild identique à af681c95c5, même avec des unités fournies (registre exact)", () => {
    for (const k of [{}, { [V2_VERLUST_KORREKTUR]: "aus" }, { [V2_VERLUST_KORREKTUR]: "AN" }]) {
      mit(k); expect(verlustKorrekturAn()).toBe(false);
      expect(tafelBild(KOPIE())).toEqual(GOLD.kopie);
      expect(tafelBild({ ...KOPIE(), verlustEinheiten: EIN })).toEqual(GOLD.kopie);
      expect(tafelBild({ ...LEER(), verlustEinheiten: EIN })).toEqual(GOLD.leer);
    }
  });
  it("AN sans unités lues : « nicht gelesen », comme avant (rien d'inventé)", () => {
    mit(AN); expect(tafelBild(KOPIE())).toEqual(GOLD.kopie); expect(tafelBild(LEER())).toEqual(GOLD.leer);
  });
});

describe("AN : « keine Eingabe » n'est pas une perte", () => {
  it("seule la perte constatée compte ; pas de saisie et ouvert : jamais", () => {
    const r = verlustKorrektur(EIN);
    expect(r.stunden).toBe(8); expect(r.faelle).toBe(1); expect(r.keineEingabe).toBe(1); expect(r.offen).toBe(2);   // a perdu ; b sans saisie ; c, d ouverts / exécuté
    expect(verlustKorrektur([EIN[1]]).stunden).toBe(0);
    expect(verlustKorrektur([{ id: "x", stunden: 9, durchfuehrung: [{ am: 1, zustand: "keine_eingabe" }] }]).stunden).toBe(0);
    expect(verlustKorrektur([{ id: "x", stunden: 9, durchfuehrung: [{ am: 1, zustand: "was-auch-immer" }] }]).stunden).toBe(0);
    expect(verlustKorrektur([]).stunden).toBe(0); expect(verlustKorrektur(null).stunden).toBe(0);
  });
  it("une saisie absente tardive ne remplace pas un état connu", () => {
    const r = verlustKorrektur([{ id: "x", stunden: 3, durchfuehrung: [{ am: 10, zustand: "endgueltig_nicht_erbracht" }, { am: 20, zustand: "keine_eingabe" }] }]);
    expect(r.stunden).toBe(3); expect(r.korrekturen).toEqual([]);
  });
  it("dans la Tafel : la ligne « verlust » dit les Std. et distingue « ohne Eingabe »", () => {
    mit(AN); const b = tafelBild({ ...KOPIE(), verlustEinheiten: EIN });
    const z = b.zeilen.find((x) => x.key === "verlust");
    expect(z.zustand).toBe("gemessen"); expect(z.zaehler).toBe("8 Std."); expect(z.satz).toContain("8 Std. endgültig verloren (1 Fall)"); expect(z.satz).toContain("1 ohne Eingabe, kein Verlust");
  });
});

describe("AN : une correction garde l'ancienne valeur visible", () => {
  it("d : perte puis « erbracht » → plus de perte, mais l'ancienne valeur et la date TT.MM.JJJJ restent dites", () => {
    const r = verlustKorrektur([EIN[3]]);
    expect(r.stunden).toBe(0);
    expect(r.korrekturen).toEqual([{ id: "d", von: "endgueltig_nicht_erbracht", nach: "erbracht", am: T("2026-12-12T08:00:00Z"), quelle: "LN", stunden: 5 }]);
    expect(r.zeilen).toEqual(["Korrektur am 12.12.2026 (LN): zuvor „endgültig nicht erbracht“, jetzt „erbracht“ (5 Std.)"]);
    expect(r.text).toContain("1 Korrektur erhalten");
  });
  it("une correction dans l'autre sens (erbracht → perte) est aussi gardée", () => {
    const r = verlustKorrektur([{ id: "y", stunden: 2.5, durchfuehrung: [{ am: T("2026-12-01T10:00:00Z"), zustand: "erbracht" }], ln: [{ am: T("2026-12-03T10:00:00Z"), zustand: "endgueltig_nicht_erbracht" }] }]);
    expect(r.stunden).toBe(2.5); expect(r.zeilen[0]).toBe("Korrektur am 03.12.2026 (LN): zuvor „erbracht“, jetzt „endgültig nicht erbracht“ (2,5 Std.)");
  });
  it("dans la Tafel : la correction se lit dans la ligne (grenze), l'ancienne valeur est là", () => {
    mit(AN); const z = tafelBild({ ...KOPIE(), verlustEinheiten: EIN }).zeilen.find((x) => x.key === "verlust");
    expect(z.grenze).toContain("zuvor „endgültig nicht erbracht“, jetzt „erbracht“"); expect(z.korrekturen.length).toBe(1);
    expect(z.grenze.startsWith("Fehlende Erfassung oder Verspätung reicht nicht. Korrekturen bleiben erhalten.")).toBe(true);
  });
  it("le reste de la Tafel ne bouge pas : seule la ligne verlust diffère de AUS", () => {
    mit(AN); const an = tafelBild({ ...KOPIE(), verlustEinheiten: EIN });
    expect({ ...an, zeilen: an.zeilen.filter((x) => x.key !== "verlust") }).toEqual({ ...GOLD.kopie, zeilen: GOLD.kopie.zeilen.filter((x) => x.key !== "verlust") });
  });
});

describe("aucun montant de paie, aucun nom", () => {
  const filt = (s) => s.replace(/[0-9][0-9.,]*[\s]*(€|EUR|Std\.?|h)([^A-Za-z]|$)/g, "###$2");
  it("la sortie ne dit que des Std. et des nombres de cas", () => {
    mit(AN); const z = tafelBild({ ...KOPIE(), verlustEinheiten: EIN }).zeilen.find((x) => x.key === "verlust");
    const s = filt(JSON.stringify([z.satz, z.grenze, z.zaehler]));
    expect(s).not.toMatch(/€|EUR|Euro|Lohn|Gehalt|Krank|Urlaub/i);
  });
  it("le module est pur (seule la clé, aucune horloge, aucune écriture)", () => {
    const src = readFileSync(new URL("../verlust1220/verlustKorrektur1220.js", import.meta.url), "utf8");
    expect(src.match(/^import .*$/gm)).toEqual(['import { schalterAn } from "../../../../../lib/schalterKarte.js";']); expect(src).not.toMatch(/Date\.now|new Date\(\)|Math\.random|fetch\(|localStorage/);
    expect(datumTT(T("2026-12-20T23:30:00Z"))).toBe("21.12.2026");   // Berlin, passage de minuit
  });
});
