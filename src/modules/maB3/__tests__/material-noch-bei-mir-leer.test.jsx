// B.finitions-ma 09.11.2026 · Material, « Noch bei mir » sans position : un état vide soigné (.mx-mt-leer : icône, phrase, le scan),
// plus une carte creuse (titre + « Wähle eine Karte… » au-dessus d'une liste vide). Sous nurLesen, le scan est ABSENT (règle viewAs).
// MUTANT : MUTANT_LEER=1 rend la carte d'avant (état vide retiré du source) → ce banc doit être ROUGE.
import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import process from "node:process";

let MAT = { laedt: false, inventar: [], bewegungen: [], rueckgaben: [] };
vi.mock("../../material/hooks.js", () => ({ useMaterial: () => MAT }));
vi.mock("../../material/components/MaterialMaBereich.jsx", () => ({ default: () => null }));

import MaterialMa from "../MaterialMa.jsx";

const MANN = "Dorian Hellmann";
const ts = new Date(Date.now() - 3 * 864e5).toISOString();
const lampe = { id: "a1", name: "Handlampe", kategorie: "beleuchtung", einheit: "Stück", bestand: 10 };
const html = (nurLesen = false) => {
  const h = renderToStaticMarkup(<MaterialMa maName={MANN} maId="ma1" weeks={[]} toast={() => {}} nurLesen={nurLesen} />);
  // le mutant : l'état vide retiré, la carte creuse d'avant
  return process.env.MUTANT_LEER === "1" ? h.replace(/<div class="mx-mt-leer"[\s\S]*?<\/div>/, '<p class="mx-lead">Diese Positionen wurden dir zugeordnet.</p><div class="mx-mtl"></div>') : h;
};
const bei = (h) => (/<section class="mx-card" id="mt-bei">([\s\S]*?)<\/section>/.exec(h) || [])[1] || "";

describe("Material · Noch bei mir (0) : état vide", () => {
  it("monde vide : icône, phrase courte, le scan (data-a mtScan) ; pas de liste creuse ni de « Wähle eine Karte »", () => {
    MAT = { laedt: false, inventar: [], bewegungen: [], rueckgaben: [] };
    const s = bei(html());
    expect(s).toContain('data-anker="material.noch-bei-mir-leer"');
    expect(s).toMatch(/class="mx-mt-leer-ic"[^>]*><svg/);
    expect(s).toContain("Gerade nichts bei dir");
    expect(s).toMatch(/<button class="mx-btn line mx-mt-leer-scan" data-a="mtScan"/);
    expect(s).not.toContain('class="mx-mtl"');
    expect(s).not.toContain("Wähle eine Karte");
  });
  it("nurLesen : l'état vide reste, le scan est ABSENT (jamais disabled)", () => {
    MAT = { laedt: false, inventar: [], bewegungen: [], rueckgaben: [] };
    const s = bei(html(true));
    expect(s).toContain("Gerade nichts bei dir");
    expect(s).not.toContain("mx-mt-leer-scan");
    expect(s).not.toContain("disabled");
  });
  it("monde réel (une position) : la liste, sans état vide", () => {
    MAT = { laedt: false, inventar: [lampe], rueckgaben: [],
      bewegungen: [{ id: "b1", artikelId: "a1", typ: "ausgabe", menge: 2, baustelle: "BS-014", empfaenger: MANN, empfaengerId: "ma1", wer: MANN, ts }] };
    const s = bei(html());
    expect(s).toContain("Noch bei mir (1)");
    expect(s).toContain('class="mx-mtl"');
    expect(s).not.toContain("mx-mt-leer");
  });
  it("la peau : jetons seulement (aucun px, aucune couleur en dur, aucun !important), cible ≥ --mx-ziel", () => {
    const css = readFileSync(new URL("../ma-b3-material-leer.css", import.meta.url), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
    expect(css).not.toMatch(/\d(px|rem)\b/);
    expect(css).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(/i);
    expect(css).not.toContain("!important");
    expect(css).toMatch(/\.mx-mt-leer-scan\{[^}]*min-height:var\(--mx-ziel\)/);
  });
});
