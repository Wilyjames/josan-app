// ============================================================
//  U-ROLES 11.11.2026 · FAUTE U-ROLES-D1 — DIE VERDRAHTUNG DES SCHALTERS.
//
//  roles.js liest `read_from` nicht selbst (backendFlag → storage → verlauf →
//  roles wäre ein Kreis) : src/data/backendFlag.js gibt ihm den Leser
//  (`setRollenSchalter(readFromKarte)`, l.20). Ohne diese Zeile ist der
//  Schalter `stammdaten.schreiben_ohne_plan` tot, egal was in app_config steht.
//  Hier durch den ECHTEN backendFlag gespielt : die Karte der Bank
//  (`_readFromFuerBank`) ist die Karte, die die App aus app_config liest.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { _readFromFuerBank, readFromKarte } from "../../data/backendFlag.js";
import { stammGruppeDarf, rollenSchalterAn, STAMM_OHNE_PLAN, ALLE_PROFILE } from "../../lib/roles.js";

const GRUPPEN = ["stamm", "mitarbeiter", "email", "funktionen", "kraftstoff"];
const bild = () => ALLE_PROFILE.flatMap((p) => GRUPPEN.map((g) => `${p}|${g}=${stammGruppeDarf(g, p)}`));

afterEach(() => { _readFromFuerBank(null); });

describe("Schalter stammdaten.schreiben_ohne_plan · durch den echten backendFlag", () => {
  it("Karte fehlt (Standard, Prod heute) : AUS, die Einsatzleitung schreibt wie bisher", () => {
    _readFromFuerBank(null);
    expect(readFromKarte()).toEqual({});
    expect(rollenSchalterAn(STAMM_OHNE_PLAN)).toBe(false);
    expect(stammGruppeDarf("stamm", "einsatzleiter")).toBe(true);
    expect(stammGruppeDarf("mitarbeiter", "einsatzleiter")).toBe(true);
  });

  it("Karte ohne den Schalter, oder mit « an » / « aus » : nichts ändert sich, Profil für Profil", () => {
    _readFromFuerBank(null);
    const soll = bild();
    for (const k of [{ plan: "tables" }, { [STAMM_OHNE_PLAN]: "an" }, { [STAMM_OHNE_PLAN]: "aus" }, { "geld_sicht.material": "ein" }]) {
      _readFromFuerBank(k);
      expect(bild(), JSON.stringify(k)).toEqual(soll);
    }
  });

  it("Karte « ein » : der Schalter kommt in roles.js an — die Einsatzleitung liest nur noch, die anderen bleiben", () => {
    _readFromFuerBank(null);
    const vorher = bild();
    _readFromFuerBank({ [STAMM_OHNE_PLAN]: "ein" });
    expect(rollenSchalterAn(STAMM_OHNE_PLAN)).toBe(true);
    expect(stammGruppeDarf("stamm", "einsatzleiter")).toBe(false);
    expect(stammGruppeDarf("mitarbeiter", "einsatzleiter")).toBe(false);
    const anders = bild().filter((z, i) => z !== vorher[i]);
    expect(anders).toEqual(["einsatzleiter|stamm=false", "einsatzleiter|mitarbeiter=false"]);
  });

  it("zurück : Wert entfernt → wieder wie bisher (kein Redeploy, kein Rest)", () => {
    _readFromFuerBank({ [STAMM_OHNE_PLAN]: "ein" });
    expect(stammGruppeDarf("stamm", "einsatzleiter")).toBe(false);
    _readFromFuerBank({});
    expect(stammGruppeDarf("stamm", "einsatzleiter")).toBe(true);
  });
});
