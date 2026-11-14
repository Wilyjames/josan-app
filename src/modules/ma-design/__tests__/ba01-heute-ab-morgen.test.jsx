// ============================================================
//  11.11.2026 · M1.ba-01 — vu au parcours local (banc PGlite, compte Mitarbeiter, 390 × 844, mercredi 11.11 libre) :
//  Heute disait « Ab morgen · KW 46 · 2 Schichten » alors que les deux Schichten de la semaine étaient lundi et mardi,
//  passées (« vorbei » au Plan). La carte montre la semaine EN COURS (passé compris) dès que le jour est libre ; seul le
//  dimanche libre montre la semaine qui commence demain (heute-frei.png). Le titre suit ce que la carte montre.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { WocheKarte } from "../MaHeute.jsx";

const SRC = readFileSync(new URL("../MaHeute.jsx", import.meta.url), "utf8");
const tage = [{ tag: 0, kurz: "Mo", nr: 9, schichten: [{ baustelle: "Karlsruhe Gbf" }] }, { tag: 1, kurz: "Di", nr: 10, schichten: [{ baustelle: "Karlsruhe Gbf" }] },
  { tag: 2, kurz: "Mi", nr: 11, heute: true, schichten: [] }];

describe("ba-01 · Heute : « Ab morgen » seulement quand la carte montre la semaine de demain", () => {
  it("l'hôte passe frei = naechsteWoche (dimanche libre), plus « !s0 » (tout jour libre)", () => {
    expect(SRC).toMatch(/kw=\{naechsteWoche \? \(startKw\(morgen\) \|\| kw\) : kw\} frei=\{naechsteWoche\}/);
    expect(SRC).not.toMatch(/frei=\{!s0\}/);
  });
  it("la carte dit « Diese Woche » pour la semaine en cours, « Ab morgen » pour la suivante", () => {
    expect(renderToStaticMarkup(<WocheKarte tage={tage} kw="KW 46" frei={false} />)).toContain("Diese Woche");
    expect(renderToStaticMarkup(<WocheKarte tage={tage} kw="KW 47" frei />)).toContain("Ab morgen");
  });
});
