// ============================================================
//  S-048 · UNE PLACE EST LIBÉRÉE EN COURS DE SEMAINE — LE POINT DE DÉPART
//  DU COVOITURAGE REVIENT AU DOMICILE.
//
//  La règle vit dans `startpunktVon` : le logement ACTIF prime sur le
//  domicile, un départ manuel prime sur tout. « Actif » se juge au JOUR du
//  trajet (`deckt`), et c'est là que tout se joue : le jour où la Belegung
//  s'arrête, le point de départ doit retomber sur l'adresse privée — sans
//  qu'aucun geste ne soit nécessaire.
//
//  ⚠ RÉSERVE DE MESURE, et elle est entière : ces bancs ne sont PAS une
//  preuve à l'écran. La session de production s'est fermée pendant ce
//  scénario et l'écran demande e-mail + mot de passe — que je ne saisis pas.
//  S-048 reste donc DÛ au navigateur ; ce qui suit établit le SOLL et garde
//  la règle, rien de plus.
// ============================================================
import { describe, it, expect } from "vitest";
import { startpunktVon } from "../logic.js";

const MA = { id: "ma-1", name: "FINALTEST-MA-01", start: "Wohnstraße 5, Nürnberg" };
/** UK-01 : MA-01 logé du lundi au MERCREDI — la place se libère jeudi. */
const UK = [{
  id: "u1", name: "FINALTEST-UK-01", adresse: "Herbergsweg 12, Fürth", plaetze: 12,
  belegungen: [{ maId: "ma-1", name: "FINALTEST-MA-01", von: "2026-08-10", bis: "2026-08-12" }],
}];

const start = (datum, o = {}) => startpunktVon({ ma: MA, name: MA.name, datum, unterkuenfte: UK, ...o });

describe("S-048 · le départ suit le logement, jour par jour", () => {
  it("① pendant le séjour, on part du logement", () => {
    for (const d of ["2026-08-10", "2026-08-11", "2026-08-12"]) {
      const s = start(d);
      expect(s.quelle, d).toBe("unterkunft");
      expect(s.adresse).toBe("Herbergsweg 12, Fürth");
    }
  });

  it("② le lendemain de la libération, on repart du DOMICILE — sans aucun geste", () => {
    const s = start("2026-08-13");
    expect(s.quelle).toBe("wohnort");
    expect(s.adresse).toBe("Wohnstraße 5, Nürnberg");
  });

  it("③ le dernier jour est INCLUS — partir la veille serait une erreur d'un jour", () => {
    expect(start("2026-08-12").quelle, "le 12 est encore couvert").toBe("unterkunft");
    expect(start("2026-08-13").quelle, "le 13 ne l'est plus").toBe("wohnort");
  });

  it("④ avant l'arrivée aussi, c'est le domicile", () => {
    expect(start("2026-08-09").quelle).toBe("wohnort");
  });

  it("⑤ un séjour SANS fin garde le logement — « bis » vide n'est pas « fini »", () => {
    const ouvert = [{ ...UK[0], belegungen: [{ maId: "ma-1", von: "2026-08-10", bis: "" }] }];
    const s = startpunktVon({ ma: MA, name: MA.name, datum: "2026-12-31", unterkuenfte: ouvert });
    expect(s.quelle).toBe("unterkunft");
  });

  it("⑥ un départ MANUEL prime, même pendant le séjour", () => {
    const s = start("2026-08-11", { manuell: "Lager Süd, Tor 2" });
    expect(s.quelle).toBe("manuell");
    expect(s.adresse).toBe("Lager Süd, Tor 2");
  });

  it("⑦ un logement SANS adresse ne remplace pas le domicile par du vide", () => {
    const sansAdr = [{ ...UK[0], adresse: "" }];
    const s = startpunktVon({ ma: MA, name: MA.name, datum: "2026-08-11", unterkuenfte: sansAdr });
    expect(s.quelle, "mieux vaut le domicile qu'une adresse vide").toBe("wohnort");
  });

  it("⑧ sans domicile ni logement, on l'avoue au lieu d'inventer", () => {
    const s = startpunktVon({ ma: { id: "ma-9", start: "" }, name: "X",
      datum: "2026-08-13", unterkuenfte: UK });
    expect(s.quelle).toBe("unbekannt");
    expect(s.adresse).toBe("");
  });

  it("⑨ la reconnaissance marche par id ET par nom", () => {
    const parNom = startpunktVon({ ma: { id: "autre", start: "W" }, name: "FINALTEST-MA-01",
      datum: "2026-08-11", unterkuenfte: UK });
    expect(parNom.quelle).toBe("unterkunft");
  });
});
