import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { parse } from "@babel/parser";
import traverseModule from "@babel/traverse";
import { describe, expect, it } from "vitest";
import auto from "../i18n.auto.js";
import { setActiveLang, ttFor } from "../i18n.js";
import { dateLabel, monthLabel, weekLabel } from "../lib/dates.js";

const traverse = traverseModule.default || traverseModule;
const LANGUES = ["fr", "en", "tr", "pl", "ro"];
const TERMES_INTERNATIONAUX = new Set([
  "Josan", "JOSAN", "Cockpit", "COCKPIT", "Josan-Bahnbetrieb", "SharePoint",
  "WhatsApp", "Facebook", "Instagram", "TikTok", "CSV", "TXT", "DATEV-Export",
  "PIN", "E-Mail", "Reset", "OK", "TÜV", "LN", "RE", "LO", "KW", "h", "L",
  "km", "€/h", "n", "M", "wchip", "kf-item", "Romuald Wilfrid Nya",
]);

function fichiersJsx(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const file = path.join(dir, entry.name);
    return entry.isDirectory() ? fichiersJsx(file) : entry.name.endsWith(".jsx") ? [file] : [];
  });
}

function clesInterface() {
  const src = path.resolve(process.cwd(), "src");
  const cles = new Set();
  const textesBruts = [];
  for (const file of fichiersJsx(src)) {
    if (file.endsWith(`${path.sep}AuthGate.jsx`)) continue;
    const ast = parse(fs.readFileSync(file, "utf8"), { sourceType: "module", plugins: ["jsx"] });
    traverse(ast, {
      CallExpression(p) {
        if (p.node.callee.type === "Identifier" && p.node.callee.name === "tt" && p.node.arguments[0]?.type === "StringLiteral") cles.add(p.node.arguments[0].value);
      },
      JSXText(p) {
        const texte = p.node.value.replace(/\s+/g, " ").trim();
        if (/[A-Za-zÀ-ž]/.test(texte) && !TERMES_INTERNATIONAUX.has(texte)) textesBruts.push(`${path.relative(src, file)}: ${texte}`);
      },
    });
  }
  return { cles: [...cles].filter((cle) => /[A-Za-zÀ-ž]/.test(cle) && !TERMES_INTERNATIONAUX.has(cle)), textesBruts };
}

describe("couverture i18n globale Mitarbeiter + Disposition", () => {
  const { cles, textesBruts } = clesInterface();

  it("aucun texte JSX visible ne contourne tt()", () => expect(textesBruts).toEqual([]));

  for (const langue of LANGUES) {
    it(`${langue}: chaque clé d'interface possède une traduction`, () => {
      for (const cle of cles) expect(auto[langue], cle).toHaveProperty(cle);
    });
  }

  it("traduit les jours et le numéro de semaine", () => {
    expect(ttFor("fr", "Montag")).toBe("Lundi");
    expect(ttFor("en", "KW")).toBe("Week");
    expect(ttFor("tr", "Sonntag")).toBe("Pazar");
  });

  it("formate dates, mois et semaines dans la langue active", () => {
    setActiveLang("fr");
    expect(dateLabel(new Date(2026, 6, 19))).toBe("19/07/26");
    expect(monthLabel("2026-07").toLowerCase()).toContain("juillet");
    expect(weekLabel({ monday: "2026-07-13", tag: "13.07-19.07.26" })).toContain("Sem. 29");
    setActiveLang("de");
  });
});
