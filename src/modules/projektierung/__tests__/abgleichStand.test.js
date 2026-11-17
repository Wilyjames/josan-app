// ============================================================
//  PROJEKTIERUNG · BANC — le verdict de l'Abgleich dans le Wochenplan
//
//  Concept d'optimisation, Baustein 1 (17.11.2026) : le rendu de l'Abgleich
//  der Besetzung, déposé par le raccord de la coque, se lit sur le Kasten de
//  la Schicht et dans la ligne « Plan senden ».
//    ① le magasin : déposer, lire, prévenir ; `null` = rien de connu ;
//    ② le verdict d'un Kasten : le plus grave des plans cités ;
//    ③ le compte d'une semaine ;
//    ④ les deux lecteurs : éteints module éteint ou profil sans droit,
//       muets sans verdict, en toutes lettres avec.
// ============================================================
import { afterEach, describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { _abgleichStandLeeren, abgleichStandLesen, abgleichStandSetzen, KASTEN_WORT, kastenStand, wochenStand } from "../abgleichStand.js";
import KastenSipla, { PlanSendenSipla } from "../components/KastenSipla.jsx";
import { _readFromFuerBank } from "../../../data/backendFlag.js";

const W = "09.03-15.03.26";
const AN = { "projektierung:modul": "an", "projektierung:kasten_sipla": "an" };
const schicht = (bi, tag, stand, mehr = {}) => ({ schluessel: `${W}|${bi}|${tag}`, stand, nummer: "NW1-26-04064", dossierId: "d1", saetze: [], ...mehr });
const STAND = { heute: "2026-03-09", schichten: [schicht(0, 1, "passt"), schicht(1, 1, "abweichung", { saetze: ["Sicherungsposten: 1 von 2 eingeteilt."] }), schicht(1, 1, "passt", { nummer: "NW1-26-04065" }), schicht(2, 3, "nicht_besetzt"), { schluessel: "16.03-22.03.26|0|0", stand: "abweichung", saetze: [] }] };

afterEach(() => { _abgleichStandLeeren(); _readFromFuerBank(null); });

describe("① le magasin", () => {
  it("dépose, lit, prévient ; une valeur sans liste vaut « rien de connu »", () => {
    expect(abgleichStandLesen()).toBe(null);
    abgleichStandSetzen(STAND);
    expect(abgleichStandLesen()).toEqual(STAND);
    abgleichStandSetzen({ heute: "2026-03-09" });
    expect(abgleichStandLesen()).toBe(null);
    abgleichStandSetzen(null);
    expect(abgleichStandLesen()).toBe(null);
  });
});

describe("② le verdict d'un Kasten", () => {
  it("le plus grave des plans cités ; un Kasten non jugé rend null", () => {
    expect(kastenStand(STAND, `${W}|0|1`)).toMatchObject({ stand: "passt" });
    expect(kastenStand(STAND, `${W}|1|1`)).toMatchObject({ stand: "abweichung" });
    expect(kastenStand(STAND, `${W}|1|1`).schichten).toHaveLength(2);
    expect(kastenStand(STAND, `${W}|2|3`)).toMatchObject({ stand: "nicht_besetzt" });
    expect(kastenStand(STAND, `${W}|5|5`)).toBe(null);
    expect(kastenStand(null, `${W}|0|1`)).toBe(null);
  });
});

describe("③ le compte d'une semaine", () => {
  it("seulement les Schichten de cette semaine", () => {
    expect(wochenStand(STAND, W)).toMatchObject({ geprueft: 4, passt: 2, abweichung: 1, nichtBesetzt: 1, offen: 0 });
    expect(wochenStand(STAND, W).erste.schluessel).toBe(`${W}|1|1`);
    expect(wochenStand(STAND, "16.03-22.03.26")).toMatchObject({ geprueft: 1, abweichung: 1 });
    expect(wochenStand(null, W)).toMatchObject({ geprueft: 0, erste: null });
  });
});

describe("④ les deux lecteurs", () => {
  const kasten = (p) => renderToStaticMarkup(createElement(KastenSipla, { weekTag: W, drole: "einsatzleiter", ...p }));
  const senden = (p) => renderToStaticMarkup(createElement(PlanSendenSipla, { weekTag: W, drole: "einsatzleiter", ...p }));
  it("clé éteinte (même module allumé) ou profil sans droit : rien", () => {
    abgleichStandSetzen(STAND);
    expect(kasten({ bi: 1, d: 1 })).toBe("");
    expect(senden()).toBe("");
    _readFromFuerBank({ "projektierung:modul": "an" });               // le module seul ne suffit pas
    expect(kasten({ bi: 1, d: 1 })).toBe("");
    expect(senden()).toBe("");
    _readFromFuerBank({ "projektierung:kasten_sipla": "an" });        // la clé sans le module non plus
    expect(kasten({ bi: 1, d: 1 })).toBe("");
    _readFromFuerBank(AN);
    expect(kasten({ bi: 1, d: 1, drole: "lohn" })).toBe("");
    expect(senden({ drole: "lohn" })).toBe("");
  });
  it("clé allumée : la phrase du Kasten, sans pastille, et la phrase avant l'envoi", () => {
    _readFromFuerBank(AN);
    expect(kasten({ bi: 1, d: 1 })).toBe("");                       // rien de calculé : muet
    abgleichStandSetzen(STAND);
    const k = kasten({ bi: 1, d: 1 });
    expect(k).toContain('data-stand="abweichung"');
    expect(k).toContain(KASTEN_WORT.abweichung);
    expect(k).toContain("Sicherungsposten: 1 von 2 eingeteilt.");
    expect(k).not.toMatch(/kf-chip|wchip|pill/);
    expect(kasten({ bi: 0, d: 1 })).toContain(KASTEN_WORT.passt);
    expect(kasten({ bi: 4, d: 4 })).toBe("");                       // ce Kasten ne cite aucun plan projeté
    expect(senden()).toContain("1 Schicht dieser Woche entspricht nicht dem Sicherungsplan.");
    expect(senden()).toContain("Bitte vor dem Senden klären.");
    abgleichStandSetzen({ heute: "2026-03-09", schichten: [schicht(0, 1, "passt"), schicht(2, 3, "nicht_besetzt")] });
    expect(senden()).toBe("");                                      // aucun écart : la ligne se tait
  });
});
