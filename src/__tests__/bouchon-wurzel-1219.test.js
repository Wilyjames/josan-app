// K-SERVEUR-BOUCHON — D3 (K-REVUE-3 analyse n°60, COORD3 00:07Z / 00:08Z) : identifiant du bouchon pour un spécifieur ABSOLU.
// Un import(variable) donne à vite un spécifieur relatif à la RACINE (« /src/… », importeur <racine>/index.html). Avant D3, la l.89
// de scripts/paie-garde.vite.mjs en faisait un chemin à la racine du DISQUE : l'identifiant ne retrouvait plus les clés de l'index
// (<racine>/src/…) et le bouchon sortait VIDE (aucun export nommé).
// Ce banc travaille AU NIVEAU DU PLUGIN (resolveId puis load appelés directement) : AUCUN serveur, aucun pré-assemblage.
//  ① « /src/… » (relatif à la racine) → identifiant <racine>/src/…, exports nommés présents, this.resolve jamais appelé, aucune lecture ;
//  ② « <racine>/src/… » (absolu du disque, déjà sous la racine) → MÊME identifiant (jamais joint une 2e fois), mêmes exports ;
//  ③ témoins : un module non-paie absolu → rien ; un chemin hors racine sans paie → rien ;
//  ④ contre-épreuve : la l.89 d'AVANT (copie du plugin, BLOC-D3 remplacé par cette ligne exacte, import de la garde rendu absolu)
//     → identifiant à la racine du disque et bouchon sans exports nommés → ROUGE.
// Racine SYNTHÉTIQUE (dossier temporaire du système, nom neutre) : un importeur non-paie src/a.js nomme un module de paie qui n'est
// JAMAIS créé (nom construit, « paie-1 ») ; l'index lit seulement src/a.js. Les fichiers créés sont effacés.
import { describe, it, expect, afterAll } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { istPaie } from "../../scripts/paie-garde.mjs";
import { paieBouchonVite } from "../../scripts/paie-garde.vite.mjs";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const PREFIX = "\0paie-bouchon:";
const PAIE1 = "x" + ["Lo", "hn"].join("") + "Synth1219.js";   // « paie-1 » : nom de paie, fichier JAMAIS créé
const ALT = "        const gefuegt = spez.startsWith(\".\") || path.isAbsolute(spez) ? path.resolve(path.dirname(von), spez) : null;";   // la l.89 d'avant, texte exact
const DIRS = [];
afterAll(() => { for (const d of DIRS.splice(0)) if (path.dirname(d) === os.tmpdir() && path.basename(d).startsWith("bouchon-wurzel-1219-") && !/lohn/i.test(d)) fs.rmSync(d, { recursive: true, force: true }); });

function racine() {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), "bouchon-wurzel-1219-")); DIRS.push(d);
  expect(/lohn/i.test(d)).toBe(false);
  fs.mkdirSync(path.join(d, "src"));
  fs.writeFileSync(path.join(d, "src", "a.js"), `import { betragSynth, ZEILEN_SYNTH } from "./lib/${PAIE1}";\nexport const n = [betragSynth, ZEILEN_SYNTH];\n`);
  return d;
}
/** resolveId comme vite pour import(variable) : importeur <racine>/index.html ; this.resolve compté (ne doit pas servir). */
async function ruf(pl, wurzel, spez) {
  pl.configResolved({ root: wurzel });
  let aufgeloest = 0;
  const id = await pl.resolveId.call({ environment: { name: "client" }, resolve: async () => { aufgeloest++; return null; } }, spez, path.join(wurzel, "index.html"), {});
  return { id, aufgeloest };
}
/** Copie du plugin où BLOC-D3 (marqueurs trouvés 1 fois) est remplacé par la ligne d'avant ; import de la garde rendu absolu. */
async function mutantAlt() {
  const quelle = fs.readFileSync(path.join(WURZEL, "scripts/paie-garde.vite.mjs"), "utf8");
  const anf = "        // BLOC-D3 début", ende = "// BLOC-D3 fin";
  expect(quelle.split(anf).length - 1).toBe(1); expect(quelle.split(ende).length - 1).toBe(1);
  let t = quelle.slice(0, quelle.indexOf(anf)) + ALT + quelle.slice(quelle.indexOf(ende) + ende.length);
  const imp = 'from "./paie-garde.mjs"'; expect(t.split(imp).length - 1).toBe(1);
  t = t.replace(imp, `from ${JSON.stringify(pathToFileURL(path.join(WURZEL, "scripts/paie-garde.mjs")).href)}`);
  const d = fs.mkdtempSync(path.join(os.tmpdir(), "bouchon-wurzel-1219-")); DIRS.push(d);
  const f = path.join(d, "mutant-alt.mjs"); fs.writeFileSync(f, t);
  return import(/* @vite-ignore */ pathToFileURL(f).href);
}

describe("D3 — bouchon d'un import(variable) au spécifieur absolu : identifiant sous la racine, exports nommés (plugin seul, aucun serveur)", () => {
  it("préalable : le nom synthétique est de la paie pour la garde (par le nom seul), jamais créé", () => {
    expect(istPaie(path.join(os.tmpdir(), "src", "lib", PAIE1))).toBe(true);
  });

  it("① « /src/… » relatif à la racine → <racine>/src/…, exports nommés présents, sans this.resolve ; ② « <racine>/src/… » → même identifiant", async () => {
    const w = racine(); const ziel = path.join(w, "src", "lib", PAIE1);
    const pl = paieBouchonVite({ wurzel: w });
    for (const spez of [`/src/lib/${PAIE1}`, ziel]) {
      const { id, aufgeloest } = await ruf(pl, w, spez);
      expect(id, spez).toBe(PREFIX + ziel);   // jamais <racine><racine>/src/…, jamais /src/… à la racine du disque
      expect(aufgeloest).toBe(0);
      const code = pl.load(id);
      expect(code).toMatch(/export const betragSynth = /);
      expect(code).toMatch(/export const ZEILEN_SYNTH = Object\.freeze\(\[\]\);/);
    }
    expect(fs.existsSync(path.join(w, "src", "lib"))).toBe(false);   // le module de paie n'existe pas : rien n'a pu être lu
  });

  it("③ témoins : un module NON-paie absolu → pas de bouchon ; un chemin du disque hors racine sans paie → pas de bouchon", async () => {
    const w = racine(); const pl = paieBouchonVite({ wurzel: w });
    expect((await ruf(pl, w, "/src/a.js")).id).toBe(null);
    expect((await ruf(pl, w, path.join(os.tmpdir(), "neutre-1219.js"))).id).toBe(null);
  });

  it("④ contre-épreuve : la l.89 d'AVANT → identifiant à la racine du disque, bouchon SANS exports nommés → ROUGE", async () => {
    const w = racine(); const ziel = path.join(w, "src", "lib", PAIE1);
    const { paieBouchonVite: alt } = await mutantAlt();
    const pl = alt({ wurzel: w });
    const { id } = await ruf(pl, w, `/src/lib/${PAIE1}`);
    expect(id).toBe(PREFIX + `/src/lib/${PAIE1}`);
    const code = pl.load(id);
    expect(code).not.toMatch(/export const betragSynth = /);
    expect(() => { expect(id).toBe(PREFIX + ziel); expect(code).toMatch(/export const betragSynth = /); }).toThrow();
    // le chemin déjà sous la racine passait aussi avant : la contre-épreuve porte sur « /src/… »
    expect((await ruf(pl, w, ziel)).id).toBe(PREFIX + ziel);
  });
});
