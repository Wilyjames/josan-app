// ============================================================
//  COCKPIT-TEST K4 · Kapitel 05 „Rollen, Zuständigkeiten und Rechte“ — Client-Seite.
//  Katalog : docs/COCKPIT-TEST/K4-K05-KATALOG.md. Grün = Wache.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { ROLLE_ZU_DROLE } from "../../lib/rechteSpeicher.js";
import { ALLE_PROFILE, DISPO_PLAN_SCHREIBT, SCHREIB_BEREICHE } from "../../lib/roles.js";
import { weltZugang, sitzungsWelt } from "../../lib/profil-laden.js";
import { isSakraEinsatz } from "../../lib/lohn.js";

const lies = (p) => fs.readFileSync(path.resolve(process.cwd(), p), "utf8");

// Die 16 Profile der Beschreibung (Kapitel 05, Tabelle) → Server-Rolle
const PROFILE_BESCHREIBUNG = {
  Mitarbeiter: "mitarbeiter", Einsatzleitung: "einsatzleiter", Teamleiter: "teamleiter", "Geschäftsführung": "geschaeftsfuehrung",
  Verwaltung: "verwaltung", Lohnbuchhaltung: "lohn", "LN-Management": "ln_manager", Kraftstoff: "kraftstoff", Fuhrpark: "fuhrpark",
  Materialwirtschaft: "materialwirtschaft", Unterkunft: "unterkunft", Fahrgemeinschaft: "fahrgemeinschaft", Statistiker: "statistiker",
  Projektmanager: "projektmanager", "Qualitätsmanagement": "qualitaetsmanagement", Administrator: "administrator",
};

describe("K05 · Client", () => {
  it("K05.4c · die 16 Profile der Beschreibung = die 16 Rollen des Clients ; die 15 Büro-Profile sind Dispo-Profile", () => {
    expect(Object.values(PROFILE_BESCHREIBUNG).sort()).toEqual(Object.keys(ROLLE_ZU_DROLE).sort());
    for (const [profil, rolle] of Object.entries(PROFILE_BESCHREIBUNG)) {
      if (rolle === "mitarbeiter") continue;
      expect(ALLE_PROFILE, profil).toContain(ROLLE_ZU_DROLE[rolle]);
    }
    expect(ALLE_PROFILE).not.toContain("mitarbeiter");
  });
  it("K05.3b · der Anmelde-Reiter „Disposition“ öffnet einem Mitarbeiter-Konto nichts (kein_dispo)", () => {
    expect(weltZugang({ welt: "disposition", role: "mitarbeiter" })).toEqual({ ok: false, grund: "kein_dispo" });
    expect(weltZugang({ welt: "mitarbeiter", role: "disposition" })).toEqual({ ok: true });
    // ohne gewählten Reiter : die Welt der Rolle, nie die andere
    expect(sitzungsWelt({ role: "mitarbeiter" })).toBe("mitarbeiter");
  });
  it("K05.20 · Sakra ist kein Profil, sondern ein Einsatzkontext (Funktion der Schicht)", () => {
    expect(Object.keys(ROLLE_ZU_DROLE).some((r) => /sakra/i.test(r))).toBe(false);
    expect(ALLE_PROFILE.some((p) => /sakra/i.test(p))).toBe(false);
    expect(isSakraEinsatz({ funktion: "150" })).toBe(true);
    expect(isSakraEinsatz({ funktion: "100" })).toBe(false);
    // das Recht des Sakra hängt an DER Schicht (sakraDerSchicht), nicht am Konto
    const src = lies("src/modules/zeitbefund/maRecht.js");
    expect(src).toMatch(/sakraDerSchicht\(week, ort\.bi, ort\.d, wer\)/);
  });
  it("K05.21c · Client-Standard Plan schreiben = Administrator, Geschäftsführung, Einsatzleitung (DISPO_PLAN_SCHREIBT)", () => {
    expect([...DISPO_PLAN_SCHREIBT].sort()).toEqual(["chefin", "einsatzleiter", "master"]);
    expect(SCHREIB_BEREICHE.plan.standard).toBe(DISPO_PLAN_SCHREIBT);
    expect(DISPO_PLAN_SCHREIBT).not.toContain("teamleiter");
  });
});
