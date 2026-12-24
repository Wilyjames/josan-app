// ============================================================
//  TEL-PREMIUM 1215 · T3 — banc statique de la couche Zentrale & navigation (t3-zentrale.css).
//  ① chaque règle vit dans l'UNIQUE @media (max-width: 40rem) ; ② chaque sélecteur commence par html[data-tel-premium] ;
//  ③ pas de px sauf 1px, pas de #000 ; ④ aucun sélecteur de paie ; ⑤ seulement des jetons --tp-* (et les --t3-* locaux,
//  les --gl2-* du panneau de la Glocke redéfinis, --mobbar-h de la maison) ; ⑥ la pastille de l'assistant est
//  compacte (2.75rem), au-dessus de la barre du bas, avec la zone sûre, et l'app MA (T2) est exclue.
//  Aucun réseau.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";

const QUELLE = fs.readFileSync(new URL("../t3-zentrale.css", import.meta.url), "utf8");
const OHNE_KOMMENTAR = QUELLE.replace(/\/\*[\s\S]*?\*\//g, "");

function bloecke(css) {
  // découpe le niveau supérieur : [{ kopf, innen }]
  const aus = [];
  let i = 0;
  while (i < css.length) {
    const auf = css.indexOf("{", i);
    if (auf < 0) { expect(css.slice(i).trim()).toBe(""); break; }
    const kopf = css.slice(i, auf).trim();
    let tiefe = 1, j = auf + 1;
    while (j < css.length && tiefe > 0) { if (css[j] === "{") tiefe++; else if (css[j] === "}") tiefe--; j++; }
    aus.push({ kopf, innen: css.slice(auf + 1, j - 1) });
    i = j;
  }
  return aus;
}
function teilen(sel) {
  const aus = []; let t = 0, a = 0;
  for (let i = 0; i < sel.length; i++) {
    if (sel[i] === "(") t++; else if (sel[i] === ")") t--;
    else if (sel[i] === "," && t === 0) { aus.push(sel.slice(a, i).trim()); a = i + 1; }
  }
  aus.push(sel.slice(a).trim());
  return aus;
}
const OBEN = bloecke(OHNE_KOMMENTAR);
const REGELN = OBEN.flatMap((b) => bloecke(b.innen));

describe("T3 · couche Zentrale : forme", () => {
  it("une seule enveloppe : @media (max-width: 40rem)", () => {
    expect(OBEN.length).toBe(1);
    expect(OBEN[0].kopf).toBe("@media (max-width: 40rem)");
  });
  it("assez de règles, aucune imbriquée", () => {
    expect(REGELN.length).toBeGreaterThan(50);
    for (const r of REGELN) expect(r.innen.includes("{"), r.kopf).toBe(false);
  });
  it("chaque sélecteur commence par html[data-tel-premium]", () => {
    for (const r of REGELN) {
      const teile = teilen(r.kopf);
      for (const t of teile) expect(t.startsWith("html[data-tel-premium]"), t).toBe(true);
    }
  });
  it("pas de px sauf 1px, pas de #000", () => {
    const px = OHNE_KOMMENTAR.match(/(?<![\w.-])[\d.]+px\b/g) || [];
    expect(px.filter((x) => x !== "1px")).toEqual([]);
    expect(/#000(?![0-9a-f])/i.test(OHNE_KOMMENTAR)).toBe(false);
    expect(/#000000/i.test(OHNE_KOMMENTAR)).toBe(false);
  });
  it("aucun sélecteur de paie", () => {
    const sel = REGELN.map((r) => r.kopf).join("\n");
    expect(/lohn|abwesenheit|lohnsaetze|gehalt|abrechnung|azk|zuschlag|datev/i.test(sel)).toBe(false);
  });
  it("pas de couleur en dur : jetons --tp-* (et --t3-*, --gl2-*, --mobbar-h)", () => {
    const werte = REGELN.flatMap((r) => r.innen.split(";").map((d) => d.trim()).filter(Boolean));
    for (const d of werte) expect(/#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(/i.test(d), d).toBe(false);
    const vars = OHNE_KOMMENTAR.match(/var\(--[\w-]+/g) || [];
    for (const v of vars) expect(/var\(--(tp-|t3-|gl2-|mobbar-h|fs-lg\b)/.test(v), v).toBe(true);   // 24.12 : --fs-lg, la taille de l’échelle commune (da38884a32d, en production)
  });
  it("pas de !important", () => { expect(OHNE_KOMMENTAR.includes("!important")).toBe(false); });
});

describe("T3 · la pastille de l'assistant", () => {
  const knopf = REGELN.find((r) => /\.jd-knopf\.jd-knopf\s*$/.test(r.kopf));
  it("compacte, au-dessus de la barre, zone sûre, hors de l'app MA", () => {
    expect(knopf).toBeTruthy();
    expect(knopf.kopf).toContain("body:not(:has(.maapp))");
    expect(knopf.innen).toMatch(/width:\s*var\(--t3-pille\)/);
    expect(knopf.innen).toMatch(/bottom:\s*var\(--t3-pille-unten\)/);
    expect(OHNE_KOMMENTAR).toMatch(/--t3-pille:\s*var\(--tp-ziel, 2\.75rem\)/);
    expect(OHNE_KOMMENTAR).toMatch(/--t3-pille-unten:\s*calc\(var\(--t3-fuss\)[^;]*safe-area-inset-bottom/);
    expect(OHNE_KOMMENTAR).toMatch(/--t3-fuss:\s*max\(var\(--mobbar-h/);
  });
  it("23.12.2026 : DANS la barre du bas quand elle est là (elle couvrait « Öffnen » et « Fragen »), la barre lui garde sa place", () => {
    const inBar = REGELN.find((r) => /:has\(\.mobbar\) \.jd-knopf\.jd-knopf\s*$/.test(r.kopf));
    expect(inBar.innen).toMatch(/bottom:\s*calc\(\(var\(--t3-fuss\) - var\(--t3-pille\)\) \/ 2 \+ env\(safe-area-inset-bottom/);
    expect(inBar.innen).toMatch(/z-index:\s*41/);
    const bar = REGELN.find((r) => /:has\(\.jd-knopf\) \.mobbar\s*$/.test(r.kopf));
    expect(bar.innen).toMatch(/padding-right:\s*calc\(var\(--t3-pille\)/);
  });
  it("la place sous le contenu suit la barre ; le bouton du chat se pose au-dessus d'elle", () => {
    const platz = REGELN.find((r) => /\.mobbar-platz\s*$/.test(r.kopf));
    expect(platz.innen).toMatch(/--t3-fuss/);
    const fab = REGELN.find((r) => /\.chat-fab\.chat-fab\s*$/.test(r.kopf));
    expect(fab.innen).toMatch(/bottom:\s*var\(--t3-pille-unten\)/);
  });
});
