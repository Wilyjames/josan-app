// ============================================================
//  M8.css-desktop · nuit du 21.11.2026 · lot css-d-kraftstoff-datum (base 3858760959) — BANC ROUGE PUIS VERT.
//
//  Mesuré à l'écran (vite local, Administrator, 1280 × 800, thème CLAIR), Kraftstoff → Leitstand :
//   · la date d'un mouvement du « Verlauf » et d'un Beleg (.kf-bew-d, 10 px) : #9AA0A8 sur blanc = 2,64:1 ;
//   · la date d'un message du « Chat zur Transaktion » (.kf-txmsg-d, 10 px) : 2,64:1 sur la bulle blanche,
//     2,30:1 sur la bulle du Mitarbeiter (.kf-txmsg.ma, C.primPale).
//  C.slate2 est une encre de décor, pas de texte. Banc STATIQUE : il lit la feuille, résout les jetons dans
//  chaque thème et mesure le rapport WCAG sur les fonds déclarés. Seuil 4,5:1, clair ET sombre.
// ============================================================
import { describe, it, expect } from "vitest";
import { css } from "../../styles.js";
import { jetons, wert, aufloesen } from "../css-contraste-1112/_kontrast.js";

const SEUIL = 4.5;
const hex = (h) => { let x = String(h).trim().replace("#", ""); if (x.length === 3) x = x.split("").map((c) => c + c).join(""); return [0, 2, 4].map((i) => parseInt(x.slice(i, i + 2), 16)); };
const lum = ([r, g, b]) => { const c = (v) => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; }; return 0.2126 * c(r) + 0.7152 * c(g) + 0.0722 * c(b); };
const ratio = (a, b) => { const [x, y] = [lum(hex(a)), lum(hex(b))].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const T = jetons(css);
const CARTE = { hell: "#FFFFFF", dunkel: "#1B222D" };

describe("M8 nuit · Kraftstoff-Leitstand : les dates se lisent dans les deux thèmes", () => {
  it("témoin : #9AA0A8 lit moins de 4,5:1 sur blanc", () => { expect(ratio("#9AA0A8", "#FFFFFF")).toBeLessThan(SEUIL); });
  for (const thema of ["hell", "dunkel"]) {
    it(`.kf-bew-d (${thema}) : ≥ 4,5:1 sur la carte`, () => {
      expect(ratio(aufloesen(wert(css, ".kf-bew-d", "color"), T[thema]), CARTE[thema])).toBeGreaterThanOrEqual(SEUIL);
    });
    it(`.kf-txmsg-d (${thema}) : ≥ 4,5:1 sur la bulle reçue et sur la bulle du Mitarbeiter`, () => {
      const encre = aufloesen(wert(css, ".kf-txmsg-d", "color"), T[thema]);
      const bulle = thema === "hell" ? wert(css, ".kf-txmsg", "background") : CARTE.dunkel;
      const bulleMa = wert(css, thema === "hell" ? ".kf-txmsg.ma" : "[data-theme=dark] .kf-txmsg.ma", "background");
      expect(ratio(encre, bulle)).toBeGreaterThanOrEqual(SEUIL);
      expect(ratio(encre, bulleMa)).toBeGreaterThanOrEqual(SEUIL);
    });
  }
});
