// ============================================================
//  SMART-JA09 · 12.11.2026 — LE BANC QUI DÉPEND DU PATCH App.jsx (A.chef-uniques).
//
//  « meine nächste Schicht » et « was kommt » lisent le plan que l'hôte du
//  Mitarbeiter tient déjà. L'hôte est `src/legacy/App.jsx` (fonction MA, onglet
//  Heute) : il doit passer `maWochen={data.weeks}` à son <AssistentFrage>.
//  Ce fichier est À PART (à poser en src/modules/assistent/__tests__/ma-heute-josan-app-patch.test.js AVEC le patch) : il est rouge sans le patch
//  (docs/patches/smart-ja9/App.jsx.diff, un remplacement sur une seule ligne, aucun
//  décalage), vert avec. Sans le patch, l'écran sous EIN dit « Der Wochenplan
//  ist hier nicht gelesen » au lieu d'inventer « keine Schicht ».
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");

describe("SMART-JA09 · le patch App.jsx (A.chef-uniques)", () => {
  it("l'onglet Heute du Mitarbeiter passe son plan à Josan (maWochen={data.weeks})", () => {
    const zeile = APP.split("\n").find((z) => z.includes('{tab==="heute"&&!maDokId&&<AssistentFrage'));
    expect(zeile, "le montage de l'onglet Heute").toBeTruthy();
    expect(zeile).toContain("maWochen={data.weeks}");
  });
});
