// concept 11 · 11.1/11.2 — porte et pureté du lot C2-EQUIPES : clé AUS = rien calculé, personne n'importe le lot
// (app identique à l'octet), aucune paie atteinte, les 15 profils = les 15 profils de roles.js (lu en TEXTE, jamais importé).
import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { PAIE_NAME } from "../../../../../docs/ablaeufe-1216/dissection/d2-alt-spuren.mjs";   // PAIE (COORD 19.12) : la liste complète
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import * as tor from "../index.js";
import { PROFILE_15, alleProfile } from "../profile15.js";
import { reinheit } from "../../kern/__tests__/reinheit.js";

const lot = join(dirname(fileURLToPath(import.meta.url)), "..");
const quellen = readdirSync(lot).filter((f) => f.endsWith(".js")).map((f) => join(lot, f));
const OHNE_PAIE = [":(exclude,icase,glob)**/lohn*", ":(exclude,icase,glob)**/lohn*/**", ":(exclude,icase,glob)**/AbwesenheitenView.jsx", ":(exclude,icase,glob)**/woche.js", ":(exclude,icase,glob)**/vertretungQuelle.js", ":(exclude,icase,glob)**/lohnPruefung.js", ":(exclude,icase,glob)**/maLohnSicht.js", ":(exclude,icase)*lohn*", ":(exclude,icase,glob)**/*lohn*", ":(exclude,icase,glob)**/*lohn*/**", ":(exclude)src/modules/lohn", ":!src/lib/woche.js"];   // I173 : tout en icase (+ *lohn* partout)
const OHNE_TESTS = [":(exclude,glob)**/__tests__/**", ":(exclude,glob)**/*.test.js", ":(exclude,glob)**/*.test.jsx"];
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
    // PAIE (COORD 19.12) : git grep ne lit JAMAIS un fichier de paie (pathspec d'exclusion, OHNE_PAIE) ; les fichiers de test ne comptent
    // pas (une chaîne de banc n'est pas un import, cf. I145b). Sortie 1 = aucun résultat ; toute autre erreur (pathspec invalide…) = rouge.
    const probe = (re, wo) => { try { return execFileSync("git", ["grep", "-lE", re, "--", wo, ...OHNE_PAIE, ...OHNE_TESTS], { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).split("\n").filter(Boolean); }
      catch (e) { if (e.status === 1) return []; throw e; } };
    const treffer = [...probe("v2/arbeit", "src"), ...probe("[./]arbeit/(index|profile15|schalter)", "src/modules/v2")]
      .filter((f) => !f.startsWith("src/modules/v2/arbeit/"));
    // c3 V2-PROFILE15 (20.12) : UN seul importeur, nommé : l'écran « Organisation » (clé concept:v2_profile15_ecran_1220, AUS = à l'octet, banc profile15-ecran-1220).
    expect(treffer).toEqual(["src/modules/v2/ansicht/zwilling/OrganisationEcht.jsx"]);
  });
  it("PAIE : le pathspec de git grep exclut tout fichier de paie (git ls-files, mêmes pathspecs : des NOMS seulement, rien n'est lu)", () => {
    const root = join(lot, "../../../..");
    const ls = (...spec) => execFileSync("git", ["ls-files", "--", ...spec], { cwd: root, encoding: "utf8", maxBuffer: 1 << 26 })   /* K-TOUT-1b (20.12) : ENOBUFS — la liste de src dépasse le tampon par défaut (1 Mio) */.split("\n").filter(Boolean);
    const alle = ls("src"), gesucht = ls("src", ...OHNE_PAIE, ...OHNE_TESTS);
    const istPaie = (f) => PAIE_NAME.test(f) || /(^|\/)lohn/i.test(f);
    expect(gesucht.length).toBeGreaterThan(100);
    expect(gesucht.filter(istPaie)).toEqual([]);   // git grep ne parcourt que ces fichiers : aucun de paie
    expect(alle.filter(istPaie).length).toBeGreaterThan(0);   // l'exclusion porte sur de VRAIS fichiers du dépôt
    expect(gesucht.filter((f) => /(^|\/)__tests__\/|\.test\.jsx?$/.test(f))).toEqual([]);
    expect(gesucht).toContain("src/legacy/App.jsx");   // le code de l'app reste compté
    for (const f of ["src/lib/woche.js", "src/a/AbwesenheitenView.jsx", "src/a/vertretungQuelle.js", "src/a/maLohnSicht.js", "src/lib/lohnPruefung.js", "src/modules/lohn/a.js", "src/x/lohnsaetze.js"]) expect(PAIE_NAME.test(f), f).toBe(true);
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
