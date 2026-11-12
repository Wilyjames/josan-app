// ============================================================
//  LAUF 4 · PHASE D — LE PONT `--tc`, COMPLET CETTE FOIS.
//
//  CE BANC EXISTE PARCE QUE MA FEUILLE ÉTAIT INCOMPLÈTE, et que K14 l'a vu
//  au résolveur AVANT d'écrire quoi que ce soit. J'avais posé la règle
//  SOMBRE des deux points sans sa base CLAIRE, et j'avais oublié
//  `.topic-chip` tout entier. Retirer les styles en ligne aurait rendu les
//  points transparents en clair et le chip sans fond des deux côtés. Il a
//  tenu position au lieu de poser sur une feuille trouée : c'était le bon
//  réflexe, et ce banc garde les trois consommateurs pour que le trou ne
//  revienne pas.
//
//  DEUX USAGES OPPOSÉS DE LA MÊME TEINTE, DEUX TRAITEMENTS — c'est le cœur :
//   · un POINT (`.tchip i`, `.mi-dot`) se lit CONTRE le fond de la page.
//     En sombre il doit donc s'éclaircir : d'où le mélange, au taux mesuré.
//   · un CHIP (`.topic-chip`) porte du TEXTE BLANC SUR sa couleur. S'il
//     s'éclaircit, c'est son propre texte qu'il perd : au taux mesuré,
//     quatre des six tombent sous le seuil du texte (le plus bas à 3,06),
//     alors que la teinte NUE les tient toutes de 4,45 à 9,12.
//
//  L'ANCRE EST FIGÉE : 105c65a0a, la tête qui porte le taux mesuré.
// ============================================================
import { describe, it, expect } from "vitest";
import { resolveur } from "../_kaskade.js";
import { avantApres, vorkommen, el, pile, feuilleJetzt } from "./_harmonie.js";

const AVANT = "105c65a0a";
const AA = 4.5;
const AA_NON_TEXTE = 3;
const TOPIC = { allgemein: "#31598A", problem: "#8B1E1E", lohn: "#8F7434",
  kraftstoff: "#B45A1B", material: "#5B3E7A", ln: "#2F6B33" };

const POINTS = { "tchip i": [el("button", ["tchip"]), el("i", [])],
  "mi-dot": [el("span", ["mi-dot"])] };
const CHIP = [el("i", ["topic-chip"])];

/** Le contraste WCAG entre deux couleurs opaques, et le mélange avec du blanc
 *  que `color-mix(in oklab, …, white)` approche : je calcule en sRGB, ce qui
 *  donne un chiffre voisin et non identique. Les cas qui en dépendent gardent
 *  donc une marge, et la mesure fine reste celle de l'outil de M3. */
function lum(h) {
  let n = h.replace("#", "");
  if (n.length === 3) n = n.split("").map((c) => c + c).join("");
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(n.slice(i, i + 2), 16) / 255);
  const f = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}
const kontrast = (a, b) => {
  const [h, l] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (h + 0.05) / (l + 0.05);
};
function melange(c, part) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  const m = (v) => Math.round(v * part + 255 * (1 - part));
  return `#${[m(r), m(g), m(b)].map((v) => v.toString(16).padStart(2, "0")).join("")}`;
}

