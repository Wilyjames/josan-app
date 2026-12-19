// K-GARDES-T6 (19.12, C3) — R1 de K-REVUE-5 : les scripts de scripts/css-feinschliff-1219/ qui pilotaient l'app SERVIE (vite dev
// 127.0.0.1:5199 + Chromium) sont HORS SERVICE : AUCUN import statique (il s'exécuterait avant le corps), process.exit(2) en
// PREMIÈRE instruction. Le NOM de chaque fichier est testé AVANT sa lecture. Contre-épreuves sur des copies synthétiques (dossier
// temporaire du système) : un import statique de vite en tête, en fin de fichier, ou une instruction avant la sortie → ROUGE.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { horsServicePruefen, istPaieName } from "../../../scripts/gardes-t6-1219/fermeture.mjs";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const ORDNER = "scripts/css-feinschliff-1219";
// Liste FERMÉE : chaque script qui pilotait l'app servie (chromium + 127.0.0.1:5199).
const HORS_SERVICE = ["aufnahme.mjs", "befund.mjs", "portee.mjs", "_entdecken.mjs", "jinventar.mjs"];
// Restent en service, avec la raison (aucun serveur, aucun navigateur) :
const BLEIBEN = {
  "karte.mjs": "carte de clés : lit un .txt du dépôt et importe scripts/visuel-v2-1219/pakete.mjs ; ni serveur ni navigateur",
  "tabelle.mjs": "tableau Markdown de JSON déjà écrits ; ni serveur ni navigateur",
  "wache.mjs": "la garde fs elle-même ; ni serveur ni navigateur",
};
const lesen = (rel) => {
  if (istPaieName(rel)) throw new Error(`nom de paie refusé avant lecture : ${rel}`);
  return fs.readFileSync(path.join(WURZEL, rel), "utf8");
};
const ANZEICHEN_SERVEUR = /playwright|chromium|createServer|127\.0\.0\.1:5199|from\s*["']vite["']|import\(\s*["']vite["']\s*\)/;

describe("R1 — scripts css-feinschliff-1219 HORS SERVICE", () => {
  for (const name of HORS_SERVICE) {
    it(`${name} : 0 import statique, process.exit(2) en 1re instruction`, () => {
      const r = horsServicePruefen(lesen(`${ORDNER}/${name}`), name);
      expect(r.ok, r.grund).toBe(true);
    });
  }

  it("le dossier n'a AUCUN autre script qui pilote l'app servie (karte, tabelle, wache restent : raison écrite)", () => {
    const namen = fs.readdirSync(path.join(WURZEL, ORDNER)).filter((n) => n.endsWith(".mjs")).sort();   // dossier neutre : des NOMS
    const rest = namen.filter((n) => !HORS_SERVICE.includes(n));
    expect(rest.sort()).toEqual(Object.keys(BLEIBEN).sort());
    for (const n of rest) expect(ANZEICHEN_SERVEUR.test(lesen(`${ORDNER}/${n}`)), `${n} : ${BLEIBEN[n]}`).toBe(false);
    for (const n of HORS_SERVICE) expect(namen).toContain(n);
  });

  it("CONTRE-ÉPREUVES : copies synthétiques (import statique de vite en tête, en fin, instruction avant la sortie) → ROUGE", () => {
    const echt = lesen(`${ORDNER}/aufnahme.mjs`);
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "gardes-t6-r1-"));
    try {
      const faelle = {
        "vite-en-tete.mjs": echt.replace(/^(#![^\n]*\n)/, '$1import { createServer } from "vite";\n'),
        "vite-sans-shebang.mjs": `import { createServer } from "vite";\n${echt.replace(/^#![^\n]*\n/, "")}`,
        "illisible.mjs": `import "vite";\n${echt}`,
        "vite-en-fin.mjs": `${echt}\nimport { createServer } from "vite";\n`,
        "reexport.mjs": `${echt}\nexport { chromium } from "playwright";\n`,
        "message-avant.mjs": echt.replace("process.exit(2);", 'console.error("hors service");\nprocess.exit(2);'),
        "exit-1.mjs": echt.replace("process.exit(2);", "process.exit(1);"),
      };
      for (const [n, text] of Object.entries(faelle)) {
        const f = path.join(tmp, n); fs.writeFileSync(f, text);
        const r = horsServicePruefen(fs.readFileSync(f, "utf8"), n);
        expect(r.ok, `${n} devait être ROUGE`).toBe(false);
        if (/^(vite-|reexport)/.test(n)) expect(r.grund, n).toMatch(/import\(s\) statique/);   // ROUGE pour la BONNE raison
        if (/^(message-avant|exit-1)/.test(n)) expect(r.grund, n).toMatch(/1re instruction/);
      }
      // témoin : la copie exacte reste VERTE
      fs.writeFileSync(path.join(tmp, "temoin.mjs"), echt);
      expect(horsServicePruefen(fs.readFileSync(path.join(tmp, "temoin.mjs"), "utf8"), "temoin.mjs").ok).toBe(true);
    } finally {
      for (const n of fs.readdirSync(tmp)) fs.unlinkSync(path.join(tmp, n));
      fs.rmdirSync(tmp);
    }
  });
});
