// u-app1-d (11.11) — audit-knopf-ohne-grund (S38), part App.jsx : le bouton « Datei wählen & hochladen » du LN
// (Mitarbeiter) se grise pendant l'envoi (`lnSendet`) sans dire pourquoi. Attendu : un title tant qu'il refuse.
// Rouge sur la prod c074bf6fbd. Les trois autres boutons du même banc sont dans des modules (kraftstoff,
// material) : FAUTE à leurs propriétaires.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { quelle } from "../_quelle.js";   // T36 MaPlan (train 36) : App.jsx + écrans sortis (src/__tests__/_quelle.js)

const APP = quelle().split("\n");
const z = APP.filter((l) => l.includes('{tt("Datei wählen & hochladen")}'));

describe("u-app1-d · le bouton d'envoi du LN dit pourquoi il refuse", () => {
  it("disabled={lnSendet} porte un title tant que lnSendet", () => {
    expect(z).toHaveLength(1);
    expect(z[0]).toContain("disabled={lnSendet}");
    expect(z[0]).toMatch(/title=\{lnSendet\?tt\("[^"]+"\):""\}/);
  });
});