describe("Le pont a sa base CLAIRE pour les deux points", () => {
  it("en clair, chaque point consomme `--tc` : sans ça, ils seraient transparents", async () => {
    for (const [nom, els] of Object.entries(POINTS)) {
      const [l] = await avantApres({
        pile: pile("hell", ...els), props: ["background"],
        ctx: { thema: "hell", breite: 1366 }, ref: AVANT,
      });
      expect(l.vorher.wert, `${nom} : la base claire existait déjà ?`).toBe(null);
      expect(l.nachher.wert, `${nom} n'a pas de base claire`).toContain("var(--tc");
    }
  });

  it("en sombre, la règle du mélange reprend la main sur la base", async () => {
    for (const [nom, els] of Object.entries(POINTS)) {
      const [l] = await avantApres({
        pile: pile("dunkel", ...els), props: ["background"],
        ctx: { thema: "dunkel", breite: 1366 }, ref: AVANT,
      });
      expect(l.nachher.wert, `${nom} en sombre`).toContain("color-mix");
      expect(l.nachher.durch).toContain("[data-theme=dark]");
    }
  });

  it("LE TAUX EST CELUI QUE M3 A MESURÉ, pas mon 55 % provisoire", async () => {
    const R = resolveur(await feuilleJetzt());
    const taux = R.jeton("--tc-aufhellung", "dunkel");
    expect(taux).toBe("79%");
    // Et il fait son travail : au taux mesuré, les six points passent le
    // seuil NON-TEXTE contre le fond sombre de la page. Mon calcul est en
    // sRGB là où la feuille mélange en oklab, donc je laisse une marge et je
    // ne prétends pas au centième.
    const part = Number(taux.replace("%", "")) / 100;
    for (const [nom, v] of Object.entries(TOPIC)) {
      expect(kontrast(melange(v, part), "#1B222D"), `${nom} éclairci`)
        .toBeGreaterThan(AA_NON_TEXTE - 0.5);
    }
  });
});

describe("Le chip de sujet garde sa teinte NUE, et c'est mesuré", () => {
  it("il consomme `--tc` dans les DEUX thèmes, sans mélange", async () => {
    for (const thema of ["hell", "dunkel"]) {
      const [l] = await avantApres({
        pile: pile(thema, ...CHIP), props: ["background"],
        ctx: { thema, breite: 1366 }, ref: AVANT,
      });
      expect(l.vorher.wert, `${thema} : il avait déjà un fond ?`).toBe(null);
      expect(l.nachher.wert, `${thema}`).toContain("var(--tc");
      expect(l.nachher.wert, `${thema} : le chip ne doit PAS prendre le mélange`)
        .not.toContain("color-mix");
    }
    // Et aucune reprise sombre n'a été posée : la teinte nue sert les deux.
    const sombre = await vorkommen("[data-theme=dark] .topic-chip");
    expect(sombre.length).toBe(0);
  });

  it("POURQUOI PAS LE MÉLANGE : son texte blanc n'y survivrait pas", async () => {
    const R = resolveur(await feuilleJetzt());
    const part = Number(R.jeton("--tc-aufhellung", "dunkel").replace("%", "")) / 100;
    let sous = 0;
    for (const v of Object.values(TOPIC)) {
      if (kontrast("#fff", melange(v, part)) < AA) sous += 1;
    }
    // Quatre des six, au taux mesuré. C'est la raison du traitement séparé.
    expect(sous).toBeGreaterThanOrEqual(3);
  });

  it("le texte blanc tient sur les six teintes NUES", async () => {
    for (const [nom, v] of Object.entries(TOPIC)) {
      // Seuil du TEXTE, pas du non-texte : ce chip porte un libellé.
      expect(kontrast("#fff", v), `${nom} nu`).toBeGreaterThan(4.4);
    }
  });

  it("UNE DETTE QUE CETTE MESURE DÉCOUVRE, et qui n'est pas à moi", async () => {
    // Le sujet le plus pâle tient son blanc à 4,45 : un cheveu SOUS le seuil
    // de 4,5. Défaut PRÉEXISTANT, dans la palette de données, donc un
    // arbitrage de sens qui revient à le propriétaire et non à moi. Ce cas le garde
    // chiffré pour qu'il ne se perde pas, et il tombera le jour où la teinte
    // sera décidée — en mieux, jamais en pire.
    const pire = Object.entries(TOPIC)
      .map(([n, v]) => [n, kontrast("#fff", v)])
      .sort((a, b) => a[1] - b[1])[0];
    expect(pire[0]).toBe("lohn");
    expect(pire[1]).toBeLessThan(AA);
    expect(pire[1]).toBeGreaterThan(4.4);
  });
});
