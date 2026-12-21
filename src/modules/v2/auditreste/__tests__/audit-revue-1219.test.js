// concept 7.2 · 7.3 · 7.4 · 7.5 · 7.8 · 8.5 · 14.3 · 14.4 · 18 — banc de la 2e passe de l'audit (C2-AUDIT-REVUE, I47).
// Rapport : docs/plan-1217/audit/AUDIT-REVUE-1219.md. Lecture seule : aucun moteur n'est importé pour être changé,
// aucun banc existant n'est relancé ni réécrit.
//  · it.fails = écart RÉEL sur la tête de reprise/c2-integration-1219 : les apports de reprise/c2-solveur-1219 et
//    c2-solveur-schnell-1219 (cités « ok » par AUDIT-07) ne sont pas fusionnés. Le jour où ils le sont, ces cas
//    deviennent verts → it.fails rougit → retirer le .fails (c'est voulu : la revue se referme d'elle-même).
//  · it = « ok » qui tiennent toujours, mais dont la preuve fichier:ligne de l'audit était fausse ou décalée.
import { describe, it, expect } from "vitest";
import fsRoh from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { wasRueckgaengig, teilStand, verzichten } from "../../ausfuehrung/wiederaufnahme.js";
import { strategieVergleich, OPTION_ARTEN } from "../../ziel/strategie.js";
// I158i (C2-BANCS-C2-SANS-PAIE) : le parcours ne voit JAMAIS un fichier de paie, donc ne le lit pas. PAIE_REGEL = copie exacte de
// scripts/paie-garde.mjs:15 (reprise/c-paie-scripts-1219 @ 6389f71fe3), insensible à la casse ; même filtre que gardeFs (l.29).
const PAIE_REGEL = /(^|\/)lohn[^/]*$|(^|\/)src\/lib\/lohn[^/]*$|(^|\/)src\/modules\/lohn(\/|$)|(^|\/)AbwesenheitenView\.jsx$|(^|\/)woche\.js$|(^|\/)vertretungQuelle\.js$|(^|\/)lohnPruefung\.js$|(^|\/)maLohnSicht\.js$/i;
const istPaie = (p) => PAIE_REGEL.test(String(p).split("\\").join("/"));
const fs = { ...fsRoh, readdirSync: (d, o) => fsRoh.readdirSync(d, o).filter((e) => !istPaie(`${d}/${typeof e === "string" ? e : e.name}`)) };

const V2 = fileURLToPath(new URL("../../", import.meta.url));
const ROOT = path.resolve(V2, "../../..");
const lies = (rel) => fs.readFileSync(path.join(V2, rel), "utf8");
const da = (rel) => fs.existsSync(path.join(V2, rel));

function quellen(dir = V2, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) { if (e.name !== "__tests__" && e.name !== "node_modules") quellen(p, out); }
    else if (/\.(js|jsx)$/.test(e.name)) out.push(p);
  }
  return out;
}

describe("concept 7.2 ⑦ · 7.3 · 7.4 · 7.5 · 7.8 — revue 1219 : apports de c2-solveur absents de l'intégration (écarts rouverts)", () => {
  it("7.2 ⑦ / 7.3 n° 2 : szenario/modellRessourcen.js (domaines inventaire et trajet) est présent", () => {
    expect(da("szenario/modellRessourcen.js")).toBe(true);
  });
  it("7.2 ⑦ : gesamtPruefen branche l'inventaire et le trajet (import de modellRessourcen)", () => {
    expect(lies("szenario/gesamt.js")).toMatch(/modellRessourcen/);
  });
  it("7.3 n° 8 : ziel/praeferenzRang.js classe les variantes selon PRAEFERENZ_REIHE", () => {
    expect(da("ziel/praeferenzRang.js")).toBe(true);
  });
  it("7.3 n° 10 : le banc ziel/__tests__/praeferenz-rang-1219.test.js existe", () => {
    expect(da("ziel/__tests__/praeferenz-rang-1219.test.js")).toBe(true);
  });
  it("7.4 n° 3 / 7.8 n° 3 : inventarPruefen (modell/ressourcen.js) a un appelant hors banc", () => {
    const appelants = quellen().filter((f) => !f.endsWith(path.join("modell", "ressourcen.js")) && /inventarPruefen\s*\(/.test(fs.readFileSync(f, "utf8")));
    expect(appelants.length).toBeGreaterThan(0);
  });
  it("7.5 n° 5 : les mesures docs/v2-1217/perf/MESSUNG-F13.md sont présentes", () => {
    expect(fs.existsSync(path.join(ROOT, "docs/v2-1217/perf/MESSUNG-F13.md"))).toBe(true);
  });
  it("ce qui tient sans c2-solveur : la règle d'inventaire, l'ordre des préférences et la borne du solveur existent", () => {
    const r = lies("modell/ressourcen.js");
    expect(r).toMatch(/export function inventarPruefen\(/);
    expect(r).toMatch(/export const PRAEFERENZ_REIHE = Object\.freeze\(\["wechsel", "seltenVerbraucht", "leereNaechte", "km", "lastSpanne"\]\)/);
    expect(lies("personal/motor.js")).toMatch(/export const GRENZE_KNOTEN = 200000;/);
  });
});

describe("concept 8.5 · 14.3 · 14.4 · 18 — revue 1219 : « ok » qui tiennent, preuve recalée", () => {
  it("8.5 (AUDIT-08 citait strategie.js:81-132, le fichier a 69 lignes) : recrutement fictif jamais confirmé, formation anonyme", () => {
    const s = lies("ziel/strategie.js");
    expect(s.split("\n").length).toBeLessThan(81);
    expect(Object.keys(OPTION_ARTEN)).toEqual(["einstellung", "schulung", "langzeitmiete", "umorganisation"]);
    expect(s).toMatch(/bestaetigt: false, fiktiv: true, anonym: o\.art === "schulung"/);
    expect(s).toMatch(/Eine geplante Einstellung zählt nie zum bestätigten Personal\./);
    expect(typeof strategieVergleich).toBe("function");
  });
  it("14.3 (AUDIT-14-15 citait ausfuehren.js:92-155, le fichier a 92 lignes) : relecture de la porte avant de répéter", () => {
    const a = lies("ausfuehrung/ausfuehren.js");
    expect(a.split("\n").length).toBeLessThan(100);
    expect(a).toMatch(/befund = await nachsehen\(op\.schluessel\)/);
    expect(a).toMatch(/« unbekannt » → reste à vérifier par un humain/);
  });
  it("14.4 (AUDIT-14-15 citait wiederaufnahme.js:183-239, le fichier a 74 lignes) : reprise, renoncement, annulation", () => {
    expect([typeof wasRueckgaengig, typeof teilStand, typeof verzichten]).toEqual(["function", "function", "function"]);
    expect(lies("ausfuehrung/wiederaufnahme.js").split("\n").length).toBeLessThan(183);
  });
  it("18 · R06, R38–R47 (sechs-versuche) et R55 (zeit.test.js) : titres présents, lignes décalées par C2-CITATIONS", () => {
    const s = lies("l0/__tests__/sechs-versuche.test.js");
    for (const id of ["R06", "R38", "R39", "R40", "R41", "R44", "R45", "R46", "R47"]) expect(s).toMatch(new RegExp(`it\\("② L0 ${id} `));
    expect(lies("zeit/__tests__/zeit.test.js")).toMatch(/it\("13\.5 \/ R55 :/);
  });
});
