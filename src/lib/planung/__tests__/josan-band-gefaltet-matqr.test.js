// ============================================================
//  27.10.2026 — Demande du propriétaire : « réduis l'encadré Josan sur
//  Material-QR ». Au téléphone, ses rappels « Material-Rückgabe ist
//  überfällig » (trois phrases, +16) prenaient tout le premier écran et
//  repoussaient « Scannen » en bas. Sur Material-QR, au téléphone en
//  portrait, la bande se plie en UNE ligne « Josan denkt mit » avec le
//  nombre de points ; un toucher l'ouvre. Au bureau, rien ne change.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { bandGefaltet, bandInDerReihe, BAND_GEFALTET } from "../dispoReihenfolge.js";

const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");

describe("La bande Josan se plie sur Material-QR, au téléphone seulement", () => {
  it("la règle : téléphone + Material-QR", () => {
    expect(BAND_GEFALTET).toEqual(["matverfolgung"]);
    expect(bandGefaltet(true, "matverfolgung")).toBe(true);
    expect(bandGefaltet(false, "matverfolgung")).toBe(false);   // bureau : en tête, ouverte
    expect(bandGefaltet(true, "material")).toBe(false);         // Material n'est pas touché
    expect(bandGefaltet(true, "plan")).toBe(false);             // le Wochenplan garde sa règle (Wortlaut 474)
    expect(bandInDerReihe(true, "plan")).toBe(false);          // r363.8 · Wortlaut 556 (Inhaber 01.11.) : la bande ne va plus dans la rangée du haut ; elle est en fin de page
  });
  it("l'hôte plie la bande de tête dans un dépliant, sans toucher son montage", () => {
    const i = APP.indexOf('<DispoFalte k="josan-kopf" telefon={bandGefaltet(telefonHoch,view)&&');
    expect(i).toBeGreaterThan(0);
    const bloc = APP.slice(i, APP.indexOf("</DispoFalte>", i));
    expect(bloc).toContain('titel={tt("Josan denkt mit")}');
    expect(bloc).toContain("{!bandUnten&&<JosanBand beifahrer={josanBeifahrer}");
    // sans phrase, pas de ligne vide : le dépliant ne se pose que s'il y a des points
    expect(bloc).toMatch(/telefon=\{bandGefaltet\(telefonHoch,view\)&&!!\(josanBeifahrer&&josanBeifahrer\.gelesen&&josanBeifahrer\.saetze&&josanBeifahrer\.saetze\.length/);
  });
});
