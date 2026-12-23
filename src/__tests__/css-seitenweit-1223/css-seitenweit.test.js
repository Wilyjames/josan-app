// Z4 · 23.12.2026 — aucune règle neuve ne fait recalculer le style de toute la page (scripts/lib/css-seitenweit.mjs dit pourquoi et quoi écrire).
import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { seitenweit, seitenweiteRegeln } from "../../../scripts/lib/css-seitenweit.mjs";

// La liste fermée : le dernier bloc de l'écran sans marge basse. Aucun nom à donner (n'importe quel module) ; ne compte que lorsqu'un bloc
// entre DIRECTEMENT dans `.content` / `.macontent`. Une règle de plus ici se justifie comme celle-ci.
const BEKANNT = [".content>:last-child>:last-child", ".content>:last-child>:last-child>:last-child", ".content>:last-child>:nth-last-child(1 of :not(.print-title))",
  ".content>:last-child>:nth-last-child(1 of :not(.print-title))>:last-child", ".macontent>:last-child>:last-child",
  ".app-bg:has(.wm) *"];   // druck1223.js, dans « @media print » seulement : ne coûte rien à l'écran
const dateien = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.name === "__tests__" ? [] : e.isDirectory() ? dateien(path.join(d, e.name)) : /\.(jsx?|css)$/.test(e.name) ? [path.join(d, e.name)] : []));

describe("CSS : aucune règle ne vise toute la page", () => {
  it.each([
    [".z:has(>button)>:last-child", "has"], [".a:has(.b) .c>*", "has"], [".a:has(.b)>:not(.c)", "has"], [".a:has(.b)>:is(.c,:hover)", "has"], ["tr:nth-child(2n)>:first-child", "stelle"],
    [".z>button~:last-child", null], [".a:has(.b)>:where(.c,.d)", null], [".a:has(.b)>span", null], [".a>*", null], [".a>:has(~.b)", null], ["tr:nth-child(2n)>:where(td,th):first-child", null], [".a:has(.b) [data-x]:first-child", null],
  ])("%s → %s", (sel, art) => expect(seitenweit(sel)).toBe(art));
  it("lit le CSS écrit dans un gabarit : trous, commentaires, listes, @media", () => {
    expect(seitenweiteRegeln("const A = `/* .q:has(.r)>*{} */ @media(max-width:9px){ ${S}:has(>.b)>*,.x{color:red} }`;")).toEqual([{ sel: ".LUECKE:has(>.b)>*", art: "has" }]);
  });
  it("lit aussi un sélecteur passé à une fonction du gabarit", () => {
    expect(seitenweiteRegeln('const A = `${k(".x,.a:has(>.b)>*")}{flex:1}${k(\'.c\')}{color:red}`;').map((r) => r.sel)).toEqual([".LUECKE .a:has(>.b)>*"]);
  });
  it("toutes les sources : rien hors de la liste fermée, et la liste est encore vraie", () => {
    const da = dateien("src").flatMap((f) => { const t = fs.readFileSync(f, "utf8"); return /:has\(|:(?:nth|first|last|only)-/.test(t) ? seitenweiteRegeln(t).map((r) => ({ ...r, f })) : []; });
    expect(da.filter((r) => !BEKANNT.includes(r.sel)).map((r) => `${r.f} : ${r.sel}`)).toEqual([]);
    expect(BEKANNT.filter((b) => !da.some((r) => r.sel === b))).toEqual([]);
  });
});
