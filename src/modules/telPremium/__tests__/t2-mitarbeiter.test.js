// ============================================================
//  TEL-PREMIUM 1215 · T2 · banc statique de la couche Mitarbeiter (t2-mitarbeiter.css).
//  ① toute règle est dans @media (max-width: 40rem) et préfixée html[data-tel-premium] ;
//  ② pas de px sauf 1px, pas de #000 ; ③ aucun sélecteur d'écran de paie ;
//  ④ cibles tactiles : les petits boutons MA reçoivent au moins 2.75rem ; ⑤ l'or du texte passe AA.
//  Aucun réseau.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";

const CSS = fs.readFileSync(new URL("../t2-mitarbeiter.css", import.meta.url), "utf8");
const OHNE_KOMMENTAR = CSS.replace(/\/\*[\s\S]*?\*\//g, "");

/** Découpe en blocs de premier niveau { prelude, inhalt }. */
function bloecke(text) {
  const out = []; let i = 0;
  while (i < text.length) {
    const auf = text.indexOf("{", i); if (auf < 0) break;
    const prelude = text.slice(i, auf).trim();
    let tiefe = 1, j = auf + 1;
    while (j < text.length && tiefe) { if (text[j] === "{") tiefe++; else if (text[j] === "}") tiefe--; j++; }
    out.push({ prelude, inhalt: text.slice(auf + 1, j - 1) }); i = j;
  }
  return out;
}

const OBEN = bloecke(OHNE_KOMMENTAR);
const REGELN = OBEN.flatMap((b) => bloecke(b.inhalt).map((r) => ({ media: b.prelude, ...r })));

describe("TEL-PREMIUM 1215 · T2 · t2-mitarbeiter.css", () => {
  it("① tout est dans @media (max-width: 40rem) et préfixé html[data-tel-premium]", () => {
    expect(OBEN.length).toBeGreaterThan(0);
    for (const b of OBEN) expect(b.prelude).toBe("@media (max-width: 40rem)");
    expect(REGELN.length).toBeGreaterThan(20);
    for (const r of REGELN) {
      for (const sel of r.prelude.split(/,(?![^(]*\))/)) expect(sel.trim(), sel).toMatch(/^html\[data-tel-premium\]/);
    }
  });

  it("② pas de px sauf 1px, pas de #000, pas de !important", () => {
    const px = OHNE_KOMMENTAR.match(/[\d.]+px/g) || [];
    expect(px.filter((p) => p !== "1px")).toEqual([]);
    expect(OHNE_KOMMENTAR).not.toMatch(/#000\b|#000000\b|rgba?\(\s*0\s*,\s*0\s*,\s*0\b/i);
    expect(OHNE_KOMMENTAR).not.toMatch(/!important/);
  });

  it("③ aucun sélecteur d'écran de paie", () => {
    const sels = REGELN.map((r) => r.prelude).join("\n");
    expect(sels).not.toMatch(/lohn|stundenzettel|abrechnung|abwesenheit|gehalt|netto|brutto/i);
  });

  it("④ les petites cibles MA (sm, sm2, mini, ib0, croix de feuille, lien) reçoivent --tp-ziel (2.75rem)", () => {
    const ziel = (re) => REGELN.some((r) => re.test(r.prelude) && /(min-)?height:\s*var\(--tp-ziel\)/.test(r.inhalt));
    for (const re of [/\.mx-btn:is\(\.sm, \.sm2\)/, /\.mx-mini/, /\.mx-ib0/, /\.mx-sh-h \.mx-x/, /\.mx-lnk/, /\.mahead/, /\.mx-sec-h \.mx-r/]) expect(ziel(re), String(re)).toBe(true);
  });

  it("⑤ jetons de T1 seulement ; l'or des liens est l'or du TEXTE ; graisse jamais au-delà du titre", () => {
    const vars = [...new Set(OHNE_KOMMENTAR.match(/var\(--[a-z0-9-]+/g).map((v) => v.slice(4)))];
    expect(vars.filter((v) => !v.startsWith("--tp-"))).toEqual([]);
    const basis = fs.readFileSync(new URL("../basis.css", import.meta.url), "utf8");
    for (const v of vars) expect(basis, v).toContain(v + ":");
    expect(OHNE_KOMMENTAR).not.toMatch(/var\(--tp-gold\)/);
    expect(OHNE_KOMMENTAR).not.toMatch(/font-weight:\s*[7-9]00|font-weight:\s*650/);
    expect(OHNE_KOMMENTAR).not.toMatch(/#[0-9a-f]{3,8}\b/i);
  });
});
