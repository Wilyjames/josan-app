// ============================================================
//  l-revue-b (11.11.2026) · n°57 — UN RÔLE DE FICHIER QUE LE REGISTRE NE
//  CONNAÎT PAS DEVENAIT « ORIGINAL » — le fichier qui PROUVE la pièce.
//
//  L'en-tête de `register.js` écrit sa loi en toutes lettres : « un rôle ou une
//  nature d'objet que ce fichier ne connaît pas est REFUSÉ par son nom au lieu
//  d'être rangé en silence », et « `null` veut dire inconnu ». `normZeiger`
//  s'y tient (`rolle: ZEIGER_ROLLEN.includes(rolle) ? rolle : null`).
//  `normDatei` faisait l'inverse — et pas vers un vide : vers l'ORIGINAL.
//
//  CE QUE ÇA COÛTE. Le rôle dit lequel des fichiers d'une version prouve la
//  prestation : le Nachweis-Paket et les écrans lisent `original`, `ausgabe`,
//  `rueckgabe`, `vorschau`. Un scan de retour (`rueckgabe_scan`) ou un aperçu
//  passait donc pour l'original de la pièce.
//
//  DEUX CHOSES. ① les quatre rôles de la maison sont en minuscules : la casse
//  se plie avant le jugement, donc « Rueckgabe » EST le rôle qu'il dit être
//  (la règle des noms de la maison, n°321). ② ce qui reste inconnu rend
//  `null` — inconnu, jamais promu original.
// ============================================================
import { describe, it, expect } from "vitest";
import { normDatei, DATEI_ROLLEN } from "../register.js";

const r = (rolle) => normDatei({ dateiId: "f-1", rolle, format: "pdf", groesse: 12 }).rolle;

describe("n°57 · le rôle d'un fichier du registre", () => {
  it("① LE DÉFAUT — un rôle inconnu n'est plus promu « original »", () => {
    expect(r("rueckgabe_scan")).toBe(null);      // ← rouge avant : "original"
    expect(r("beiblatt")).toBe(null);            // ← rouge avant : "original"
    expect(r("ORIGINALE")).toBe(null);           // ← rouge avant : "original" (ce n'est pas un rôle de la maison)
  });

  it("② LA CASSE SE PLIE — « Rueckgabe » est le rôle qu'il dit être", () => {
    expect(r("Rueckgabe")).toBe("rueckgabe");    // ← rouge avant : "original"
    expect(r("AUSGABE")).toBe("ausgabe");        // ← rouge avant : "original"
    expect(r(" Vorschau ")).toBe("vorschau");    // ← rouge avant : "original"
  });

  it("③ témoin — les quatre rôles de la maison passent tels quels", () => {
    for (const x of DATEI_ROLLEN) expect(r(x), x).toBe(x);
    expect(DATEI_ROLLEN).toEqual(["original", "ausgabe", "rueckgabe", "vorschau"]);
  });

  it("④ témoin — un rôle ABSENT reste « original » : une pièce qui n'en dit rien est son propre original", () => {
    expect(normDatei({ dateiId: "f-1" }).rolle).toBe("original");
    expect(r("")).toBe("original");
    expect(r(null)).toBe("original");
  });

  it("⑤ témoin — le reste de la forme normale ne bouge pas", () => {
    expect(normDatei({ dateiId: "f-9", rolle: "Rueckgabe", hash: "ab12" }))
      .toEqual({ dateiId: "f-9", rolle: "rueckgabe", format: null, groesse: null, sha256: "ab12" });
    expect(normDatei({ rolle: "original" })).toBe(null);        // sans dateiId, ce n'est pas un fichier
    expect(normDatei(null)).toBe(null);
  });
});
