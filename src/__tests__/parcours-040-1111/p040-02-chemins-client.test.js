// P040-02 / 060-F3 · LES CHEMINS CLIENT des factures dans la recherche (A.l-zero, 11.11.2026, demande d'A avant d'allumer
// suche:rechnungen_nur_recht). Deux parties :
//  ① L'INVENTAIRE, lu dans la source : une seule loupe lit les factures (GlobalSearch.jsx → sucheAlles), montée une
//     fois par App.jsx avec le menu de la session pour verrou ; la loupe du Mitarbeiter (MaSearch) ne les lit pas ;
//     dans sucheAlles, exactement DEUX portes posent une ligne « Rechnung » (registre `rechnreg`, saisie `fin.rechnungen`),
//     et chacune est gardée par l'interrupteur. Une troisième porte ou un deuxième appelant ferait tomber ce banc.
//  ② CHAQUE PORTE, AUS et EIN, pour CHAQUE profil de la maison (menu `ansichtenVon`) : AUS = la loupe d'avant ;
//     EIN = la facture se lit si et seulement si le menu porte finanzen ou ln. Données inventées.
import { describe, it, expect, afterEach } from "vitest";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const { readFileSync, readdirSync, statSync } = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import path from "node:path";
import { sucheAlles, RECHNUNGEN_NUR_RECHT_SCHALTER } from "../../lib/globalSuche.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { ALLE_PROFILE, ansichtenVon } from "../../lib/roles.js";

const SRC = path.resolve(process.cwd(), "src");
const lies = (rel) => readFileSync(path.join(SRC, rel), "utf8");
function quellen(dir = SRC, out = []) {
  for (const f of readdirSync(dir)) {
    const p = path.join(dir, f);
    if (f === "__tests__" || f === "node_modules") continue;
    if (statSync(p).isDirectory()) quellen(p, out);
    else if (/\.(js|jsx|mjs)$/.test(f) && !/\.test\./.test(f)) out.push(p);
  }
  return out;
}

describe("① inventaire des chemins qui lisent les factures par la recherche", () => {
  const alle = quellen().map((p) => ({ rel: path.relative(SRC, p), src: readFileSync(p, "utf8") }));

  it("un seul appelant de sucheAlles : la loupe GlobalSearch.jsx", () => {
    const appelants = alle.filter((f) => /\bsucheAlles\(/.test(f.src) && f.rel !== path.join("lib", "globalSuche.js")).map((f) => f.rel);
    expect(appelants).toEqual([path.join("components", "GlobalSearch.jsx")]);
    expect(lies("components/GlobalSearch.jsx")).toMatch(/sucheAlles\(q, \{[^}]*\brechnreg, fin, allow\b/);
  });

  it("App.jsx monte la loupe UNE fois, avec les factures et le menu de la session pour verrou", () => {
    const app = lies("legacy/App.jsx");
    expect((app.match(/<GlobalSearch /g) || []).length).toBe(1);
    expect(app).toMatch(/<GlobalSearch [^>]*rechnreg=\{props\.rechnreg\} fin=\{props\.fin\} allow=\{allow\}/);
    expect(app).toContain("const allow=sitzung.menu;");
  });

  it("la loupe du Mitarbeiter ne lit pas les factures", () => {
    const ma = lies("components/MaSearch.jsx");
    expect(ma).not.toMatch(/globalSuche|rechnreg|\.rechnungen\b/);
  });

  it("dans sucheAlles : exactement deux portes « Rechnung », chacune gardée par l'interrupteur", () => {
    const gs = lies("lib/globalSuche.js");
    expect((gs.match(/add\(tt\("Rechnung"\)/g) || []).length).toBe(2);
    expect(gs).toContain("for (const r of ((rechnungenLesbar && rechnreg && rechnreg.rows) || [])) {");
    expect(gs).toContain("for (const r of ((rechnungenLesbar && fin && fin.rechnungen) || [])) {");
  });
});

const RECHNREG = { stand: "2026-11-01", rows: [{ nr: "R-4711", kunde: "Kunde Erfunden", anr: "A-4711", baustelle: "Ort Erfunden" }] };
const FIN = { rechnungen: [{ nr: "M-4712", anr: "A-4712", baustelle: "Ort Erfunden", betrag: 123.45, bezahlt: true }] };
const TUEREN = [
  ["registre (rechnreg)", { rechnreg: RECHNREG }, "R-4711"],
  ["saisie manuelle (fin.rechnungen)", { fin: FIN }, "M-4712"],
];
const rech = (q, quelle, allow) => sucheAlles(q, { ...quelle, allow }).filter((t) => t.art === "Rechnung");
const darf = (allow) => allow.includes("finanzen") || allow.includes("ln");
afterEach(() => { _readFromFuerBank(null); });

describe("② chaque porte, AUS et EIN, pour chaque profil", () => {
  it("le banc voit tous les profils, et au moins un qui garde et un qui perd (sinon il ne prouve rien)", () => {
    expect(ALLE_PROFILE.length).toBeGreaterThanOrEqual(10);
    expect(ALLE_PROFILE.some((d) => darf(ansichtenVon(d)))).toBe(true);
    expect(ALLE_PROFILE.some((d) => !darf(ansichtenVon(d)))).toBe(true);
  });
  for (const [tuer, quelle, nr] of TUEREN) {
    it(`${tuer} · AUS : chaque profil trouve la facture, comme avant (ouverte avec le droit, grisée sans)`, () => {
      for (const d of ALLE_PROFILE) {
        const allow = ansichtenVon(d);
        const t = rech(nr, quelle, allow);
        expect(t, d).toHaveLength(1);
        expect(t[0].view === null, d).toBe(!darf(allow));
      }
    });
    it(`${tuer} · EIN : la facture se lit si et seulement si le menu porte finanzen ou ln`, () => {
      _readFromFuerBank({ [RECHNUNGEN_NUR_RECHT_SCHALTER]: "an" });
      for (const d of ALLE_PROFILE) {
        const allow = ansichtenVon(d);
        expect(rech(nr, quelle, allow).length, d).toBe(darf(allow) ? 1 : 0);
      }
    });
  }
});
