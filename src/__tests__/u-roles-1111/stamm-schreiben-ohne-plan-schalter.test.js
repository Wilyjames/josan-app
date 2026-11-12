// ============================================================
//  U-ROLES 11.11.2026 · P029 / P030 — STAMMDATEN : LESEN FÜR DEN, DER NUR DEN
//  PLAN SCHREIBT. HINTER EINEM SCHALTER, STANDARD AUS.
//
//  roles.js l.279 (le propriétaire, §0 bis) : « le einsatzleiter doit pouvoir voir les
//  stammdaten » — LECTURE ; die Schrift des Registers bleibt beim Bereich
//  « verwaltung ». `stammGruppeDarf` (l.966) gab die Gruppen « stamm » und
//  « mitarbeiter » aber jedem, der den `plan` schreibt.
//
//  Schalter `read_from["stammdaten.schreiben_ohne_plan"] = "ein"`
//  (docs/schalter/stammdaten-schreiben-ohne-plan.md) :
//    AUS (Standard, fehlend, jeder andere Wert, kein Leser, Leser wirft) :
//         wie heute — Profil für Profil, Gruppe für Gruppe gleich der alten Formel ;
//    EIN : `plan` allein öffnet « stamm » / « mitarbeiter » nicht mehr.
//  Kein Rollenname im Code : der Schalter nimmt nur den Bereich `plan` aus der Liste.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import * as roles from "../../lib/roles.js";
import { rechtOderStandard } from "../../lib/rechteSpeicher.js";

const { ALLE_PROFILE, darfSchreiben, stammGruppeDarf, MITARBEITER_WRITE_SERVER, FUNKTIONEN_WRITE_SERVER } = roles;
const GRUPPEN = ["stamm", "mitarbeiter", "email", "funktionen", "kraftstoff", "unbekannt"];
const PROFILE = [...ALLE_PROFILE, "", "kein_profil", "mitarbeiter"];
const OVERRIDES = [undefined, null, { plan: ["lohn"] }, { verwaltung: ["einsatzleiter"] }];

/** Die Formel von gestern (roles.js l.966 @ 2a8b95bc09), Wort für Wort. */
function gestern(gruppe, drole, overrides) {
  const d = String(drole == null ? "" : drole).trim(); if (!d) return false;
  const bereich = ["plan", "verwaltung", "stammdaten_import"].some((b) => darfSchreiben(b, d, overrides));
  const maW = rechtOderStandard("mitarbeiter.write", d, MITARBEITER_WRITE_SERVER);
  if (gruppe === "stamm") return bereich;
  if (gruppe === "mitarbeiter") return bereich || maW;
  if (gruppe === "email") return maW && darfSchreiben("verwaltung", d, overrides);
  if (gruppe === "funktionen") return rechtOderStandard("funktionen.write", d, FUNKTIONEN_WRITE_SERVER);
  if (gruppe === "kraftstoff") return rechtOderStandard("kraftstoff.bearbeiten", d, ["master", "chefin", "kraftstoff"]);
  return false;
}
const bild = (fn) => OVERRIDES.flatMap((o) => PROFILE.flatMap((p) => GRUPPEN.map((g) => `${JSON.stringify(o)}|${p}|${g}=${fn(g, p, o)}`)));
const karte = (k) => roles.setRollenSchalter(() => k);

afterEach(() => { roles.setRollenSchalter(null); });

describe("Stammdaten · Schalter stammdaten.schreiben_ohne_plan", () => {
  it("der Schalter hat einen Namen und einen Leser, den roles.js nicht selbst holt", () => {
    expect(roles.STAMM_OHNE_PLAN).toBe("stammdaten.schreiben_ohne_plan");
    expect(typeof roles.setRollenSchalter).toBe("function");
    expect(roles.rollenSchalterAn(roles.STAMM_OHNE_PLAN)).toBe(false);
  });

  it("AUS = gestern, Profil für Profil : ohne Leser, leere Karte, fremder Wert, Leser der wirft", () => {
    const soll = bild(gestern);
    expect(bild(stammGruppeDarf)).toEqual(soll);
    for (const k of [{}, null, { "stammdaten.schreiben_ohne_plan": "an" }, { "stammdaten.schreiben_ohne_plan": true }, { "stammdaten.schreiben_ohne_plan": "aus" }]) {
      karte(k);
      expect(bild(stammGruppeDarf), JSON.stringify(k)).toEqual(soll);
    }
    roles.setRollenSchalter(() => { throw new Error("Karte nicht lesbar"); });
    expect(bild(stammGruppeDarf)).toEqual(soll);
    expect(stammGruppeDarf("stamm", "einsatzleiter")).toBe(true);   // der Fall von P029 : heute schreibt die Einsatzleitung
  });

  it("EIN : wer NUR den Plan schreibt, liest die Stammdaten — Parameter und Mitarbeiter zu", () => {
    karte({ "stammdaten.schreiben_ohne_plan": "ein" });
    expect(stammGruppeDarf("stamm", "einsatzleiter")).toBe(false);
    expect(stammGruppeDarf("mitarbeiter", "einsatzleiter")).toBe(false);
  });

  it("EIN : es ändert sich NUR, wer den Plan schreibt und weder verwaltung noch stammdaten_import — sonst nichts", () => {
    const vorher = Object.fromEntries(bild(gestern).map((z) => z.split("=")));
    karte({ "stammdaten.schreiben_ohne_plan": "ein" });
    const anders = bild(stammGruppeDarf).map((z) => z.split("=")).filter(([k, v]) => vorher[k] !== v);
    expect(anders.length).toBeGreaterThan(0);
    for (const [k, v] of anders) {
      const [o, p, g] = k.split("|");
      const ov = o === "undefined" ? undefined : JSON.parse(o);
      expect(v, k).toBe("false");                                   // der Schalter nimmt nur, er gibt nie
      expect(["stamm", "mitarbeiter"], k).toContain(g);
      expect(darfSchreiben("plan", p, ov), k).toBe(true);
      expect(darfSchreiben("verwaltung", p, ov) || darfSchreiben("stammdaten_import", p, ov), k).toBe(false);
    }
    // mit den Standardrechten trifft es genau ein Profil
    expect([...new Set(anders.filter(([k]) => k.startsWith("undefined|")).map(([k]) => k.split("|")[1]))]).toEqual(["einsatzleiter"]);
  });

  it("EIN : Verwaltung, Geschäftsführung, Administrator und das Recht mitarbeiter.write bleiben", () => {
    karte({ "stammdaten.schreiben_ohne_plan": "ein" });
    for (const p of ["master", "chefin", "verwaltung"]) {
      expect(stammGruppeDarf("stamm", p), p).toBe(true);
      expect(stammGruppeDarf("mitarbeiter", p), p).toBe(true);
    }
    expect(stammGruppeDarf("mitarbeiter", "teamleiter")).toBe(gestern("mitarbeiter", "teamleiter"));
    for (const g of ["email", "funktionen", "kraftstoff"]) for (const p of ALLE_PROFILE) expect(stammGruppeDarf(g, p), g + p).toBe(gestern(g, p));
  });

  it("roles.js behält seine 1901 Zeilen", () => {
    const src = fs.readFileSync(path.join(process.cwd(), "src", "lib", "roles.js"), "utf8");
    expect(src.split("\n").length - 1).toBe(1901);
  });
});
