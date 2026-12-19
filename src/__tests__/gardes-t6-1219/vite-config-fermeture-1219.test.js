// K-GARDES-T6 (19.12, C3) — R9 de K-REVUE-4 : vite charge vite.config.js en l'ASSEMBLANT (rolldown, configLoader « bundle » par
// défaut) : lecture NATIVE, hors de la wache, pour TOUT banc vitest. Ce banc recalcule EN NODE (sous la wache, sans rien assembler)
// la fermeture LOCALE des imports de vite.config.js, nom testé AVANT chaque accès au disque, et exige : 0 nom de paie, 0 import
// calculé, 0 import relatif non résolu. Racine visée : FERMETURE_WURZEL (worktree détaché) ou, par défaut, ce dépôt.
// Contre-épreuves sur des configs synthétiques (dossier temporaire du système) : paie → ROUGE ; import calculé → ROUGE.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { fermetureLokal, verdikt, istPaieName } from "../../../scripts/gardes-t6-1219/fermeture.mjs";

const DEPOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const ZIEL = path.resolve(process.env.FERMETURE_WURZEL || DEPOT);

function synthetisch(dateien, f) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "gardes-t6-r9-"));
  const angelegt = [];
  try {
    for (const [rel, text] of Object.entries(dateien)) {
      if (istPaieName(rel)) throw new Error("une contre-épreuve n'écrit jamais de fichier au nom de paie : " + rel);
      const p = path.join(tmp, rel); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, text); angelegt.push(p);
    }
    return f(tmp);
  } finally {
    for (const p of angelegt.reverse()) fs.unlinkSync(p);
    for (const d of [...new Set(angelegt.map((p) => path.dirname(p)))].sort((a, b) => b.length - a.length)) if (d !== tmp) try { fs.rmdirSync(d); } catch { /* parent commun */ }
    fs.rmdirSync(tmp);
  }
}

describe("R9 — fermeture locale de vite.config.js", () => {
  it(`fermeture de ${path.basename(ZIEL)}/vite.config.js : 0 paie, 0 import calculé`, () => {
    const einstieg = path.join(ZIEL, "vite.config.js");
    expect(istPaieName(einstieg)).toBe(false);
    const erg = fermetureLokal(einstieg, { wurzel: ZIEL });
    const v = verdikt(erg);
    console.log(`[R9] racine ${ZIEL} : ${erg.dateien.length} fichiers locaux, ${erg.paie.length} paie, ${erg.berechnet.length} calculé(s), ${erg.unaufgeloest.length} non résolu(s)\n[R9] fichiers : ${erg.dateien.join(", ")}\n[R9] paquets externes (non lus) : ${erg.extern.join(", ")}\n[R9] new URL(…, import.meta.url) (non importés) : ${erg.urls.map((u) => `${u.datei}:${u.zeile} ${u.spez}`).join(", ") || "0 trouvé"}\n[R9] ${v.grund}`);
    if (process.env.FERMETURE_BERICHT && !istPaieName(process.env.FERMETURE_BERICHT)) fs.writeFileSync(process.env.FERMETURE_BERICHT, JSON.stringify({ ziel: ZIEL, verdikt: v.grund, ...erg }, null, 1) + "\n");   // relevé pour la note (chemin choisi par le lanceur)
    expect(v.gruen, v.grund).toBe(true);
    expect(erg.dateien[0]).toBe("vite.config.js");
  });

  it("TÉMOIN : config synthétique propre (chaîne, index, json, paquets) → VERT, fermeture exacte", () => {
    synthetisch({
      "vite.config.js": 'import { defineConfig } from "vite";\nimport fs from "node:fs";\nimport { a } from "./lib/a";\nexport default defineConfig({});\n',
      "lib/a.mjs": 'export { b } from "./b";\nimport d from "../daten.json" with { type: "json" };\nexport const a = async () => import("./c.mjs");\n',
      "lib/b/index.js": "export const b = 1;\n",
      "lib/c.mjs": "export const c = require(\"./b/index.js\");\n",
      "daten.json": "{}\n",
    }, (tmp) => {
      const erg = fermetureLokal(path.join(tmp, "vite.config.js"), { wurzel: tmp });
      expect(verdikt(erg).gruen, verdikt(erg).grund).toBe(true);
      expect(erg.dateien.sort()).toEqual(["daten.json", "lib/a.mjs", "lib/b/index.js", "lib/c.mjs", "vite.config.js"]);
      expect(erg.extern).toEqual(["node:fs", "vite"]);
    });
  });

  it("CONTRE-ÉPREUVE paie : la config atteint un nom de paie (direct, par une chaîne, sans « lohn » dans le nom) → ROUGE", () => {
    const faelle = [
      { "vite.config.js": 'import { x } from "./lohnRechner.js";\nexport default {};\n' },
      { "vite.config.js": 'import "./lib/a.mjs";\n', "lib/a.mjs": 'export * from "./tief/LohnSicht";\n' },
      { "vite.config.js": 'const m = await import("./src/lib/woche.js");\n' },
      { "vite.config.js": 'import "./x.mjs";\n', "x.mjs": 'export { AbwesenheitenView } from "./ui/AbwesenheitenView.jsx";\n' },
    ];
    for (const fall of faelle) synthetisch(fall, (tmp) => {
      const erg = fermetureLokal(path.join(tmp, "vite.config.js"), { wurzel: tmp });
      const v = verdikt(erg);
      expect(v.gruen, JSON.stringify(Object.keys(fall))).toBe(false);
      expect(v.grund).toMatch(/^ROUGE \(paie\)/);
    });
  });

  it("CONTRE-ÉPREUVE import calculé : chaîne non littérale, import.meta.glob, require non littéral, « # » → ROUGE NON PROUVÉ", () => {
    const faelle = [
      'const n = "a";\nconst m = await import("./" + n + ".mjs");\nexport default {};\n',
      "const t = `./${process.env.X}.js`;\nawait import(t);\n",
      'const alle = import.meta.glob("./scripts/*.mjs");\n',
      'const r = require(process.env.CFG);\n',
      'import x from "#intern";\n',
    ];
    for (const text of faelle) synthetisch({ "vite.config.js": text }, (tmp) => {
      const v = verdikt(fermetureLokal(path.join(tmp, "vite.config.js"), { wurzel: tmp }));
      expect(v.gruen, text).toBe(false);
      expect(v.grund).toMatch(/NON PROUVÉ \(import calculé\)/);
    });
  });
});
