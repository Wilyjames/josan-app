// Le salut de la Lage (Chef, 23.12.2026 : « imposante … très accueillante ») : les mots de l'heure, le prénom, le jour en TT.MM.JJJJ, un ciel par heure ; rien de coupé.
import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import LageGruss from "../components/LageGruss.jsx";

const malen = (stunde, name = "Wilfrid Probe") => renderToStaticMarkup(<LageGruss jetzt={new Date(2026, 11, 23, stunde, 5)} name={name} />);
const text = (h) => h.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").replace(/ ,/g, ",").trim();
const css = fs.readFileSync(new URL("../lage-neu.css", import.meta.url), "utf8"), regel = (s) => css.slice(css.indexOf(s + "{"), css.indexOf("}", css.indexOf(s + "{")));

describe("le salut de la Lage", () => {
  it("chaque heure a ses mots, sa phrase et son ciel", () => {
    const soll = [[2, "nacht", "Schöne Nacht", "Danke für deinen Einsatz heute Nacht."], [7, "morgen", "Guten Morgen", "Auf einen guten Tag."], [13, "tag", "Guten Tag", "Weiterhin einen guten Tag."], [23, "abend", "Guten Abend", "Danke für deinen Einsatz heute."]];
    for (const [h, zeit, wort, satz] of soll) {
      const html = malen(h); expect(html).toContain(`data-zeit="${zeit}"`);
      expect(text(html)).toBe(`${wort}, Wilfrid Schön, dass du da bist. ${satz} Mittwoch, 23.12.2026 KW 52`);
      expect(html.includes("lgn-h-stern")).toBe(zeit === "nacht");
    }
  });
  it("sans prénom (adresse e-mail, rien) : les mots seuls, sans virgule", () => {
    for (const n of ["", "probe@josan-test.invalid"]) expect(text(malen(13, n))).toMatch(/^Guten Tag Schön/);
  });
  it("l'image se tait pour un lecteur d'écran ; un seul titre ; deux saluts sur une page ne partagent aucun nom de couleur", () => {
    const a = malen(23); expect(a.match(/<h2/g)).toHaveLength(1); expect(a).toMatch(/<svg[^>]*aria-hidden="true"/); expect(a).not.toMatch(/undefined|NaN/);
    const b = renderToStaticMarkup(<><LageGruss jetzt={new Date(2026, 11, 23, 23)} /><LageGruss jetzt={new Date(2026, 11, 23, 23)} /></>), ids = [...b.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]);
    expect(new Set(ids).size).toBe(ids.length); for (const [, u] of b.matchAll(/url\(#([^)]+)\)/g)) expect(ids).toContain(u);
  });
  it("les mots sont grands et ne se coupent jamais ; au téléphone l'image ne passe pas derrière les mots ; sans mouvement si la personne n'en veut pas", () => {
    expect(regel(".lgn-gruss h2")).toMatch(/font-size:clamp\(2\.75rem/); expect(regel(".lgn-gruss h2")).not.toMatch(/nowrap|ellipsis/);
    expect(css).toMatch(/@container zn \(max-width:44rem\)\{\.lgn-gruss\{display:grid[\s\S]{0,700}\.lgn-himmel\{position:static/);
    expect(css).toMatch(/prefers-reduced-motion:reduce\)\{\.lgn-gruss :is\(h2,p,\.lgn-h-gestirn\)\{animation:none\}/);
  });
});
