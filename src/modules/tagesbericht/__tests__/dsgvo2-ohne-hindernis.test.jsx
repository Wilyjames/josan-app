// ============================================================
//  TAGESBERICHT · DSGVO2 (28.11.2026) — ordre permanent de la propriétaire : « Hindernisse » ne reparaît JAMAIS dans
//  un rendu atteignable du Team (onglet Ziele, Zielgespräch). Mesuré en prod (lecture seule, 28.11) :
//  tagesbericht:modul, :ziele, :zielgespraech et :design « an » — la Hindernis-Tafel (ZieleTeam, design AN et AUS),
//  « Hindernisse je Funktion » (TagesberichteTeam, l'onglet Ziele) et « Hindernisse & Unterstützung »
//  (ZielgespraechTeile, ZielgespraecheTeam) étaient VISIBLES. Retrait de l'affichage seulement : données, lectures,
//  SQL intouchés ; la partie « Unterstützung » du protocole reste montrée.
//   ① le texte source des quatre écrans : aucun libellé « Hindernis » ;
//   ② le protocole lu (ProtokollAnsicht) : « Unterstützung », ses points, jamais « Hindernis ».
//  Le rendu de l'onglet Ziele (design AN et AUS, jauge avec cases) : ziele-ansichten ⑤.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { ProtokollAnsicht } from "../components/ZielgespraechTeile.jsx";

const K = (f) => fs.readFileSync(path.join(process.cwd(), "src/modules/tagesbericht/components", f), "utf8")
  .replace(/^\s*\/\/[^\n]*$/gm, "").replace(/\/\*[\s\S]*?\*\//g, "");

describe("DSGVO2 · jamais « Hindernisse » dans l'onglet Ziele ni le Zielgespräch", () => {
  it("① aucun libellé Hindernis dans le code des quatre écrans (hors commentaires)", () => {
    for (const f of ["ZieleTeam.jsx", "ZielgespraechTeile.jsx", "ZielgespraecheTeam.jsx", "TagesberichteTeam.jsx"]) {
      expect(K(f), f).not.toMatch(/hindernis/i);
    }
  });
  it("② le protocole : « Unterstützung » et ses points, jamais « Hindernis »", () => {
    const h = renderToStaticMarkup(<ProtokollAnsicht protokoll={{ rueckblick: [], unterstuetzung: [{ text: "Schulung Abrechnung", wer: "leitung" }], entwicklungsziele: [] }} />);
    expect(h).toContain("<h5>Unterstützung</h5>");
    expect(h).toContain("Schulung Abrechnung");
    expect(h).not.toMatch(/hindernis/i);
  });
});
