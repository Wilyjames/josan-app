// ============================================================
//  12.11.2026 · RESTES SOURIS AU CRAN 160 (preuve chef-preuves @13edeb23c7, relevé abgeschnittenWer).
//
//  Au cran 160, la colonne du menu suit la police (clause 441) : 448 px. À 1024 px
//  d'écran, .content n'a plus que 576 px ; à 1280, 832 px. Les @media, eux, lisent
//  l'ÉCRAN (1024 = bureau) : rien ne se replie, et la page est coupée à droite.
//   ① .plan-toolbar>.seg2 (les onglets segmentés) : /finanzen +188, /lohnauto +412
//      (et +156 à 1280), /lohnmonat +36 — un rang de boutons nowrap, sans repli
//      au-dessus de 620 px d'écran (qualitaet.js Q5, styles.js 15637).
//   ② la tête d'une carte de la Lage (.sx-karte-kopf : titre + pastille « Alles
//      erledigt », 162 px) : /lage +24 à 1280/160, profil unterkunft.
//  Le remède suit la PLACE, pas l'écran : le rang se replie quand il ne tient plus
//  (flex-wrap + max-width:100 %), à toute largeur. Quand il tient, rien ne bouge.
//  Banc sans navigateur : il lit la cascade de la dernière feuille (refonte) ; la
//  preuve au pixel est chez chef-preuves.
// ============================================================
import { describe, it, expect } from "vitest";
import { REFONTE_CSS } from "../index.js";
import { css as HAUS_CSS } from "../../../styles.js";

const ohneKommentar = (s) => s.replace(/\/\*[\s\S]*?\*\//g, "");
/** Blocs de premier niveau : [entête, corps]. */
function bloecke(text) {
  const t = ohneKommentar(text); const out = []; let tiefe = 0, start = 0, kopf = "";
  for (let i = 0; i < t.length; i++) {
    if (t[i] === "{") { if (tiefe === 0) { kopf = t.slice(start, i).trim(); start = i + 1; } tiefe++; }
    else if (t[i] === "}") { tiefe--; if (tiefe === 0) { out.push([kopf, t.slice(start, i)]); start = i + 1; } }
  }
  return out;
}
/** Les règles HORS @media (valables à toute largeur) dont un sélecteur vérifie `pruefe`. */
const ohneMedia = (text, pruefe) => bloecke(text).filter(([k]) => !k.startsWith("@"))
  .filter(([k]) => k.split(",").map((s) => s.trim()).some(pruefe));
const wert = (body, prop) => { const m = new RegExp(`(?:^|;)\\s*${prop}\\s*:\\s*([^;]+)`).exec(body); return m ? m[1].trim() : null; };

const positiv = (s) => s.replace(/:not\([^()]*\)/g, "");   // les exclusions :not(…) ne nomment pas la cible
const SEG = (s) => /\.plan-toolbar\s*>\s*\.seg2(?![\w-])/.test(positiv(s)) && !/ln-reiter|mat-reiter/.test(positiv(s)) && !/button/.test(positiv(s).replace(/^.*\.seg2/, ""));
const KOPF = (s) => /\.sx\.start-seite\s+\.sx-karte-kopf$/.test(s);

describe("cran 160 · les rangs se replient selon la place, pas selon l'écran", () => {
  it("① .plan-toolbar>.seg2 se replie à toute largeur (flex-wrap:wrap, max-width:100%)", () => {
    const r = ohneMedia(REFONTE_CSS, SEG);
    expect(r.length, "règle hors @media pour .plan-toolbar>.seg2").toBeGreaterThan(0);
    const letzte = r[r.length - 1][1];
    expect(wert(letzte, "flex-wrap")).toBe("wrap");
    expect(wert(letzte, "max-width")).toBe("100%");
  });
  it("② ses boutons gardent leur mot entier (white-space:nowrap) : on passe à la ligne entre deux boutons, jamais dans un mot", () => {
    const r = ohneMedia(REFONTE_CSS, (s) => /\.plan-toolbar\s*>\s*\.seg2[^,]*>\s*button$/.test(s) && !/ln-reiter|mat-reiter/.test(positiv(s)));
    expect(r.length).toBeGreaterThan(0);
    expect(wert(r[r.length - 1][1], "white-space")).toBe("nowrap");
  });
  it("③ la tête d'une carte de la Lage se replie (titre puis pastille)", () => {
    const r = ohneMedia(REFONTE_CSS, KOPF);
    const mitWrap = r.filter(([, b]) => wert(b, "flex-wrap"));
    expect(mitWrap.length, "flex-wrap sur .sx.start-seite .sx-karte-kopf").toBeGreaterThan(0);
    expect(wert(mitWrap[mitWrap.length - 1][1], "flex-wrap")).toBe("wrap");
  });
  it("④ aucune règle hors @media de la maison ne remet nowrap après (!important compris)", () => {
    const fautes = [];
    for (const [k, b] of bloecke(HAUS_CSS).filter(([kk]) => !kk.startsWith("@"))) {
      const sels = k.split(",").map((s) => s.trim());
      if (!sels.some((s) => SEG(s) || KOPF(s))) continue;
      if (/flex-wrap\s*:\s*nowrap/.test(b)) fautes.push(k);
    }
    expect(fautes).toEqual([]);
  });
  it("⑤ les onglets à défilement (ln-reiter, mat-reiter) ne sont pas touchés", () => {
    const r = ohneMedia(REFONTE_CSS, SEG);
    for (const [k] of r) for (const s of k.split(",")) if (SEG(s.trim())) expect(s).toMatch(/:not\(\.ln-reiter\):not\(\.mat-reiter\)/);
  });
});
