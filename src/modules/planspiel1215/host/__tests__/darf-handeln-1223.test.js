// RECHTE-PLANSPIEL-1223, étape 2 : la page est ouverte en lecture à tout le bureau ; agir suit les droits du serveur (sans eux : la table du Chef), même toutes clés allumées.
import { afterEach, describe, expect, it } from "vitest";
import { HANDELN, darfHandeln } from "../fassungHandeln1223.js";
import { PLANSPIEL_PROFILE } from "../schalter.js";
import { handFenster, handFensterMelden } from "../plan1222/hand/fenster.js";
import { akteurLeserSetzen } from "../../../../lib/akteurKarte.js";

const ohren = (profil) => { const e = handFensterMelden({ a: 1 }, () => true, profil); return e ? e.props.children.length ?? 1 : 0; };
afterEach(() => { akteurLeserSetzen(null); handFensterMelden(null, () => false); });

describe("darfHandeln", () => {
  it("qui agit, porte par porte", () => {
    const wer = (tor) => PLANSPIEL_PROFILE.filter((p) => darfHandeln(p, tor)).sort();
    expect(wer("geste")).toEqual(["chefin", "einsatzleiter", "master"]); expect(wer("antwort")).toEqual(["chefin", "einsatzleiter", "master"]);
    expect(wer("regeln")).toEqual(["chefin", "einsatzleiter", "master"]); expect(wer("stopp")).toEqual(["chefin", "master"]);
  });
  it("profil ou porte inconnus : non", () => {
    for (const p of ["mitarbeiter", "", null, undefined, "Chefin"]) for (const t of Object.keys(HANDELN)) expect(darfHandeln(p, t)).toBe(false);
    for (const t of ["", "lesen", "constructor", undefined]) expect(darfHandeln("master", t)).toBe(false);
  });
  it("toutes les clés allumées : chaque lecteur a les oreilles, qui refusent avec une phrase et ne posent leur marque qu'avec le droit (rechte-1223.test.js) ; le Stopp à la Leitung seule ; la fenêtre reste là pour ouvrir les écrans", () => {
    const je = Object.fromEntries(PLANSPIEL_PROFILE.map((p) => [p, ohren(() => p)]));
    expect(je).toMatchObject({ master: 7, chefin: 7, einsatzleiter: 6, verwaltung: 6 });
    expect(Object.values(je).every((n) => n >= 6)).toBe(true); expect(ohren(() => "mitarbeiter")).toBe(0);
    ohren(() => "lnb"); expect(handFenster()).toEqual({ a: 1 });
  });
  it("sans profil donné, l'acteur de la session ; aucun acteur : aucune oreille", () => {
    expect(ohren()).toBe(0); akteurLeserSetzen(() => ({ drole: "master" })); expect(ohren()).toBe(7); akteurLeserSetzen(() => ({ drole: "statistiker" })); expect(ohren()).toBe(6);
  });
});
