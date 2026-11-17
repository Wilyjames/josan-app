// ============================================================
//  17.11.2026 (R9 staging, M6.DIAG) — Schicht-Details › Auftrag und Nachweis : « Sonstiges » ne s'ouvrait pas quand
//  le Kunde du plan porte déjà un type (InfraGO / FWD / FSG) — on ne pouvait pas saisir un autre client.
//  Clé NEUVE kasten:sonstiges_auch_mit_typ (AUS = comme avant). Fixtures inventées.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { kundeWahlVon, SONSTIGES_AUCH_MIT_TYP_SCHALTER } from "../../modules/einsatzsteuerung/kastenAuftrag.js";
import { lnwTypAusName } from "../../lib/kunden.js";

const typ = lnwTypAusName("DB InfraGO AG");

describe("« Sonstiges » quand le Kunde a déjà un type", () => {
  it("la clé ; le nom du banc donne bien un type", () => {
    expect(SONSTIGES_AUCH_MIT_TYP_SCHALTER).toBe("kasten:sonstiges_auch_mit_typ");
    expect(typ).toBeTruthy();
  });
  it("AN : le clic « Sonstiges » ouvre le champ, même sur un nom typé", () => {
    expect(kundeWahlVon({ typAusName: typ, kundenAnzahl: 1, sonstOffen: true, an: true })).toBe("sonstiges");
  });
  it("AN : sans clic, le type du nom reste choisi ; un nom sans type → Sonstiges ; rien → rien", () => {
    expect(kundeWahlVon({ typAusName: typ, kundenAnzahl: 1, sonstOffen: false, an: true })).toBe(typ);
    expect(kundeWahlVon({ typAusName: null, kundenAnzahl: 1, sonstOffen: false, an: true })).toBe("sonstiges");
    expect(kundeWahlVon({ typAusName: null, kundenAnzahl: 0, sonstOffen: false, an: true })).toBe("");
    expect(kundeWahlVon({ typAusName: null, kundenAnzahl: 0, sonstOffen: true, an: true })).toBe("sonstiges");
  });
  it("AUS (témoin) : la règle d'avant — le clic sur un nom typé ne change rien", () => {
    expect(kundeWahlVon({ typAusName: typ, kundenAnzahl: 1, sonstOffen: true, an: false })).toBe(typ);
    expect(kundeWahlVon({ typAusName: null, kundenAnzahl: 0, sonstOffen: true, an: false })).toBe("sonstiges");
  });
  it("l'écran passe par la règle ; le champ s'ouvre VIDE sur un nom typé et n'écrit qu'au onCommit (S124-1 tenu)", () => {
    const src = readFileSync(new URL("../../modules/einsatzsteuerung/components/KastenAuftrag.jsx", import.meta.url), "utf8");
    expect(src).toMatch(/const kundeWahl = kundeWahlVon\(\{ typAusName, kundenAnzahl: kunden\.length, sonstOffen, sonstiges: SONSTIGES, an: /);
    expect(src).toContain("schalterAn(SONSTIGES_AUCH_MIT_TYP_SCHALTER) === true");
    expect(src).toContain('value={typAusName ? "" : (kunden[0] || "")} onCommit={(wert) => kundeSetzen(wert)}');
    expect(src).toMatch(/onClick=\{\(\) => setSonstOffen\(true\)\}>\{tt\("Sonstiges"\)\}/);
    expect(readFileSync(new URL("../../../docs/schalter/kasten-sonstiges-auch-mit-typ.md", import.meta.url), "utf8")).toContain("kasten:sonstiges_auch_mit_typ");
  });
});
