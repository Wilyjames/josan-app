// AP-C (13.12.2026) — Josan-Assistent premium, part C : la feuille de l'onglet Verlauf (teil-verlauf.js)
// et l'attribut de chargement de la coquille AssistentFrageSpaet, derrière josan:assistent_premium_1213.
import { describe, it, expect, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import CSS from "../premium/teil-verlauf.js";
import AssistentFrageSpaet from "../components/AssistentFrageSpaet.jsx";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";

const KEY = "josan:assistent_premium_1213";
const ohneKommentare = CSS.replace(/\/\*[\s\S]*?\*\//g, "");
/** Les sélecteurs de tête de chaque règle (hors @keyframes et ses étapes). */
function selektoren(css) {
  const out = [];
  const flach = css.replace(/@keyframes[^{]*\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g, "").replace(/@media[^{]*\{/g, "");
  for (const m of flach.matchAll(/([^{}]+)\{[^{}]*\}/g)) for (const s of m[1].split(",")) if (s.trim()) out.push(s.trim());
  return out;
}

afterEach(() => schalterLeserSetzen(null));

describe("AP-C · teil-verlauf.js", () => {
  it("exporte une chaîne CSS non vide", () => {
    expect(typeof CSS).toBe("string");
    expect(CSS.length).toBeGreaterThan(500);
  });
  it("chaque sélecteur commence par body[data-ap=\"1213\"]", () => {
    const s = selektoren(ohneKommentare);
    expect(s.length).toBeGreaterThan(20);
    for (const x of s) expect(x.startsWith('body[data-ap="1213"]'), x).toBe(true);
  });
  it("pas de px sauf 1px, pas de #000, tailles de police de l'échelle --fs-*", () => {
    expect(ohneKommentare.match(/\b(?!1px)\d*\.?\d+px\b/g)).toBeNull();
    expect(ohneKommentare).not.toMatch(/#000\b/i);
    for (const m of ohneKommentare.matchAll(/font-size:([^;}]+)/g)) expect(m[1].trim()).toMatch(/^var\(--fs-[a-z0-9]+\)$/);
  });
  it("aucune couleur littérale : seulement des jetons var(--…)", () => {
    const sansUrl = ohneKommentare.replace(/url\("[^"]*"\)/g, "");
    expect(sansUrl).not.toMatch(/#[0-9a-f]{3,8}\b/i);
    expect(sansUrl).not.toMatch(/\brgba?\(|\bhsla?\(/i);
  });
  it("habille l'onglet Verlauf par ses attributs existants", () => {
    expect(CSS).toContain('[data-anker="assistent.verlauf"]');
    expect(CSS).toContain(".ja-stumm");
    expect(CSS).toContain(".ja-zeile-s");
  });
});

describe("AP-C · AssistentFrageSpaet derrière la clé", () => {
  it("clé éteinte : aucun attribut data-ap-spaet", () => {
    schalterLeserSetzen(() => ({}));
    const html = renderToStaticMarkup(<AssistentFrageSpaet />);
    expect(html).toContain('data-anker="assistent.feld"');
    expect(html).not.toContain("data-ap-spaet");
  });
  it("clé allumée : la coquille au repos porte data-ap-spaet=\"ruhe\", rien d'autre ne change", () => {
    schalterLeserSetzen(() => ({}));
    const aus = renderToStaticMarkup(<AssistentFrageSpaet />);
    schalterLeserSetzen(() => ({ [KEY]: "an" }));
    const an = renderToStaticMarkup(<AssistentFrageSpaet />);
    expect(an).toContain('data-ap-spaet="ruhe"');
    expect(an.replace(' data-ap-spaet="ruhe"', "")).toBe(aus);
  });
});
