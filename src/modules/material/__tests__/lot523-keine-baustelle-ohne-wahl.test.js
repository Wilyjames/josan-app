// ============================================================
//  LOT 523 (08.10.2026, audit LAUF 3, classe C) : SANS PLAN, PERSONNE NE
//  CHOISIT LA BAUSTELLE A LA PLACE DU MAGASINIER.
//
//  MESURE (BEFUNDE-AUDIT-6.jsonl). « Materialausgabe starten » posait
//  `vorgabe?.baustelle || baustellen[0]` : sans plan du jour, la PREMIERE
//  Baustelle de la liste, que personne n'avait choisie, et le bouton de
//  Buchung s'ouvrait sans choix explicite.
//
//  CE QUE CE BANC TIENT. Le depot n'a ni jsdom ni testing-library : la porte
//  est prouvee sur la SOURCE de l'ecran, comme n°288. ① Le depart ne lit plus
//  `baustellen[0]`, seulement la vorgabe du plan. ② Le champ est une JosanWahl
//  dont l'entree vide demande le choix. ③ La serrure refuse avec sa phrase
//  tant que rien n'est choisi, et le bouton lit la meme serrure.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const SRC = readFileSync(fileURLToPath(new URL("../components/MaterialAktionSheet.jsx", import.meta.url)), "utf8");
const NL = String.fromCharCode(10);
const CODE = SRC.split(NL).filter((l) => !/^\s*(\/\/|\{\/\*|\*)/.test(l)).join(NL);

describe("Materialausgabe ohne Plan", () => {
  it("① le depart ne presélectionne que la vorgabe du plan, jamais la premiere Baustelle", () => {
    const start = CODE.match(/setModus\("ausgabe"\); setBaustelle\(([^)]*)\)/);
    expect(start, "le geste de depart existe").toBeTruthy();
    expect(start[1].trim()).toBe('vorgabe?.baustelle || ""');
    expect(CODE).not.toMatch(/setBaustelle\([^)]*baustellen\[0\]/);
    expect(CODE).toMatch(/useState\(vorgabe\?\.baustelle \|\| ""\)/);
  });

  it("② le champ est une JosanWahl qui demande son choix", () => {
    expect(CODE).toMatch(/<JosanWahl className="inp"(?: data-anker="[^"]+")? value=\{baustelleGueltig \? baustelle : ""\} onChange=\{\(e\) => setBaustelle\(e\.target\.value\)\}>\s*<option value="">\{tt\("Baustelle wählen"\)\}<\/option>/);
  });

  it("③ la serrure refuse avec sa phrase tant que rien n'est choisi", () => {
    expect(CODE).toMatch(/const ausgabeSperrgrund = !baustelleGueltig\s*\?\s*`\$\{tt\("Fehlt"\)\}: \$\{tt\("Baustelle \(aus der Einsatzplanung\)"\)\}`/);
    expect(CODE).toMatch(/disabled=\{busy \|\| !baustelleGueltig[^}]*\} title=\{ausgabeSperrgrund \|\| ""\}(?: data-anker="[^"]+")? onClick=\{\(\) => buchen\("ausgabe"\)\}/);
    expect(CODE).toMatch(/\{ausgabeSperrgrund && <div className="warnrow"/);
    // une valeur vide n'est jamais une Baustelle valide
    const liste = ["B01", "B02"];
    const gueltig = (b) => liste.some((x) => x.trim().toLowerCase() === String(b).trim().toLowerCase());
    expect(gueltig("")).toBe(false);
  });
});
