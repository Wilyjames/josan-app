// ============================================================
//  K3-FIX-CHECKLISTE-TEXTE · Audit 14 (30.10.2026) — M4, K1, K2.
//
//  Ce que l'écran de la Checkliste DIT au lecteur, et rien d'autre : les
//  chaînes du code (littéraux, gabarits, texte JSX), jamais les commentaires.
//  Les jetons viennent d'espree, le lexique du linter : un `//` dans une
//  chaîne n'est pas un commentaire, un « » dans un commentaire n'est pas un
//  texte.
//
//  M4 · Le hint « IST bleibt leer … (Update 12), den es noch nicht gibt » se
//       montrait toujours, même à côté des valeurs IST que R34 remplit. Il ne
//       se dit plus que si une ligne reste sans IST, et sans « Update 12 ».
//  K1 · Les guillemets français « … » dans un texte allemand → „…“.
//  K2 · « das DOCX (eine Seite) wird nicht gefolgt » et « Das Feld « ap » des
//       Plans » : langue de développeur. Phrases de métier.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect } from "vitest";
import * as espree from "espree";
import { CHECKLISTE_VERSIONSKONFLIKT } from "../../../lib/checkliste.js";

const SRC = path.join(process.cwd(), "src");
const JSX_PFAD = "modules/projekte/components/Checkliste.jsx";
const LOGIK_PFAD = "lib/checkliste.js";
const JSX = fs.readFileSync(path.join(SRC, JSX_PFAD), "utf8");

/** Les textes d'un fichier : chaînes, gabarits et texte JSX — sans commentaires. */
function texte(rel) {
  const quelle = fs.readFileSync(path.join(SRC, rel), "utf8");
  return espree.tokenize(quelle, { ecmaVersion: "latest", sourceType: "module", ecmaFeatures: { jsx: true } })
    .filter((t) => t.type === "String" || t.type === "Template" || t.type === "JSXText")
    .map((t) => t.value);
}

describe("K3 · Checkliste — Nutzertexte (Audit 14)", () => {
  it("14-K1 · kein französisches Anführungszeichen in einem Nutzertext", () => {
    for (const rel of [JSX_PFAD, LOGIK_PFAD]) {
      const fremd = texte(rel).filter((s) => /[«»]/.test(s));
      expect(fremd, `${rel} : « » statt „…“`).toEqual([]);
    }
  });

  it("14-K2 · keine Entwickler- oder Datenfeld-Sprache", () => {
    for (const rel of [JSX_PFAD, LOGIK_PFAD]) {
      const alle = texte(rel);
      expect(alle.filter((s) => /wird nicht gefolgt/.test(s)), rel).toEqual([]);
      expect(alle.filter((s) => /Feld .ap. des Plans/.test(s)), rel).toEqual([]);
    }
    expect(CHECKLISTE_VERSIONSKONFLIKT).not.toMatch(/DOCX/);
    expect(CHECKLISTE_VERSIONSKONFLIKT).toContain("Maßgeblich ist das leere PDF");
  });

  it("14-M4 · kein „Update 12“ und kein „den es noch nicht gibt“ am Schirm", () => {
    for (const rel of [JSX_PFAD, LOGIK_PFAD]) {
      const alle = texte(rel);
      expect(alle.filter((s) => /Update 12/i.test(s)), rel).toEqual([]);
      expect(alle.filter((s) => /den es noch nicht gibt/.test(s)), rel).toEqual([]);
    }
  });

  it("14-M4 · der IST-Hinweis erscheint nur, wenn eine Zeile ohne IST bleibt", () => {
    // La condition est celle de la liste « zu ergänzen » : une ligne sans IST
    // y entre avec le motif `ist`, une feuille complète n'en a pas.
    expect(JSX).toMatch(/const istOffen = entwurf\.zuErgaenzen\.some\(\(z\) => z\.feld === "ist"\);/);
    const hinweis = JSX.indexOf("Für dieses Material ist noch kein bestätigter Verbrauch erfasst.");
    expect(hinweis, "le hint dit ce qui manque").toBeGreaterThan(0);
    const garde = JSX.lastIndexOf("{istOffen && (", hinweis);
    expect(garde, "le hint est gardé par istOffen").toBeGreaterThan(0);
    expect(hinweis - garde, "la garde est celle du hint, pas d'un bloc voisin").toBeLessThan(200);
  });
});
