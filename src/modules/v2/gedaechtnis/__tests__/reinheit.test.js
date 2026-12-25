// V2 · L6 · pureté : aucun import supabase (même transitif), aucun réseau, aucun stockage ; aucun écran n'importe le lot (clé AUS = app identique).
import { describe, it, expect, vi } from "vitest";
import fs, { readdirSync, statSync } from "node:fs";   // fs.readFileSync : espionnable (contre-épreuve PAIE)
import { join, resolve } from "node:path";
import { reinheit } from "../../kern/__tests__/reinheit.js";
// 22.12 (C2-GARDES-RETRAIT-4) : garde de paie retirée (PAIE de _paieSpur, istPaieName, filtre du parcours, contre-épreuve).

const V2 = resolve(__dirname, "../..");
const SRC = resolve(__dirname, "../../../..");
const WURZEL = resolve(SRC, "..");
const TEST_DATEI = (p) => /\/__tests__\/|\.test\.jsx?$/.test(p);   // I145b / COORD 19.12 : une chaîne de banc n'est pas un import
const readFileSync = (f, enc) => fs.readFileSync(f, enc);

function alleDateien(dir, out = []) {
  for (const n of readdirSync(dir)) {
    const p = join(dir, n);
    if (statSync(p).isDirectory()) { if (n !== "node_modules") alleDateien(p, out); } else if (/\.(js|jsx|mjs)$/.test(n)) out.push(p);
  }
  return out;
}

describe("gedaechtnis · pureté", () => {
  it("index.js et ses imports : sans supabase ni réseau ni stockage ; hors v2, seulement le planer pur importé par T-A", () => {
    const r = reinheit(resolve(__dirname, "../index.js"));
    expect(r.verboten).toEqual([]);
    const ausserhalb = r.dateien.filter((f) => !f.startsWith(V2)).map((f) => f.slice(SRC.length + 1)).sort();
    expect(ausserhalb).toEqual(["modules/autopilotRessourcen/inventar.js", "modules/autopilotRessourcen/planer.js"]);
    expect(r.dateien.length).toBeGreaterThan(5);
    // keine-lohn (REPRISE, v2/__tests__/keine-paie.test.js) : aucun fichier de paie dans la chaîne, même transitive
    const PAIE = /(^|\/)(lohn[^/]*|lohnsaetze[^/]*)\.(m?jsx?)$|\/src\/lib\/lohn|\/src\/modules\/lohn\/|AbwesenheitenView\.jsx$|\/woche\.js$|vertretungQuelle\.js$/;
    expect(r.dateien.filter((f) => PAIE.test(f))).toEqual([]);
  });
  it("vague 2 : les tests du lot n'importent AUCUN module de l'app (seulement v2 et node:) — la concordance passe par le texte source", () => {
    for (const f of alleDateien(__dirname)) {
      const imports = [...readFileSync(f, "utf8").matchAll(/^import[^"']*["']([^"']+)["']/gm)].map((m) => m[1]);
      for (const i of imports) if (i.startsWith(".")) expect(resolve(__dirname, i).startsWith(V2), `${f} → ${i}`).toBe(true);
    }
  });
  it("aucun fichier hors de src/modules/v2 n'importe le lot ; le lot ne lit pas la paie", () => {
    const spion = vi.spyOn(fs, "readFileSync");
    let fremd, gelesen;
    try {
      fremd = alleDateien(SRC).filter((f) => !f.startsWith(V2) && !TEST_DATEI(f) && /v2\/gedaechtnis/.test(readFileSync(f, "utf8")));
      gelesen = spion.mock.calls.map(([f]) => String(f).slice(WURZEL.length + 1).split("\\").join("/"));
    } finally { spion.mockRestore(); }
    expect(gelesen.length).toBeGreaterThan(100);
    // C2-ROUGES-SUITE (21.12) : un seul hôte, inscrit dans la liste fermée V2_HOSTS (v2/zeit/__tests__/zeit.test.js, autorisation du Chef
    // 21.12, LISTE-BLOQUE-HOTES-1221), et pour le seul fichier rahmenZeilen.js : nommé ici, avec ce qu'il importe du lot, à l'octet.
    const HOTES = { "src/modules/planspiel1215/host/assistentStimmeBlock1221.jsx": ["../../v2/gedaechtnis/rahmenZeilen.js"],
      // C2 KONZEPT P3 (22.12, ordre du Chef : le Planspiel porte tout le concept ; planspiel:konzept_lernen_1221 AUS) : l'alignement des semaines (15.1), pur
      "src/modules/planspiel1215/host/lernen1221.js": ["../../v2/gedaechtnis/wochen.js"],
      // JUMEAU-3 (24.12, zwilling:ln_ruecklauf_karte_1224) : les pièces LN par semaine de prestation, pur ; aucune paie
      "src/modules/zwillingRegler/lnRuecklauf1224/modell.js": ["../../v2/gedaechtnis/lernenLn1220.js"],
      // JUMEAU-3 (25.12, « Stimmt das noch? ») : la date de révision et le mot du signal, purs ; aucune paie
      "src/lib/erfahrung/lehreRevision1225.js": ["../../modules/v2/gedaechtnis/voreinstellung.js", "../../modules/v2/gedaechtnis/lektionSchalter.js"] };
    for (const [h, ziele] of Object.entries(HOTES)) {
      const t = readFileSync(resolve(WURZEL, h), "utf8");
      expect([...t.matchAll(/["']([^"']*v2\/gedaechtnis[^"']*)["']/g)].map((m) => m[1]), h).toEqual(ziele);
    }
    expect(fremd.filter((f) => !Object.hasOwn(HOTES, f.slice(WURZEL.length + 1).split("\\").join("/")))).toEqual([]);
    for (const f of alleDateien(resolve(__dirname, ".."))) {
      if (f.includes("__tests__")) continue;
      expect(readFileSync(f, "utf8")).not.toMatch(/from\s+["'][^"']*(lohn|AbwesenheitenView)/i);
    }
  });
});
