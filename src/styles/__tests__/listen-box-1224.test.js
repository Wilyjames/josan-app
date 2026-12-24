// Ordre du Chef, 24.12.2026 : une longue liste défile dans sa boîte, pas dans la page. Le banc lit la feuille ; la mesure réelle : scripts/css-messung-1223/welt-gross.mjs.
import { describe, it, expect } from "vitest";
import { css } from "../../styles.js";
import { LISTEN_BOX_1224_CSS, LANG, LANG_TABELLE } from "../listenBox1224.js";
import { MOBIL_A_CSS } from "../mobilA.js";

describe("listes longues", () => {
  it("la feuille ferme celle de l'app et ne vaut qu'à l'écran (à l'impression, tout est ouvert)", () => { expect(css.endsWith(LISTEN_BOX_1224_CSS)).toBe(true); expect(LISTEN_BOX_1224_CSS).toMatch(/@media screen\{/); });
  it("au téléphone, seules les courtes listes perdent leur boîte", () => {
    const r = MOBIL_A_CSS.split("\n").find((l) => l.includes("max-height:none!important"));
    for (const teil of [`.kf-liste:not(${LANG})`, `:is(.table-scroll,.tbl-wrap):not(${LANG_TABELLE})`, `.fin-bst-liste:not(${LANG})`]) expect(r).toContain(teil);
  });
  it("ni l'en-tête, ni le menu, ni la barre ; arrivé au bout, la page reprend", () => { expect(LISTEN_BOX_1224_CSS).not.toMatch(/\.side|\.mainbar|\.mobbar|\.tabbar|!important/); expect(LISTEN_BOX_1224_CSS).not.toMatch(/overscroll-behavior:contain/); });
  it("A4 24.12 : Kraftstoff, une phase « .ganz » (Belege à Teile) a sa boîte au téléphone, et seulement là", () => {
    const z = LISTEN_BOX_1224_CSS.split("\n").filter((l) => l.includes("kraftstoff.belege-phase"));
    expect(z.length).toBe(1); expect(z[0]).toContain("@media screen and (max-width:620px)"); expect(z[0]).toContain(`.kf-liste.ganz${LANG}{max-height:`);
  });
  it("Chef, 24.12. : au bureau, aucune de ces listes n'est enfermée, sauf le Kompass (au-dessus de la Gesamtlage) et les Fristketten de la Lage ; la boîte ne vaut qu'au téléphone", () => {
    const vor = LISTEN_BOX_1224_CSS.slice(0, LISTEN_BOX_1224_CSS.indexOf("/* au téléphone seulement (24.12."));
    for (const z of vor.split("\n").filter((l) => /max-height:62vh/.test(l))) expect(z).toMatch(/^ (\.maapp |\.shell \.content :is\(\[data-anker="kompass-gfcockpit"\] \.zp-liste,\[data-anker="lage\.fristketten\.liste"\]\):)/);
  });
  it("24.12., ordre du Chef : au bureau, « Eingegangen je Baustelle » et « Erlös je Schicht » sont entiers ; leur boîte ne vaut qu'au téléphone", () => {
    // l'ombre « il y a encore des lignes » peut la nommer partout ; la hauteur, seulement au téléphone
    const i = LISTEN_BOX_1224_CSS.indexOf(`.co-finanzen .fin-bst-liste${LANG}`); expect(i).toBeGreaterThan(0); expect(LISTEN_BOX_1224_CSS.indexOf(`.fin-bst-liste${LANG}`, i + 30)).toBe(-1);
    expect(LISTEN_BOX_1224_CSS.slice(0, i).match(/@media [^{]+\{/g).pop()).toBe("@media screen and (max-width:620px){");
    expect(LISTEN_BOX_1224_CSS).toContain("@media screen and (min-width:621px){.shell .content .ganz-buero{max-height:none}}");
  });
});
