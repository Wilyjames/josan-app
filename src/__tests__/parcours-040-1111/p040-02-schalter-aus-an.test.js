// P040-02 · interrupteur suche:rechnungen_nur_recht (A.l-zero, 11.11.2026). AUS (absent) = la loupe d'avant, à l'identique
// (facture grisée, n281 ④) ; EIN = aucune facture pour un profil sans « finanzen » ni « ln », les deux portes (registre
// et saisie manuelle). Fiche : docs/schalter/suche-rechnungen_nur_recht.md. DONNÉES INVENTÉES.
import { describe, it, expect, afterEach } from "vitest";
import { sucheAlles, RECHNUNGEN_NUR_RECHT_SCHALTER } from "../../lib/globalSuche.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";

const RECHNREG = { stand: "2026-11-01", rows: [{ nr: "26021", kunde: "Kunde Erfunden", anr: "A-2314", baustelle: "Baustelle Erfunden" }] };
const FIN = { rechnungen: [{ nr: "P-040-M", anr: "A-0400", baustelle: "Baustelle Erfunden", betrag: 777.77, bezahlt: false }] };
const rech = (q, allow) => sucheAlles(q, { rechnreg: RECHNREG, fin: FIN, allow }).filter((t) => t.art === "Rechnung");
afterEach(() => { _readFromFuerBank(null); });

describe("suche:rechnungen_nur_recht · AUS (Standard)", () => {
  it("le nom est celui de la fiche", () => { expect(RECHNUNGEN_NUR_RECHT_SCHALTER).toBe("suche:rechnungen_nur_recht"); });
  it("sans app_config : la facture reste listée, grisée, pour un profil sans droit (les deux portes)", () => {
    expect(rech("26021", ["plan"]).map((t) => t.view)).toEqual([null]);
    expect(rech("P-040", ["plan"]).map((t) => t.view)).toEqual([null]);
  });
  it("une autre valeur que « an » reste éteinte", () => {
    _readFromFuerBank({ [RECHNUNGEN_NUR_RECHT_SCHALTER]: "aus" });
    expect(rech("26021", ["plan"])).toHaveLength(1);
  });
});

describe("suche:rechnungen_nur_recht · EIN", () => {
  it("sans finanzen ni ln : aucune facture, ni du registre ni de la saisie manuelle", () => {
    _readFromFuerBank({ [RECHNUNGEN_NUR_RECHT_SCHALTER]: "an" });
    for (const q of ["26021", "Erfunden", "P-040", "A-0400", "777"]) expect(rech(q, ["plan", "stamm"]), q).toEqual([]);
  });
  it("finanzen : trouvée et ouverte ; ln seul : trouvée, ouvre ln", () => {
    _readFromFuerBank({ [RECHNUNGEN_NUR_RECHT_SCHALTER]: "an" });
    expect(rech("26021", ["finanzen"]).map((t) => t.view)).toEqual(["finanzen"]);
    expect(rech("P-040", ["ln"]).map((t) => t.view)).toEqual(["ln"]);
  });
  it("le booléen de l'appelant passe devant l'interrupteur", () => {
    expect(sucheAlles("26021", { rechnreg: RECHNREG, allow: ["plan"], rechnungenNurRecht: true })).toEqual([]);
  });
});
