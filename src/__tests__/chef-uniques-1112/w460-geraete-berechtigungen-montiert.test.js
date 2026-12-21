// Wortlaut 460 (12.11, A.chef-uniques porte le patch de M2.reste-non-fait) — la liste
// « Was dieses Gerät der App erlaubt » est montée dans la carte « Benachrichtigungen »
// des deux comptes (MA et Dispo), juste après <PushOptIn/>. AUS geraet:berechtigungen :
// le composant rend null, l'écran ne change pas.
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";

const APP = fs.readFileSync(path.resolve(__dirname, "../../legacy/App.jsx"), "utf8");

describe("Wortlaut 460 · GeraeteBerechtigungen monté dans la coque", () => {
  it("① App.jsx importe GeraeteBerechtigungen depuis modules/geraet", () => {
    expect(APP).toMatch(/import GeraeteBerechtigungen from "\.\.\/modules\/geraet\/GeraeteBerechtigungen\.jsx";/);
  });
  it("② il suit <PushOptIn/> dans les deux cartes Benachrichtigungen (MA et Dispo)", () => {
    expect((APP.match(/<PushOptIn toast=\{toast\}\/><GeraeteBerechtigungen\/><\/Sec>\}/g) || []).length).toBe(2);
    expect((APP.match(/<PushOptIn toast=\{toast\}\/><\/Sec>\}/g) || []).length).toBe(0);
  });
});
