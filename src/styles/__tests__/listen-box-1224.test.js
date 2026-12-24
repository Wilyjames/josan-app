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
});
