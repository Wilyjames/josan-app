// ============================================================
//  M1.ba-10 (11.11.2026) — LE VORRAT HORS LIGNE DU MA SUIT LES ÉCRANS QU'IL REND.
//
//  Wortlaut (17.07.2026) : « Mode hors-ligne (PWA) — les chantiers ferroviaires
//  sont souvent en zone blanche ; consulter le planning et préparer les Anfragen
//  sans réseau. »
//
//  Mesuré au banc local (build complet, SW actif, deux ouvertures en ligne puis
//  coupure) : les onglets Tank et Material du MA tombaient hors ligne sur
//  « Failed to fetch dynamically imported module KraftstoffEinstieg / MaterialMaEinstieg ».
//  La liste MA_FAUL (scripts/lib/ma-vorrat.mjs) datait d'avant les points
//  d'entrée maB3, les canaux d'équipe, le profil maquette et la Lage du MA.
//
//  Le banc lit le VRAI App.jsx : chaque `faul(() => import(…))` rendu dans
//  MA / MaAntraege / MaChat doit être dans MA_FAUL. Un écran faul ajouté au MA
//  sans entrer au vorrat rougit ici.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { MA_FAUL } from "../../../../scripts/lib/ma-vorrat.mjs";

const APP = fs.readFileSync(path.resolve(process.cwd(), "src/legacy/App.jsx"), "utf8");
const MA_FUNKTIONEN = ["MA", "MaAntraege", "MaChat", "MaStunden", "MaUnterkunftPanel", "MaFahrgemeinschaftPanel", "MaFahrzeugPanel"];

function faulImMa() {
  const faul = {};
  for (const m of APP.matchAll(/const ([A-Za-z0-9_]+)=faul\(\(\)=>import\("\.\.\/([^"]+)"\)/g)) faul[m[1]] = "src/" + m[2];
  const benutzt = new Set();
  for (const f of MA_FUNKTIONEN) {
    const i = APP.search(new RegExp("\\nfunction " + f + "\\("));
    expect(i, "function " + f + " introuvable dans App.jsx").toBeGreaterThan(0);
    const j = APP.indexOf("\nfunction ", i + 5);
    const koerper = APP.slice(i, j < 0 ? undefined : j);
    for (const [v, q] of Object.entries(faul)) if (new RegExp("<" + v + "[\\s/>]").test(koerper)) benutzt.add(q);
  }
  return [...benutzt].sort();
}

describe("ba-10 · vorrat hors ligne du MA complet", () => {
  it("chaque écran faul rendu par le MA est précaché", () => {
    const fehlt = faulImMa().filter((q) => !MA_FAUL.includes(q));
    expect(fehlt).toEqual([]);
  });
  it("les deux onglets mesurés en panne (Tank, Material) sont dans la liste", () => {
    expect(MA_FAUL).toContain("src/modules/maB3/KraftstoffEinstieg.jsx");
    expect(MA_FAUL).toContain("src/modules/maB3/MaterialMaEinstieg.jsx");
  });
  it("chaque entrée de la liste existe sur le disque", () => {
    for (const q of MA_FAUL) expect(fs.existsSync(path.resolve(process.cwd(), q)), q).toBe(true);
  });
});
