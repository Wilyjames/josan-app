// concept 11 · 11.1/11.2 — porte et pureté du lot C2-EQUIPES : clé AUS = rien calculé, personne n'importe le lot
// (app identique à l'octet), aucune paie atteinte, les 15 profils = les 15 profils de roles.js (lu en TEXTE, jamais importé).
import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { execSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import * as tor from "../index.js";
import { PROFILE_15, alleProfile } from "../profile15.js";
import { reinheit } from "../../kern/__tests__/reinheit.js";

const lot = join(dirname(fileURLToPath(import.meta.url)), "..");
const quellen = readdirSync(lot).filter((f) => f.endsWith(".js")).map((f) => join(lot, f));
const PAIE = /(^|\/)lohn[^/]*$|lohnsaetze|\/src\/lib\/lohn|\/src\/modules\/lohn\/|AbwesenheitenView|woche\.js$|vertretungQuelle|lohnPruefung/i;

describe("concept 11 · C2-EQUIPES · Schlüssel AUS und Reinheit", () => {
  it("Schlüssel concept:v2_arbeit_1219, AUS : jede Eingang rend null", () => {
    expect(tor.V2_ARBEIT_SCHALTER).toBe("concept:v2_arbeit_1219");
    const fns = Object.entries(tor).filter(([, f]) => typeof f === "function");
    expect(fns.map(([k]) => k).sort()).toEqual(["alle", "profil"]);
    for (const [, f] of fns) expect(f("chefin", {})).toBeNull();
  });
  it("niemand in src importiert v2/arbeit : App byte-gleich bei AUS", () => {
    const root = join(lot, "../../../..");
    const git = (re, wo) => execSync(`git grep -lE "${re}" -- ${wo}`, { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).split("\n").filter(Boolean);
    const probe = (re, wo) => { try { return git(re, wo); } catch { return []; } };
    const treffer = [...probe("v2/arbeit", "src"), ...probe("[./]arbeit/(index|profile15|schalter)", "src/modules/v2")]
      .filter((f) => !f.startsWith("src/modules/v2/arbeit/"));
    expect(treffer).toEqual([]);
  });
  it.each(quellen)("%s : keine Lohn-Datei, kein supabase, kein Netz", (f) => {
    const r = reinheit(f);
    expect(r.dateien.filter((d) => PAIE.test(d))).toEqual([]);
    expect(r.verboten).toEqual([]);
  });
  it("15 Profile = DROLE_LABEL aus roles.js, gleiche Namen, gleiche Reihenfolge wie §11", () => {
    const src = readFileSync(join(lot, "../../../lib/roles.js"), "utf8");
    const m = src.match(/export const DROLE_LABEL=\{([^}]*)\}/);
    const label = Object.fromEntries([...m[1].matchAll(/(\w+):"([^"]+)"/g)].map((x) => [x[1], x[2]]));
    expect(PROFILE_15.length).toBe(15);
    expect(Object.keys(label).sort()).toEqual(PROFILE_15.map((p) => p.profil).sort());
    for (const p of PROFILE_15) expect(p.name).toBe(label[p.profil]);
    expect(alleProfile().map((r) => r.name)).toEqual(["Geschäftsführung", "Teamleiter", "Administrator", "Einsatzleitung", "Statistiker", "Kraftstoff", "Fuhrpark", "Verwaltung", "Lohnbuchhaltung", "Materialwirtschaft", "LN-Management", "Projektmanager", "Unterkunft", "Fahrgemeinschaft", "Qualitätsmanagement"]);
  });
  it("nur Lohn und Projekte bleiben manuell", () => {
    expect(PROFILE_15.filter((p) => p.manuell).map((p) => p.profil)).toEqual(["lohn", "projektmanager"]);
  });
});
