// V2 · ÉCRANS · C2-BANC-CROISE (I37b) — l'aiguillage `sucheFuer()` (ansicht/haus/hausSchalter.js) et la clé
// concept:v2_banc_croise_1219 (concept 8.1 : « les deux utilisent les mêmes règles et le même état de départ »).
//  ① clé AUS (absente, « aus », « AN », true, "", carte illisible) : rien ne change — `sucheFuer()` est zielSuche lui-même
//     (ou zielSucheHaus si seule concept:v2_ziel_haus_1219 est « an »), les écrans rendent le même JSON ;
//  ② clé « an » : `sucheFuer()` est zielSucheKreuz, les écrans suivent ; sur deux Übungswelten minimales, la différence se
//     voit — un véhicule à l'atelier et une équipe sans permis valide ne sont plus proposés, et le calcul direct
//     (szenario/gesamt.js, sur le même état traduit par ziel/weltBruecke.js) dit la même chose que le jumeau inversé AN.
// Données INVENTÉES (codes A, B, R-x, S-x, V-x). À lancer sous TZ=UTC ET TZ=Europe/Berlin.
import { describe, it, expect, afterEach } from "vitest";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { schichtSegment } from "../../../kern/index.js";
import { gesamtPruefen } from "../../../szenario/gesamt.js";
import { zielSuche } from "../../../ziel/varianten.js";
import { zielSucheHaus } from "../../../ziel/hausregeln.js";
import { zielSucheKreuz } from "../../../szenario/kreuzRichter.js";
import { weltAusZustand } from "../../../ziel/weltBruecke.js";
import { abwaegungTafel } from "../../choix/choixWelt.js";
import { strategieTafel } from "../../inverse/strategieWelt.js";
import { V2_ZIEL_HAUS, V2_BANC_CROISE, kreuzAn, sucheFuer } from "../hausSchalter.js";

const SEG = schichtSegment("2026-10-24", "22:00", "06:00");       // la nuit du passage à l'heure d'hiver (540 min)
const HEUTE = "2026-12-14";
const json = (x) => JSON.stringify(x);
const karte = (werte) => schalterLeserSetzen(werte == null ? null : () => werte);
afterEach(() => schalterLeserSetzen(null));
const ecrans = () => ({ abwaegungTafel: abwaegungTafel(), strategieTafel: strategieTafel({ heute: HEUTE }) });

const team = [{ funktion: "R", anzahl: 1, pflicht: true }, { funktion: "SI", anzahl: 1, pflicht: true }];
const person = (id, f, extra = {}) => ({ typ: "person", id, verfuegbar: [SEG], eigenschaften: { funktionen: [f], zulaessig: null, hebel: "intern", bestaetigt: true, ...extra } });
const fz = (id, extra = {}) => ({ typ: "fahrzeug", id, verfuegbar: [SEG], eigenschaften: { zulaessig: null, plaetze: 2, hebel: "intern", bestaetigt: true, ...extra } });
const welt = (ressourcen) => ({ engagements: [{ engagementId: "A", baustelle: "A", segment: SEG, fest: false, teilbar: false, posten: team, fahrzeuge: 1 }],
  ressourcen, bestehend: [], quellen: { plan: "gelesen", fuhrpark: "gelesen" } });
const mandat = { id: "an-1219", ziel: { neue: ["A"] }, geschuetzt: [], hebel: ["intern"], robustheit: [], empfaenger: { entscheider: "Geschäftsführung" } };
/** Ce que voit l'écran : l'engagement est-il couvert par une variante ? */
const gedeckt = (suche, z) => suche(mandat, z).varianten.some((v) => v.abgedeckt.includes("A"));
const direktGedeckt = (z) => gesamtPruefen(weltAusZustand(z)).jeEngagement.find((x) => x.engagementId === "A").zustand !== "nicht_moeglich";

const PERMIS = welt([person("R-1", "R", { fuehrerschein: "abgelaufen" }), person("S-1", "SI", { fuehrerschein: "abgelaufen" }), fz("V-1")]);
const WERKSTATT = welt([person("R-1", "R"), person("S-1", "SI"), fz("V-W", { status: "werkstatt" })]);
const BEIDE_OK = welt([person("R-1", "R", { fuehrerschein: "gueltig" }), person("S-1", "SI"), fz("V-W", { status: "werkstatt" }), fz("V-1", { kosten: { betrag: 50, quelle: "Testdaten" } })]);   // V-1 coûte : sans R-C, V-W (gratuit) passe devant

