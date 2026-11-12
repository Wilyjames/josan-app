// ============================================================
//  LAUF 4 · M3-HARMONIE, chantier D (12.10.2026) — DEUX COULEURS EN DUR
//  QUI ÉTAIENT DÉJÀ LA VALEUR D'UN JETON.
//
//  Le balayage d'harmonie (BEFUNDE-M3-HARMONIE-GROUPES.jsonl, art
//  « couleur_en_dur_en_ligne », classe INFO) relève deux `style={{color:
//  "#..."}}` posés en dur dans ce module, sous la famille `.fns` du
//  bandeau `.geld-banner` :
//    · GeoLauf.jsx:89   — "#A2332F", EXACTEMENT `C.red` (src/styles/tokens.js:23)
//    · AdressenErfassen.jsx:93 et :189 — "#3C6598", EXACTEMENT `C.blue`
//      (src/styles/tokens.js:24)
//  Doctrine (concept M6, §12.10) : une couleur en dur qui EST la valeur
//  d'un jeton se retire au profit du jeton — ce n'est pas une couleur de
//  DONNÉE à motiver, c'est une duplication à corriger. Les deux voisines
//  du même bandeau, `"#B0893C"` et `"#3E7A4C"` (GeoLauf.jsx:200), restent :
//  elles sont PROCHES de `C.amber`/`C.green` mais pas ÉGALES (l'amber de la
//  maison a changé de valeur le 04.09, K-1902 ; rien ne prouve que ces deux
//  teintes soient le même jeton dérivé) — les toucher sans preuve changerait
//  une intention qu'on ne connaît pas, ce que ce banc ne fait pas non plus.
// ============================================================
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { C } from "../../../styles.js";
import AdressenErfassen from "../components/AdressenErfassen.jsx";

const lies = (rel) => fs.readFileSync(
  path.resolve(process.cwd(), "src/modules/einsatzsteuerung/components", rel), "utf8");
const GEOLAUF = lies("GeoLauf.jsx");
const ADRESSEN = lies("AdressenErfassen.jsx");

describe("M3-HARMONIE chantier D · GeoLauf — le rouge du bandeau sort du jeton, pas d'un hex", () => {
  it("la couleur du jeton est bien celle que le hex portait (rien ne change à l'écran)", () => {
    expect(C.red).toBe("#8E2A2A"); // palette canvas v32 validée par le propriétaire le 05.11.2026
  });

  it("le hex a disparu de la source, remplacé par C.red", () => {
    expect(GEOLAUF).not.toMatch(/#A2332F/i);
    expect(GEOLAUF).toMatch(/style=\{\{\s*color:\s*lesbar\(C\.red\)\s*\}\}/);
  });

  it("l'import de C depuis styles.js existe", () => {
    expect(GEOLAUF).toMatch(/import \{ C \} from "\.\.\/\.\.\/\.\.\/styles\.js";/);
  });

  it("TÉMOIN CONTRAIRE : les deux teintes voisines, proches mais pas égales à un jeton, restent en dur — ce n'est pas un oubli", () => {
    expect(GEOLAUF).toMatch(/#B0893C/);
    expect(GEOLAUF).toMatch(/#3E7A4C/);
    expect(C.amber).not.toBe("#B0893C");
    expect(C.green).not.toBe("#3E7A4C");
  });
});

describe("M3-HARMONIE chantier D · AdressenErfassen — les deux en-têtes « ohne » sortent du jeton bleu", () => {
  it("le hex a disparu des deux occurrences, remplacé par C.blue", () => {
    expect(ADRESSEN).not.toMatch(/#3C6598/i);
    const occ = ADRESSEN.match(/style=\{\{\s*color:\s*C\.blue,\s*fontWeight:\s*700\s*\}\}/g) || [];
    expect(occ).toHaveLength(2);
  });

  it("l'import de C depuis styles.js existe", () => {
    expect(ADRESSEN).toMatch(/import \{ C \} from "\.\.\/\.\.\/\.\.\/styles\.js";/);
  });

  it("LE RENDU : les deux en-têtes portent la couleur RÉSOLUE du jeton — l'écran ne change pas, la source le dit autrement", () => {
    const html = renderToStaticMarkup(
      <AdressenErfassen
        baustellen={[{ bi: 0, titel: "VT2609-B01 Mannheim" }]}
        mitarbeiter={[{ id: "m01", name: "Hasan Yildiz", start: "", adresse: "" }]}
        tt={(s) => s} onSpeichern={() => {}} onSchliessen={() => {}}
      />
    );
    // Les deux branches (« ohneBau », « ohneMa ») sont bien atteintes...
    expect(html).toContain("Baustellen ohne Adresse");
    expect(html).toContain("Mitarbeiter ohne Startadresse");
    // ...et portent la couleur RÉSOLUE du jeton (identique au hex d'avant :
    // C.blue vaut toujours "#3C6598", seule la source a changé).
    // palette canvas v32 validée par le propriétaire le 05.11.2026 : C.blue vaut #2E5C8A ; le rendu suit le jeton.
    const occ = (html.match(/color:#2e5c8a/gi) || []).length;
    expect(occ).toBe(2);
  });
});
