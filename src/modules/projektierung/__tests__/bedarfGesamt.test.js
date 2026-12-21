// ============================================================
//  LE MATÉRIEL ENTIER DU DOSSIER, ET LE PERSONNEL DES ITINÉRAIRES.
//
//  ① Le contrôle de la planification (planKontrolle.js) compte LA MÊME liste
//     de matériel que l'écran « Material » : plan calculé + Lf-Signalisierung
//     + Feste Absperrung + cas spéciaux (bedarfGesamt.js). Avant, il ne
//     recevait que le plan calculé : une Schicht pouvait sortir conforme
//     sans ses Lf-Signale.
//  ② Les postes à Handschalter des itinéraires par aiguilles (weichen.js)
//     entrent dans le personnel exigé (besetzung.js) : un par itinéraire.
//
//  Données inventées : les exemples du module (Bf Musterstadt, Strecke 0000).
// ============================================================
import { describe, it, expect } from "vitest";
import { beispielModell } from "../beispiel.js";
import { dossierAnlegen, modellMitKorrekturen, optionSetzen, planVon } from "../dossier.js";
import { bedarfVon as materialVon } from "../bedarf.js";
import { bedarfVon as personalVon, ROLLE } from "../besetzung.js";
import { materialGesamt, weitereListenVon } from "../bedarfGesamt.js";
import { lfAusPlan, lfBerechnen } from "../lfAusPlan.js";
import { materialGegenSchicht, sollvorgaben } from "../planKontrolle.js";

const A = { id: "u-1", name: "Planerin Banc" };
const T = (n) => `2026-11-16T10:0${n}:00.000Z`;
const dossier = (id) => dossierAnlegen({ id: "d-1", modell: beispielModell(id), datei: { name: "beispiel.pdf" }, akteur: A, zeit: T(0) }).dossier;
const mitLf = (d) => {
  const e = lfAusPlan(modellMitKorrekturen(d.modell, {}), planVon(d), { lfBremswegM: 1000 }).eingabe;
  e.stellen = e.stellen.map((s) => ({ ...s, richtung: "steigend" }));
  return optionSetzen(d, { feld: "lf", wert: [e], akteur: A, zeit: T(1) }).dossier;
};
const namen = (liste) => liste.map((p) => p.bezeichnung);

describe("① le contrôle compte le matériel entier du dossier", () => {
  const nackt = dossier("km-absteigend-langsamfahrstelle");
  const voll = mitLf(nackt);

  it("sans Lf-Signalisierung saisie : aucun Lf-Signal dans le Soll", () => {
    expect(namen(sollvorgaben({ dossier: nackt }).material).filter((n) => /^Lf /.test(n))).toEqual([]);
  });
  it("avec la Lf-Signalisierung du dossier : ses signaux sont exigés, avec leur nombre", () => {
    const soll = sollvorgaben({ dossier: voll }).material;
    const lf = soll.filter((p) => /^Lf /.test(p.bezeichnung));
    expect(lf.map((p) => [p.bezeichnung.replace(/,.*$/, ""), p.menge])).toEqual([["Lf 1 Langsamfahrscheibe", 1], ["Lf 1: zwei gelbe Lichter (Nachtzeichen)", 1], ["Lf 2 Anfangscheibe", 1], ["Lf 3 Endscheibe", 1]]);
    expect(lf.every((p) => p.familie === "signalisierung")).toBe(true);
    // Ce que le plan calculé exigeait déjà est toujours là, dans le même ordre.
    const vorher = namen(sollvorgaben({ dossier: nackt }).material);
    expect(namen(soll).filter((n) => !/^Lf /.test(n))).toEqual(vorher);
  });
  it("le Soll du contrôle est celui de l'écran : bedarfVon(plan, weitereListen)", () => {
    const plan = planVon(voll);
    const modell = modellMitKorrekturen(voll.modell, voll.korrekturen);
    const lfErgebnis = lfBerechnen(modell, plan, voll.optionen.lf, voll.optionen.betra);
    const ecran = materialVon(plan, { optionen: voll.optionen, modell, weitereListen: weitereListenVon(modell, plan, voll.optionen, { lfErgebnis }) });
    expect(materialGesamt(plan, { optionen: voll.optionen, modell }).positionen).toEqual(ecran.positionen);
    expect(sollvorgaben({ dossier: voll }).material.map((p) => p.schluessel)).toEqual(ecran.positionen.filter((p) => !p.mass).map((p) => p.schluessel));
  });
  it("une Schicht sans les Lf-Signale s'écarte du plan ; avec eux, la position est couverte", () => {
    const liste = materialGesamt(planVon(voll), { optionen: voll.optionen, modell: modellMitKorrekturen(voll.modell, {}) });
    const lf2 = liste.positionen.find((p) => /^Lf 2/.test(p.bezeichnung));
    const ohne = materialGegenSchicht({ positionen: [lf2] }, [{ name: "Zentrale", menge: 1, einheit: "Stück" }]);
    expect(ohne).toEqual([expect.objectContaining({ code: "material_fehlt", stufe: "abweichung", fehlt: 1 })]);
    const mit = materialGegenSchicht({ positionen: [lf2] }, [{ name: lf2.bezeichnung, menge: 1, einheit: "Stück" }]);
    expect(mit).toEqual([expect.objectContaining({ code: "material_gedeckt", stufe: "ok", ist: 1 })]);
  });
  it("weitereListenVon : null sans plan ou sans modèle ; trois listes sinon", () => {
    expect(weitereListenVon(null, {}, {})).toBeNull();
    expect(weitereListenVon({}, null, {})).toBeNull();
    const w = weitereListenVon(modellMitKorrekturen(nackt.modell, {}), planVon(nackt), nackt.optionen);
    expect(Object.keys(w)).toEqual(["lf", "fa", "sonder"]);
    expect(w.lf).toEqual([]);
  });
});

describe("② les postes des itinéraires par aiguilles entrent dans le personnel", () => {
  const d = dossier("atws-handschalter");
  const hfe = (x) => personalVon(planVon(x)).rollen.find((r) => r.rolle === ROLLE.HFE);

  it("sans itinéraire : un poste à Handschalter par côté", () => {
    expect(hfe(d).anzahl).toBe(2);
  });
  it("deux itinéraires (un par côté) : deux postes de plus, et autant de Handschalter", () => {
    const fahrwege = [
      { id: "f1", blatt: 0, seite: "links", name: "Gleis 3", vKmh: 60, weicheKm: 12.1 },
      { id: "f2", blatt: 0, seite: "rechts", name: "Gleis 4", vKmh: 40, weicheKm: 12.9 },
    ];
    const mit = optionSetzen(d, { feld: "handschalter", wert: { fahrwege }, akteur: A, zeit: T(2) }).dossier;
    expect(hfe(mit).anzahl).toBe(4);
    expect(planVon(mit).blaetter[0].stueckliste.handschalter).toBe(4);
    const soll = sollvorgaben({ dossier: mit });
    expect(soll.personal.find((r) => r.rolle === ROLLE.HFE).anzahl).toBe(4);
    expect(soll.material.find((p) => p.bezeichnung === "Handschalter").menge).toBe(4);
  });
});
