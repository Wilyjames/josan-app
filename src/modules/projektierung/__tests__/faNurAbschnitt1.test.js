// La Feste Absperrung sans Projektierung (propriétaire, 17.11.2026 : « Il ne doit pas avoir de Projektierung en ce
// qui concerne les FA. Seulement le Abschnitt 1, c'est tout. ») — clé projektierung:fa_nur_abschnitt1.
import { afterEach, describe, expect, it } from "vitest";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { ohneFaProjektierung, planen } from "../logic.js";
import { planVon } from "../dossier.js";
import { faAbschnitt1, faGleise } from "../faAbschnitt1.js";
import { bedarfVon } from "../bedarf.js";
import { SCHALTER_FA_NUR_ABSCHNITT1, faNurAbschnitt1An } from "../schalter.js";
import { agl, ngl, rechnen } from "./szenarienFixture.js";

// Le plan d'origine (inventé) : voie de travail fermée, une voisine fermée, une voisine avec Feste Absperrung.
const fall = () => rechnen({ gleise: [
  agl({ name: "XMS / Bf Musterstadt, Gleis 302", km: [71.44, 72.043] }),
  ngl({ nr: 1, name: "XMS / Bf Musterstadt, Gleis 303", km: [71.44, 72.043], massnahme: 1, v: 0 }),
  ngl({ nr: 2, name: "XMS / Bf Musterstadt, Gleis 101", km: [71.44, 72.043], massnahme: 2, v: 60 }),
] });
const mitFa = () => { const f = fall(); return { m: f.modell, p: f.plan, d: f.dossier }; };

afterEach(() => _readFromFuerBank(null));

describe("ohneFaProjektierung", () => {
  it("① le banc porte bien une Feste Absperrung projetée (sinon il ne prouve rien)", () => {
    const { p } = mitFa();
    expect(p.festeAbsperrungen.length + ((p.weitere && p.weitere.festeAbsperrungen) || []).length).toBeGreaterThan(0);
  });
  it("② plus de longueurs, d'éléments ni de poteaux ; les voies à Feste Absperrung restent connues", () => {
    const { p } = mitFa();
    const o = ohneFaProjektierung(p);
    expect(o.festeAbsperrungen).toEqual([]);
    expect(o.weitere.festeAbsperrungen).toEqual([]);
    expect(o.faGleise.map((g) => g.gleis)).toEqual([...new Set([...p.festeAbsperrungen, ...p.weitere.festeAbsperrungen].map((f) => f.gleis))]);
    expect(o.hinweise.some((h) => h.typ === "feste_absperrung")).toBe(false);
    // ce que le Sicherungsplan dit lui-même reste
    expect(o.tabelle31).toEqual(p.tabelle31);
    expect(o.rechnungen).toEqual(p.rechnungen);
    expect(o.blaetter).toEqual(p.blaetter);
  });
  it("③ deux passages = un passage ; un calcul sans Feste Absperrung est rendu tel quel", () => {
    const { p } = mitFa();
    const o = ohneFaProjektierung(p);
    expect(ohneFaProjektierung(o)).toBe(o);
    const ohne = rechnen({ gleise: [agl({ name: "XMS / Bf Musterstadt, Gleis 302", km: [71.44, 72.043] })] }).plan;
    expect(ohne.festeAbsperrungen).toEqual([]);
    expect(ohneFaProjektierung(ohne)).toBe(ohne);
  });
  it("④ l'Abschnitt 1 part des mêmes voies, avec ou sans Projektierung", () => {
    const { m, p } = mitFa();
    const o = ohneFaProjektierung(p);
    expect(faGleise(m, o)).toEqual(faGleise(m, p));
    expect(faAbschnitt1(m, o).noetig).toBe(true);
    expect(faAbschnitt1(m, o).felder.map((f) => [f.id, f.wert])).toEqual(faAbschnitt1(m, p).felder.map((f) => [f.id, f.wert]));
  });
  it("⑤ plus de matériel de Feste Absperrung au besoin", () => {
    const { m, p } = mitFa();
    const mit = JSON.stringify(bedarfVon(p, { modell: m }));
    const ohne = JSON.stringify(bedarfVon(ohneFaProjektierung(p), { modell: m }));
    expect(mit).toMatch(/fa_meter|fa_element|fa_pfosten/);
    expect(ohne).not.toMatch(/fa_meter|fa_element|fa_pfosten/);
  });
});

describe("planVon et la clé", () => {
  const dossier = () => mitFa().d;
  it("⑥ clé éteinte (son défaut) : le calcul est celui d'avant, à l'identique", () => {
    expect(faNurAbschnitt1An()).toBe(false);
    const d = dossier();
    expect(planVon(d)).toEqual(planen(d.modell, d.optionen || {}));
    expect(planVon(d).faGleise).toBeUndefined();
  });
  it("⑦ clé allumée : planVon ne projette plus la Feste Absperrung, calcul figé compris", () => {
    _readFromFuerBank({ "projektierung:modul": "an", [SCHALTER_FA_NUR_ABSCHNITT1]: "an" });
    expect(faNurAbschnitt1An()).toBe(true);
    const d = dossier();
    const p = planVon(d);
    expect(p.festeAbsperrungen).toEqual([]);
    expect(p.faGleise.length).toBeGreaterThan(0);
    const figé = { ...d, zustand: "geprueft", gepruefterPlan: planen(d.modell, d.optionen || {}) };
    expect(figé.gepruefterPlan.festeAbsperrungen.length + figé.gepruefterPlan.weitere.festeAbsperrungen.length).toBeGreaterThan(0);
    expect(planVon(figé).festeAbsperrungen).toEqual([]);
    expect(planVon(figé).weitere.festeAbsperrungen).toEqual([]);
  });
});
