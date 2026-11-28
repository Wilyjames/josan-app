// ============================================================
//  TAGESBERICHT · DSGVO2 (28.11.2026) — ordre permanent de la propriétaire : « Hindernisse » ne reparaît JAMAIS dans
//  un rendu atteignable du Team (onglet Ziele, Zielgespräch). Mesuré en prod (lecture seule, 28.11) :
//  tagesbericht:modul, :ziele, :zielgespraech et :design « an » — la Hindernis-Tafel (ZieleTeam, design AN et AUS),
//  « Hindernisse je Funktion » (TagesberichteTeam, l'onglet Ziele) et « Hindernisse & Unterstützung »
//  (ZielgespraechTeile, ZielgespraecheTeam) étaient VISIBLES. Retrait de l'affichage seulement : données, lectures,
//  SQL intouchés ; la partie « Unterstützung » du protocole reste montrée.
//   ① le texte source des quatre écrans : aucun libellé « Hindernis » ;
//   ② le protocole lu (ProtokollAnsicht) : « Unterstützung », ses points, jamais « Hindernis » ;
//   ③ ThemaKarte sous Kompakt (clé tagesbericht:kompakt « an » en prod ; éditeur, lecture, carte repliée ; design AN et
//      AUS) : ni le libellé « Zielbezug & Hindernisse », ni
//      l'aperçu « Zielbezug: », ni le texte déjà écrit (51 en prod, intacts en base) ; l'Auskunft les rend toujours :
//      meine-daten.test.jsx (DSGVO2).
//  Le rendu de l'onglet Ziele (design AN et AUS, jauge avec cases) : ziele-ansichten ⑤.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { ProtokollAnsicht } from "../components/ZielgespraechTeile.jsx";
import ThemaKarte from "../components/ThemaKarte.jsx";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";

const K = (f) => fs.readFileSync(path.join(process.cwd(), "src/modules/tagesbericht/components", f), "utf8")
  .replace(/^\s*\/\/[^\n]*$/gm, "").replace(/\/\*[\s\S]*?\*\//g, "");

describe("DSGVO2 · jamais « Hindernisse » dans l'onglet Ziele ni le Zielgespräch", () => {
  it("① aucun libellé Hindernis dans le code des quatre écrans (hors commentaires)", () => {
    for (const f of ["ZieleTeam.jsx", "ZielgespraechTeile.jsx", "ZielgespraecheTeam.jsx", "TagesberichteTeam.jsx", "ThemaKarte.jsx"]) {
      expect(K(f), f).not.toMatch(/hindernis/i);
    }
  });
  it("② le protocole : « Unterstützung » et ses points, jamais « Hindernis »", () => {
    const h = renderToStaticMarkup(<ProtokollAnsicht protokoll={{ rueckblick: [], unterstuetzung: [{ text: "Schulung Abrechnung", wer: "leitung" }], entwicklungsziele: [] }} />);
    expect(h).toContain("<h5>Unterstützung</h5>");
    expect(h).toContain("Schulung Abrechnung");
    expect(h).not.toMatch(/hindernis/i);
  });
  it("③ ThemaKarte sous Kompakt (la prod) : ni libellé, ni aperçu, ni texte du champ retiré — écriture, lecture, repliée ; design AN et AUS", () => {
    const thema = { id: "t-1", titel: "Rückfragen" };
    const eintrag = { erledigt: "", geplant: "", zielbezug: "Alter Text im Feld 51" };
    for (const karte of [null, { "tagesbericht:modul": "an", "tagesbericht:design": "an" }]) {
      schalterLeserSetzen(karte ? () => karte : null);
      try {
        // ce que TagEditor passe sous Kompakt (la carte de la prod) quand un texte du champ est déjà écrit
        const F = ["erledigt", "zielbezug"];
        const faelle = [
          <ThemaKarte key="a" thema={thema} nr={1} eintrag={eintrag} onAendern={() => {}} felder={F} />,
          <ThemaKarte key="b" thema={thema} nr={1} eintrag={eintrag} onAendern={() => {}} felder={["erledigt"]} />,
          <ThemaKarte key="c" thema={thema} nr={1} eintrag={eintrag} nurLesen felder={F} />,
          <ThemaKarte key="d" thema={thema} nr={1} eintrag={eintrag} onAendern={() => {}} zu onZu={() => {}} felder={F} />,
        ];
        for (const el of faelle) {
          const h = renderToStaticMarkup(el);
          expect(h).toContain("Rückfragen");
          expect(h).not.toMatch(/zielbezug|hindernis|Alter Text im Feld 51/i);
        }
      } finally { schalterLeserSetzen(null); }
    }
  });
});
