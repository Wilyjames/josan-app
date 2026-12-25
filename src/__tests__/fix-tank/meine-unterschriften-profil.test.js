// FIX-TANK · inventaire n°26 — « Meine Unterschriften » est une carte du Profil palette, AVANT le pied (« Abmelden »), et au bureau
// en bas de la colonne de gauche ; avant, App.jsx la montait APRÈS ProfilMaquette (donc après Abmelden), en .sec ✍ d'un autre style,
// seule en pleine largeur à 1440. Le montage reste celui que q6 exige mot pour mot ; il est passé à ProfilMaquette (unterschriften).
// Mesure navigateur (palette) : 390 → dans .mx-prof-page, avant .mx-prof-foot, une seule fois ; 1440 → colonnes 2318 / 2321 px.
// Mutants : montage aussi gardé dehors (deux cartes) → ROUGE ; carte après le pied → ROUGE ; absente des colonnes du bureau → ROUGE.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { BUERO_SPALTEN, HOEHEN_1440 } from "../../modules/ma-profil/spalten.js";
const lies = (p) => readFileSync(fileURLToPath(new URL("../../" + p, import.meta.url)), "utf8");
const APP = lies("legacy/App.jsx"), PM = lies("modules/ma-profil/ProfilMaquette.jsx"), STIL = lies("modules/ma-profil/profilStil.js");
const MU = '{tab==="profil"&&<MeineUnterschriften dokumente={maDokumente} person={maUnterschreiber} psaq={psaq} weeks={data.weeks} onOeffnen={(id)=>{setMaDokId(id);setTab("heute");}}/>}';

const app = (q) => q.includes("unterschriften={<>" + MU + "</>}/>}") && q.includes("{!MQ_PROFIL&&<>" + MU + "</>}") && q.split(MU).length - 1 === 2;
const profil = (q) => /, unterschriften = null(?:, antraege = null)?\}\) \{/.test(q) && /B = \[sFz, sUnterk, sFg, sUnters\];/.test(q)
  && /\{A\}\{B\}\{fuss\}/.test(q) && /"pf-unters": sUnters, fuss \};/.test(q);
const spalten = (sp) => sp[0].includes("pf-unters") && !sp[1].includes("pf-unters") && HOEHEN_1440["pf-unters"] > 0;
const haut = (q) => /\.maapp \.macontent\.macontent \.mx-prof-unters>\.sec\{margin:0;background:var\(--flaeche\);border-radius:var\(--mx-r\)/.test(q)
  && /\.mx-prof-unters \.sec-h::after\{display:none\}/.test(q);

describe("n°26 · Meine Unterschriften, carte du Profil", () => {
  it("App.jsx passe le montage exigé par q6 à ProfilMaquette, et ne le monte dehors que sans le Profil palette", () => { expect(app(APP)).toBe(true); });
  it("ProfilMaquette la range avant le pied ; au bureau, colonne de gauche, hauteur mesurée", () => { expect(profil(PM)).toBe(true); expect(spalten(BUERO_SPALTEN)).toBe(true); });
  it("peau de carte de section (surface, rayon, sans filet ✍)", () => { expect(haut(STIL)).toBe(true); });
  it("Mutant : le montage aussi gardé dehors → ROUGE (deux cartes, dont une après Abmelden)", () => {
    const mut = APP.replace("{!MQ_PROFIL&&<>" + MU + "</>}", MU);
    expect(mut).not.toBe(APP); expect(app(mut)).toBe(false);
  });
  it("Mutant : carte après le pied → ROUGE", () => {
    const mut = PM.replace("B = [sFz, sUnterk, sFg, sUnters];", "B = [sFz, sUnterk, sFg];").replace("{A}{B}{fuss}", "{A}{B}{fuss}{sUnters}");
    expect(mut).not.toBe(PM); expect(profil(mut)).toBe(false);
  });
  it("Mutant : absente des colonnes du bureau → ROUGE", () => {
    expect(spalten([BUERO_SPALTEN[0].filter((x) => x !== "pf-unters"), BUERO_SPALTEN[1]])).toBe(false);
  });
});
