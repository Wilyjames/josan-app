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

  it("④ les petites cibles MA (sm, sm2, mini, ib0, croix de feuille) reçoivent 2.75rem", () => {
    const ziel = (re) => REGELN.some((r) => re.test(r.prelude) && /min-height:\s*var\(--t2-ziel\)|height:\s*var\(--t2-ziel\)/.test(r.inhalt));
    expect(ziel(/\.mx-btn:is\(\.sm, \.sm2\)/)).toBe(true);
    expect(ziel(/\.mx-mini/)).toBe(true);
    expect(ziel(/\.mx-ib0/)).toBe(true);
    expect(ziel(/\.mx-sh-h \.mx-x/)).toBe(true);
    expect(OHNE_KOMMENTAR).toMatch(/--t2-ziel:\s*var\(--tp-ziel,\s*2\.75rem\)/);
  });

  it("⑤ l'or du texte (clair) passe AA sur la crème de l'app", () => {
    const hex = OHNE_KOMMENTAR.match(/--t2-gold-text:\s*var\(--tp-gold-text,\s*(#[0-9a-f]{6})\)/i)[1];
    const lum = (h) => { const c = [1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
    const kontrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
    expect(kontrast(hex, "#FAF8F4")).toBeGreaterThanOrEqual(4.5);
    expect(kontrast(hex, "#FFFFFF")).toBeGreaterThanOrEqual(4.5);
    const dunkel = OHNE_KOMMENTAR.match(/data-theme="dark"\][^{]*\{[^}]*--t2-gold-text:\s*var\(--tp-gold-text,\s*(#[0-9a-f]{6})\)/i)[1];
    expect(kontrast(dunkel, "#161D27")).toBeGreaterThanOrEqual(4.5);
  });
});