describe("concept 8.1 · clé concept:v2_banc_croise_1219 AUS : rien ne change", () => {
  for (const wert of [undefined, "aus", "AN", true, ""]) {
    it(`carte ${wert === undefined ? "absente" : JSON.stringify(wert)} : sucheFuer() est zielSuche lui-même`, () => {
      karte(wert === undefined ? null : { [V2_BANC_CROISE]: wert });
      expect(kreuzAn()).toBe(false);
      expect(sucheFuer()).toBe(zielSuche);
    });
  }
  it("carte illisible : AUS", () => {
    schalterLeserSetzen(() => { throw new Error("x"); });
    expect(kreuzAn()).toBe(false);
    expect(sucheFuer()).toBe(zielSuche);
  });
  it("seule concept:v2_ziel_haus_1219 « an » : sucheFuer() reste zielSucheHaus (comme avant ce lot)", () => {
    karte({ [V2_ZIEL_HAUS]: "an" });
    expect(sucheFuer()).toBe(zielSucheHaus);
    expect(sucheFuer(true)).toBe(zielSucheHaus);
    expect(sucheFuer(false)).toBe(zielSuche);
  });
  it("les écrans (choix 8.2, stratégie 8.5) rendent le même JSON qu'avec zielSuche (carte absente)", () => {
    const a = ecrans();
    karte({ [V2_BANC_CROISE]: "aus" });
    const b = ecrans();
    for (const k of Object.keys(a)) expect(json(b[k]), k).toBe(json(a[k]));
  });
});

describe("concept 8.1 · clé « an » : les mêmes règles que le calcul direct (permis, véhicule)", () => {
  it("carte « an » : sucheFuer() est zielSucheKreuz, avec ou sans concept:v2_ziel_haus_1219", () => {
    karte({ [V2_BANC_CROISE]: "an" });
    expect(kreuzAn()).toBe(true);
    expect(sucheFuer()).toBe(zielSucheKreuz);
    karte({ [V2_BANC_CROISE]: "an", [V2_ZIEL_HAUS]: "an" });
    expect(sucheFuer()).toBe(zielSucheKreuz);
  });
  it("permis : AUS propose l'équipe sans permis valide ; AN ne la propose plus ; le calcul direct refuse aussi (Kein zulässiger Fahrer)", () => {
    expect(gedeckt(sucheFuer(false, false), PERMIS)).toBe(true);
    expect(gedeckt(sucheFuer(false, true), PERMIS)).toBe(false);
    expect(direktGedeckt(PERMIS)).toBe(false);
    const g = gesamtPruefen(weltAusZustand(PERMIS)).jeEngagement[0];
    expect(g.domaene.fahrzeug.gruende.map((x) => x.code)).toContain("FAHRER_FEHLT");
  });
  it("véhicule : AUS propose le véhicule à l'atelier ; AN ne le propose plus ; le calcul direct refuse aussi (Werkstatt)", () => {
    expect(gedeckt(sucheFuer(false, false), WERKSTATT)).toBe(true);
    expect(gedeckt(sucheFuer(false, true), WERKSTATT)).toBe(false);
    expect(direktGedeckt(WERKSTATT)).toBe(false);
  });
  it("quand c'est possible, AN choisit le bon véhicule (pas celui de l'atelier) et le calcul direct confirme", () => {
    const aus = sucheFuer(false, false)(mandat, BEIDE_OK).varianten.find((v) => v.abgedeckt.includes("A"));
    const an = sucheFuer(false, true)(mandat, BEIDE_OK).varianten.find((v) => v.abgedeckt.includes("A"));
    expect(aus.zuteilungen.find((t) => t.rolle === "fahrzeug").ressourceId).toBe("V-W");
    expect(an.zuteilungen.find((t) => t.rolle === "fahrzeug").ressourceId).toBe("V-1");
    expect(direktGedeckt(BEIDE_OK)).toBe(true);
  });
  it("carte « an » : les écrans suivent sucheFuer() (même JSON qu'avec zielSucheKreuz passé à la main)", () => {
    karte({ [V2_BANC_CROISE]: "an" });
    const a = ecrans();
    expect(json(a.abwaegungTafel)).toBe(json(abwaegungTafel({ suche: zielSucheKreuz })));
    expect(json(a.strategieTafel)).toBe(json(strategieTafel({ heute: HEUTE, suche: zielSucheKreuz })));
  });
});
