// refonte, correctif coordinateur b : quatre defauts d aspect (szene.js, side.js).
// Mesure statique de la feuille : aucune base, aucun reseau.
import { describe, it, expect } from "vitest";
import { REFONTE_SZENE_CSS } from "../szene.js";
import { REFONTE_SIDE_CSS } from "../side.js";

const ZK = ".shell .content .zentrale";
const MK = ".shell .content .mod-kopf";
const MB = ".shell .content .mod-kopf+.mod-bereiche";

// les regles de premier niveau et celles d un bloc @media donne
function bloc(css, kopf) {
  const i = css.indexOf(kopf);
  if (i < 0) return "";
  let tiefe = 0, j = css.indexOf("{", i);
  for (let k = j; k < css.length; k++) {
    if (css[k] === "{") tiefe++;
    else if (css[k] === "}" && --tiefe === 0) return css.slice(j + 1, k);
  }
  return "";
}
function ohneMedia(css) {
  let out = "", tiefe = 0, inMedia = false;
  for (let k = 0; k < css.length; k++) {
    if (!tiefe && css.startsWith("@media", k)) inMedia = true;
    if (css[k] === "{") tiefe++;
    if (!inMedia) out += css[k];
    if (css[k] === "}" && --tiefe === 0) inMedia = false;
  }
  return out;
}
function regel(css, sel) {
  css = css.replace(/\/\*[\s\S]*?\*\//g, "");
  const re = new RegExp("(?:^|[}\\n])\\s*([^{}]*)\\{([^{}]*)\\}", "g");
  let m, decl = "";
  while ((m = re.exec(css))) if (m[1].split(",").map((s) => s.trim()).includes(sel)) decl += m[2] + ";";
  return decl;
}
const wert = (decl, prop) => {
  const m = [...decl.matchAll(new RegExp("(?:^|;)\\s*" + prop + ":([^;]+)", "g"))];
  return m.length ? m[m.length - 1][1].trim() : undefined;
};

const lum = (h) => {
  const f = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
};
const kontrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };

describe("refonte · correctif coordinateur b", () => {
  const basis = ohneMedia(REFONTE_SZENE_CSS);
  const telefon = bloc(REFONTE_SZENE_CSS, "@media (max-width:640px)");
  const druck = bloc(REFONTE_SZENE_CSS, "@media print");

  it("4 · la Ressort-Leiste passe a la ligne au-dessus de 640 px (aucun module hors champ)", () => {
    const g = regel(basis, `${ZK} .zentrale-glieder`);
    expect(wert(g, "flex-wrap")).toBe("wrap");
    expect(wert(g, "overflow") ?? wert(g, "overflow-x")).toBe("visible");
    // la hauteur compacte reste 56 px sur une ligne : 34 px de pilule + 2 x 11 px
    expect(wert(regel(basis, ZK), "min-height")).toBe("56px");
    expect(wert(regel(basis, ZK), "padding")).toBe("11px var(--sz-x)");
  });

  // 09.11.2026, le propriétaire (captures téléphone) : « les entêtes sous forme de lignes », « aucun dashboard en bas des
  // entêtes », « la deuxième ligne doit juste être des menus ». Ce banc verrouillait l'ancien rendu (Bereiche en
  // pilules qui passent à la ligne sous une tête de module) ; il verrouille désormais le nouveau, aussi strict.
  it("5 · au telephone, la tete du module disparait et ses Bereiche sont UNE ligne de menu qui defile en elle-meme", () => {
    expect(wert(regel(telefon, MK), "display")).toBe("none");
    const m = regel(telefon, MB);
    expect(wert(m, "flex-wrap")).toBe("nowrap");
    expect(wert(m, "overflow-x")).toBe("auto");
    expect(wert(m, "overflow-y")).toBe("hidden");
    expect(wert(m, "background")).toBe("transparent");   // pas une seconde bande nuit : un menu
    expect(telefon).not.toMatch(/\.mod-bereiche::-webkit-scrollbar/);
  });

  it("6 · l etiquette « Schriftart » atteint 4,5:1 sur le fond mesure (repos et survol), sans nouvelle couleur en dur", () => {
    // le jeton est un melange des deux encres nuit existantes : aucun litteral hexadecimal de plus (la digue du wortlaut-444)
    const tok = REFONTE_SIDE_CSS.match(/--rf-nacht-etikett:color-mix\(in srgb,var\((--rf-nacht-[a-z]+)\) (\d+)%,var\((--rf-nacht-[a-z]+)\)\)/);
    expect(tok).not.toBeNull();
    expect(REFONTE_SIDE_CSS).not.toMatch(/--rf-nacht-etikett:#/);
    const jeton = (n) => REFONTE_SIDE_CSS.match(new RegExp(n + ":(#[0-9A-Fa-f]{6})"))[1];
    const [a, p, z] = [jeton(tok[1]), +tok[2] / 100, jeton(tok[3])];
    const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
    const mix = "#" + hex(a).map((c, i) => Math.round(c * p + hex(z)[i] * (1 - p)).toString(16).padStart(2, "0")).join("");
    const vor = regel(REFONTE_SIDE_CSS, ".side .side-foot .lang-sel .jw-knopf::before");
    expect(wert(vor, "color")).toBe("var(--rf-nacht-etikett)");
    // fonds releves par Playwright (pixel le plus clair sous la lueur d or ; survol = --rf-nacht-hoch)
    for (const fond of ["#313A4A", "#2A364B", "#243049"]) expect(kontrast(mix, fond)).toBeGreaterThanOrEqual(4.5);
  });

  it("5 bis · au telephone, un onglet de Bereich garde son libelle entier sur une ligne, l actif porte le trait d or", () => {
    const o = regel(telefon, `${MB} .mod-bereich`);
    expect(wert(o, "flex")).toBe("0 0 auto");
    expect(wert(o, "white-space")).toBe("nowrap");
    expect(wert(regel(telefon, `${MB} .mod-bereich .ln-card-t`), "white-space")).toBe("nowrap");
    expect(wert(regel(telefon, `${MB} .mod-bereich.an`), "border-bottom")).toBe("2px solid var(--akzent)");
    // un libelle de Bereich est fait de MOTS : jamais de coupure « anywhere »
    // (garde maison src/__tests__/v10.ein-wort-bricht-nicht-in-der-mitte.test.js)
    expect(telefon).not.toMatch(/overflow-wrap\s*:\s*anywhere/);
  });

  it("7 · a l impression, les encres claires de la tete du module reprennent l encre du papier", () => {
    for (const s of [".mod-kopf-satz", ".mod-kopf-ueber", ".mod-kopf-ring span", ".mod-kopf-kurz"])
      expect(wert(regel(druck, `${MK} ${s}`), "color"), s).toBe("inherit");
  });
});
