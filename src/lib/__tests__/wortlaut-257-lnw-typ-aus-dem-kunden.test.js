// ============================================================
//  Wortlaut 257 (30.09.2026) — LE TYPE DU LEISTUNGSNACHWEIS SE DÉDUIT DU
//  KUNDE, SINON ON CHOISIT PARMI LES TROIS.
//
//  le propriétaire : « pour le type des leistungsnachweis .. quand c est infrago c est
//  infrago leistungsnachweis , quand c est fwd c est fwd leistungsnachweis....
//  quand c est fsg c est fasg leistungsnachweis.. pour le reste on doit pouvoir
//  choisir entre 3 pour l instant ».
//
//  Ce banc joue `lnwTypAusName`, `lnwTypFuerKunde` et `kundeEntscheidung`
//  (src/lib/kunden.js) : le nom décide, à mots entiers ; la fiche prime quand
//  elle porte un des trois ; « andere » et « manuell » ne sont plus une
//  décision ; le choix offert est TOUJOURS les trois gabarits, jamais cinq.
//  Fixtures inventées.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  lnwTypAusName, lnwTypFuerKunde, kundeEntscheidung,
  LNW_FWD, LNW_FSG, LNW_INFRAGO, LNW_ANDERE, LNW_MANUELL, LNW_TYPEN_MIT_MUSTER,
} from "../kunden.js";

const DREI = [LNW_FWD, LNW_FSG, LNW_INFRAGO];

describe("Wortlaut 257 · le nom du Kunde décide du gabarit", () => {
  it("InfraGO, FWD, FSG se lisent comme mots entiers du nom, quelle que soit la casse", () => {
    expect(lnwTypAusName("DB InfraGO AG")).toBe(LNW_INFRAGO);
    expect(lnwTypAusName("infrago")).toBe(LNW_INFRAGO);
    expect(lnwTypAusName("DB Infra GO")).toBe(LNW_INFRAGO);
    expect(lnwTypAusName("FWD GmbH")).toBe(LNW_FWD);
    expect(lnwTypAusName("fwd")).toBe(LNW_FWD);
    expect(lnwTypAusName("FSG GmbH")).toBe(LNW_FSG);
    expect(lnwTypAusName("Bahnbau FSG Süd")).toBe(LNW_FSG);
  });

  it("un nom qui ne porte aucun des trois ne déduit rien : ni ressemblance, ni fragment de mot", () => {
    expect(lnwTypAusName("Musterbau GmbH")).toBeNull();
    expect(lnwTypAusName("FWDX Logistik"), "FWDX n'est pas FWD").toBeNull();
    expect(lnwTypAusName("Infragosse")).toBeNull();
    expect(lnwTypAusName("")).toBeNull();
    expect(lnwTypAusName(null)).toBeNull();
  });

  it("lnwTypFuerKunde : la fiche prime, puis le nom, puis rien ; le choix est toujours les trois", () => {
    expect(lnwTypFuerKunde({ name: "Musterbau GmbH", lnwTyp: LNW_FWD })).toEqual({ typ: LNW_FWD, quelle: "stammdaten", wahl: DREI });
    expect(lnwTypFuerKunde({ name: "DB InfraGO AG" })).toEqual({ typ: LNW_INFRAGO, quelle: "name", wahl: DREI });
    expect(lnwTypFuerKunde({ name: "FSG GmbH", lnwTyp: LNW_ANDERE }), "« andere » ne compte plus : le nom décide").toEqual({ typ: LNW_FSG, quelle: "name", wahl: DREI });
    expect(lnwTypFuerKunde({ name: "Musterbau GmbH" })).toEqual({ typ: null, quelle: null, wahl: DREI });
    expect(lnwTypFuerKunde(null)).toEqual({ typ: null, quelle: null, wahl: DREI });
    expect(LNW_TYPEN_MIT_MUSTER).toEqual(DREI);
  });
});

describe("Wortlaut 257 · la décision pour un nom des Stammdaten", () => {
  const sd = { kundenStammdaten: [
    { name: "DB InfraGO AG" },
    { name: "Musterbau GmbH" },
    { name: "Altkunde e.K.", lnwTyp: LNW_MANUELL },
    { name: "Bauträger Nord", lnwTyp: LNW_FWD },
  ] };

  it("un Kunde InfraGO sans fiche réglée est réglé par son nom, et le dit", () => {
    const e = kundeEntscheidung(sd, "DB InfraGO AG");
    expect(e.geregelt).toBe(true);
    expect(e.refus).toBeNull();
    expect(e.quelle).toBe("name");
    expect(e.kunde.lnwTyp).toBe(LNW_INFRAGO);
    expect(e.wahl).toEqual(DREI);
  });

  it("un Kunde inconnu des trois attend un choix humain parmi les trois, jamais cinq", () => {
    const e = kundeEntscheidung(sd, "Musterbau GmbH");
    expect(e.geregelt).toBe(false);
    expect(e.refus && e.refus.code).toBe("kunde_nicht_geregelt");
    expect(e.wahl).toEqual(DREI);
    expect(e.wahl).toHaveLength(3);
  });

  it("« manuell » d'avant la clause n'est plus une décision : le choix est à refaire, le motif garde son nom", () => {
    const e = kundeEntscheidung(sd, "Altkunde e.K.");
    expect(e.geregelt).toBe(false);
    expect(e.refus && e.refus.code).toBe("kein_muster");
    expect(e.wahl).toEqual(DREI);
  });

  it("une fiche qui porte un des trois reste l'autorité, source « stammdaten »", () => {
    const e = kundeEntscheidung(sd, "Bauträger Nord");
    expect(e.geregelt).toBe(true);
    expect(e.quelle).toBe("stammdaten");
    expect(e.kunde.lnwTyp).toBe(LNW_FWD);
  });

  it("un nom absent des Stammdaten mais reconnaissable est réglé par son nom aussi", () => {
    const e = kundeEntscheidung(sd, "FSG GmbH");
    expect(e.geregelt).toBe(true);
    expect(e.quelle).toBe("name");
    expect(e.kunde.lnwTyp).toBe(LNW_FSG);
  });
});
