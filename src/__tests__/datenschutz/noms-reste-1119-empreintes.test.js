// ============================================================
//  19.11.2026 · NOMS-reste (M3.lots) — TROIS ANCIENS NOMS DE DÉMO.
//
//  NOMS-démo a donné aux personnes du monde de démo des noms fictifs
//  stables ; trois anciens noms restaient dans la prod.
//  Remplacés ici dans le banc p48 (même correspondance que NOMS-démo).
//  src/diagnose/seiten-abdeckung.json n'est PAS retouché : c'est la
//  dérivation des preuves BEWEIS (garde seiten-abdeckung, ERZEUGEN=1) ;
//  ses noms viennent de ces preuves et partiront avec elles.
//  Ce banc échoue si l'un d'eux revient dans ces fichiers. Il ne cite
//  jamais un nom : il compare l'empreinte sha256 (minuscules) de chaque
//  forme « Prénom Nom » trouvée à trois empreintes connues.
// ============================================================
import { describe, expect, it } from "vitest";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const RACINE = resolve(__dirname, "../../..");
const EMPREINTES = new Set([
  "cfd8d657a398a127528c3ff32d0d4277a5ab0a985afc8dd791f0c5020e917eb9",
  "5aa09e4607ad7606b78f4cad6c848f35862d95f0b031977742600417553ac2d5",
  "1b313b31b9630245e3cc20efec7d6ee657663335826c4c7c491908dd43119b8c",
]);
const FICHIERS = [
  "src/modules/bestaetigung/__tests__/p48-abwesenheit-zukunft-abgelehnt.test.js",
];
const FORME = /[A-ZÀ-Þ][a-zà-ÿß'’-]+ [A-ZÀ-Þ][a-zà-ÿß'’-]+/g;
const empreinte = (n) => createHash("sha256").update(n.toLowerCase()).digest("hex");

describe("NOMS-reste 1119 · aucun des trois anciens noms de démo ne revient", () => {
  for (const f of FICHIERS) {
    it(f, () => {
      const texte = readFileSync(resolve(RACINE, f), "utf8");
      const touches = (texte.match(FORME) || []).filter((n) => EMPREINTES.has(empreinte(n))).length;
      expect(touches, "occurrences d'un ancien nom (empreinte connue)").toBe(0);
    });
  }
});
