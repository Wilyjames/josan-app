// ============================================================
//  PROJEKTIERUNG · BANC — les règles de la maison pour le matériel
//
//  Concept d'optimisation, Baustein 3 (17.11.2026) : plus de « Angabe fehlt »
//  pour ce qu'un poste porte, une fois la règle de la maison posée.
//    ① ce qui se range dans `haus.bedarf` : champs connus, dans leurs bornes ;
//    ② l'ordre : saisie du dossier, puis règle de la maison, puis défaut ;
//    ③ le calcul : sans règle « Angabe fehlt », avec la règle une quantité —
//       et seulement derrière la clé ;
//    ④ l'écran : ce qui reste ouvert est dit, le bouton dit pourquoi il attend.
// ============================================================
import { afterEach, describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { bedarfEinstellungen, bedarfHausWerte, bedarfVon } from "../bedarf.js";
import { QUELLE } from "../hinweisTextBedarf.js";
import { materialHausregelnAn } from "../schalter.js";
import { dossierAnlegen, planVon } from "../dossier.js";
import { siplaModell } from "../siplaModell.js";
import { MaterialHausregeln } from "../components/MaterialHausregeln.jsx";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { schulfall } from "./siplaFixture.js";

const AN = { "projektierung:modul": "an", "projektierung:material_hausregeln": "an" };
const HAUS = { bedarf: { jePosten: { signalhorn: 1, fahne: 2, lampe: 1 }, jeWarngeber: { warngeber_optisch: 0, warngeber_halterung: 1, stromversorgung: 2 }, reserveProzent: 10, bleibtLiegen: true } };
const dossier = dossierAnlegen({ id: "d-mat", modell: siplaModell(schulfall()), datei: { name: "plan.pdf" }, akteur: { id: "p1", name: "Planerin Banc" }, zeit: "2026-03-02T09:00:00.000Z" }).dossier;
const plan = planVon(dossier, { haus: {} });
const posten = (liste) => liste.positionen.filter((p) => p.familie === "posten");

afterEach(() => _readFromFuerBank(null));

describe("① ce qui se range dans haus.bedarf", () => {
  it("les champs connus, dans leurs bornes ; rien = rien à ranger", () => {
    expect(bedarfHausWerte(HAUS.bedarf)).toEqual({ rein: HAUS.bedarf });
    expect(bedarfHausWerte(null)).toEqual({ rein: undefined });
    expect(bedarfHausWerte({ jePosten: { fahne: null }, reserveProzent: null })).toEqual({ rein: undefined });
  });
  it("un champ inconnu, une valeur hors bornes ou d'une autre forme : refusé, avec le nom du champ", () => {
    expect(bedarfHausWerte({ irgendwas: 1 })).toMatchObject({ fehler: true, parameter: "bedarf.irgendwas" });
    expect(bedarfHausWerte({ reserveProzent: 80 })).toMatchObject({ fehler: true, parameter: "bedarf.reserveProzent" });
    expect(bedarfHausWerte({ jePosten: { fahne: 9 } })).toMatchObject({ fehler: true, parameter: "bedarf.jePosten.fahne" });
    expect(bedarfHausWerte({ jePosten: { helm: 1 } })).toMatchObject({ fehler: true });
    expect(bedarfHausWerte({ jeWarngeber: { stromversorgung: 6 } })).toMatchObject({ fehler: true, parameter: "bedarf.jeWarngeber.stromversorgung" });
    expect(bedarfHausWerte({ jeWarngeber: { fahne: 1 } })).toMatchObject({ fehler: true });
    expect(bedarfHausWerte({ bleibtLiegen: "ja" })).toMatchObject({ fehler: true });
    expect(bedarfHausWerte([1])).toMatchObject({ fehler: true });
  });
});

describe("② dossier, puis maison, puis défaut", () => {
  it("sans règle de la maison : les défauts d'avant, et aucune pièce par poste", () => {
    const e = bedarfEinstellungen({});
    expect(e).toMatchObject({ reserveProzent: 0, reserveStueck: 0, bleibtLiegen: null, jePosten: { signalhorn: null, fahne: null, lampe: null } });
    expect(e.herkunft).toMatchObject({ reserveProzent: "standard", bleibtLiegen: "standard", jePosten: { fahne: "standard" } });
  });
  it("la règle de la maison vaut quand le dossier ne dit rien ; la saisie du dossier passe devant", () => {
    const e = bedarfEinstellungen({ bedarf: { jePosten: { fahne: 0 }, reserveProzent: 5 } }, HAUS.bedarf);
    expect(e).toMatchObject({ reserveProzent: 5, bleibtLiegen: true, jePosten: { signalhorn: 1, fahne: 0, lampe: 1 } });
    expect(e.herkunft).toMatchObject({ reserveProzent: "dossier", bleibtLiegen: "haus", jePosten: { signalhorn: "haus", fahne: "dossier", lampe: "haus" } });
    expect(bedarfEinstellungen({ bedarf: { bleibtLiegen: false } }, HAUS.bedarf).bleibtLiegen).toBe(false);
  });
  it("une saisie hors bornes sur le dossier est nommée, et la règle de la maison vaut à sa place", () => {
    const e = bedarfEinstellungen({ bedarf: { reserveProzent: 99 } }, HAUS.bedarf);
    expect(e.reserveProzent).toBe(10);
    expect(e.verstoesse).toEqual([{ parameter: "reserveProzent" }]);
  });
  it("une règle de la maison mal formée ne vaut pas : les défauts restent", () => {
    expect(bedarfEinstellungen({}, { reserveProzent: 80 })).toMatchObject({ reserveProzent: 0 });
  });
});

describe("③ le calcul", () => {
  it("la clé : éteinte par défaut, et le module seul ne l'allume pas", () => {
    expect(materialHausregelnAn()).toBe(false);
    _readFromFuerBank({ "projektierung:modul": "an" });
    expect(materialHausregelnAn()).toBe(false);
    _readFromFuerBank(AN);
    expect(materialHausregelnAn()).toBe(true);
  });
  it("clé éteinte : la règle de la maison est ignorée, le calcul est celui d'avant", () => {
    const ohne = bedarfVon(plan, { optionen: {}, modell: dossier.modell });
    const mit = bedarfVon(plan, { optionen: {}, modell: dossier.modell, haus: HAUS });
    expect(JSON.stringify(mit)).toBe(JSON.stringify(ohne));
  });
  it("clé allumée : les pièces des postes sont chiffrées, avec la source « Vorgabe des Hauses »", () => {
    const ohne = bedarfVon(plan, { optionen: {}, modell: dossier.modell });
    _readFromFuerBank(AN);
    const mit = bedarfVon(plan, { optionen: {}, modell: dossier.modell, haus: HAUS });
    const vorher = posten(ohne); const nachher = posten(mit);
    if (!vorher.length) { expect(nachher).toEqual([]); return; }   // un plan sans poste : rien à équiper
    expect(vorher.every((p) => p.menge == null && p.fehlt === "bedarf_posten_ausruestung_fehlt")).toBe(true);
    expect(nachher.every((p) => p.menge != null && !p.fehlt && p.quelle === QUELLE.postenHaus)).toBe(true);
    expect(mit.hinweise.some((h) => h.code === "bedarf_angabe_fehlt" && vorher.some((p) => p.schluessel === h.name))).toBe(false);
    // la saisie du dossier passe devant, avec la source du dossier
    const eigen = bedarfVon(plan, { optionen: { bedarf: { jePosten: { fahne: 3 } } }, modell: dossier.modell, haus: HAUS });
    expect(posten(eigen).find((p) => p.schluessel === "fahne").quelle).toBe(QUELLE.posten);
  });
});

describe("③bis ce qu'un Warngeber demande en plus", () => {
  const system = (liste) => Object.fromEntries(liste.positionen.filter((p) => ["warngeber_optisch", "warngeber_halterung", "stromversorgung"].includes(p.schluessel)).map((p) => [p.schluessel, p]));
  const warngeber = (liste) => liste.positionen.filter((p) => p.schluessel === "warngeber_funk" || p.schluessel === "warngeber_kabel").reduce((a, p) => a + (p.menge || 0), 0);
  it("sans règle : nommé, jamais chiffré ; avec la règle : par Warngeber, et 0 retire la position", () => {
    const ohne = bedarfVon(plan, { optionen: {}, modell: dossier.modell });
    const vorher = system(ohne);
    if (!Object.keys(vorher).length) return;                        // un plan sans feuille d'avertissement
    expect(Object.values(vorher).every((p) => p.menge == null && p.fehlt === "bedarf_nicht_berechnet")).toBe(true);
    _readFromFuerBank(AN);
    const mit = bedarfVon(plan, { optionen: {}, modell: dossier.modell, haus: HAUS });
    const n = warngeber(mit);
    const nachher = system(mit);
    expect(nachher.warngeber_optisch).toBeUndefined();              // la maison a dit : aucun
    if (n > 0) {
      expect(nachher.warngeber_halterung).toMatchObject({ menge: n, fehlt: null, quelle: QUELLE.jeWarngeberHaus });
      expect(nachher.stromversorgung).toMatchObject({ menge: 2 * n, fehlt: null });
    } else expect(nachher.warngeber_halterung.menge).toBe(null);    // nombre de Warngeber inconnu : la position reste ouverte
    // la saisie du planificateur sur le dossier passe devant la règle de la maison
    const eigen = system(bedarfVon(plan, { optionen: { bedarf: { mengen: { stromversorgung: 7, warngeber_optisch: 3 } } }, modell: dossier.modell, haus: HAUS }));
    expect(eigen.stromversorgung).toMatchObject({ menge: 7, eingabe: true, quelle: QUELLE.eingabe });
    expect(eigen.warngeber_optisch).toMatchObject({ menge: 3, eingabe: true });
  });
});

describe("④ l'écran", () => {
  const bild = (p) => renderToStaticMarkup(createElement(MaterialHausregeln, { haus: {}, darfAendern: true, onSpeichern: async () => true, ...p }));
  it("rien de réglé : trois données ouvertes, et le bouton dit qu'il n'y a rien à enregistrer", () => {
    const html = bild();
    expect(html).toContain('data-offen="6"');
    expect(html).toContain("MATERIAL: VORGABEN DES HAUSES");
    expect(html).toContain("6 Vorgaben sind noch offen");
    expect(html).toContain("Es gibt keine Änderung zu speichern.");
  });
  it("tout réglé : la phrase le dit", () => {
    const html = bild({ haus: HAUS });
    expect(html).toContain('data-offen="0"');
    expect(html).toContain("Keine Projektierung meldet dafür mehr „Angabe fehlt“.");
  });
  it("sans droit : les champs sont fermés et la raison est écrite", () => {
    const html = bild({ darfAendern: false });
    expect(html).toContain("Dieses Profil darf die Rechenregeln des Hauses nicht ändern.");
    expect(html).toContain("Nur mit Schreibrecht für die Rechenregeln des Hauses änderbar.");
  });
});
