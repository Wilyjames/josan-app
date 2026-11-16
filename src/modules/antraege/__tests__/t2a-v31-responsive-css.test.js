// ============================================================
//  07.11.2026 · T2-a étape 3 — le CSS des formulaires v31 tient la colonne
//  (défaut trouvé par le contrôle Playwright à 8 tailles, scripts/css-mobil/
//  v31-antrag-responsive.mjs) :
//  ① `.maapp .modal .lbl` ne pose que sa marge du haut : les marges de côté
//     restent celles de la maison (styles.js:1305 / 5553, 22 px puis 12 px)
//  ② les cartes neuves (encadré, grille Art, jours, montant) suivent la même
//     colonne, aux deux largeurs, et ne la reprennent pas par un raccourci
//  ③ un libellé sans champ collé dessous n'est pas une carte ouverte
//  ④ la grille Art passe à une colonne quand deux ne tiennent pas
// ============================================================
import { describe, it, expect } from "vitest";
import { MA_PREMIUM_CSS } from "../../../styles/maPremium.js";

const regel = (sel) => { const i = MA_PREMIUM_CSS.indexOf(sel + "{"); return i < 0 ? null : MA_PREMIUM_CSS.slice(i, MA_PREMIUM_CSS.indexOf("}", i) + 1); };

describe("v31 · la colonne du formulaire", () => {
  it("① le libellé ne retire plus les marges de côté", () => {
    const r = regel(".maapp .modal .lbl");
    expect(r).toContain("margin-top:10px");
    expect(r).not.toMatch(/[;{]margin:/);
  });
  it("② les cartes neuves suivent la colonne, 22 px puis 12 px sous 560 px", () => {
    expect(MA_PREMIUM_CSS).toContain(".maapp .modal>:is(.antrag-ziel,.antrag-art,.antrag-tage,.antrag-betrag){margin-left:22px;margin-right:22px}");
    expect(MA_PREMIUM_CSS).toContain("@media(max-width:560px){.maapp .modal>:is(.antrag-ziel,.antrag-art,.antrag-tage,.antrag-betrag){margin-left:12px;margin-right:12px}}");
    for (const s of [".maapp .modal .antrag-ziel", ".maapp .modal .antrag-art", ".maapp .modal .antrag-tage"]) expect(regel(s), s).not.toMatch(/[;{]margin:/);
  });
  it("③ un libellé sans champ dessous n'est pas une carte ouverte", () => {
    expect(MA_PREMIUM_CSS).toContain(".maapp .modal .lbl:not(:has(+.inp,+textarea,+select)),.maapp .modal .lbl:has(+.jw+.antrag-art){background:none;border:0;padding:0 2px;border-radius:0}");
  });
  it("④ la grille Art se replie sur une colonne", () => {
    expect(regel(".maapp .modal .antrag-art")).toContain("grid-template-columns:repeat(auto-fit,minmax(min(100%,130px),1fr))");
  });
});

// MJ-R1 / MJ-R2 (C.rel-dt oj0b) : le bouton flottant « Neue Nachricht » sous les modales, au-dessus du J.
// La mesure au navigateur (centre du J = J, centre du FAB ≠ FAB sous une modale, 8 tailles) est
// scripts/css-mobil/t2a-team-fab.mjs : 16 rouges sur 3ca3b7f9b (t2a-team-fab-vorher.json), 0 après.
const S = ".macontent:not([data-ma-tab=heute]):not([data-ma-tab=plan])";   // le préfixe de maPremium.js:22
describe("MJ-R1 / MJ-R2 · le FAB Team", () => {
  const css = (sel) => { const i = MA_PREMIUM_CSS.indexOf(sel); return i < 0 ? "" : MA_PREMIUM_CSS.slice(i, MA_PREMIUM_CSS.indexOf("}", i) + 1); };
  it("① z-index sous .modal-bg (50) et au-dessus du J (35)", () => {
    const z = Number((/z-index:(\d+)/.exec(css(`${S} .chat-fab{`)) || [])[1]);
    expect(z).toBeGreaterThan(35);
    expect(z).toBeLessThan(50);
  });
  it("② au téléphone, le FAB est posé au-dessus du J (même bas que styles.js:21064, + 48 px + 12 px)", () => {
    expect(MA_PREMIUM_CSS).toContain(`@media (max-width:620px){${S} .chat-fab{right:calc(var(--sp-3) - 4px);bottom:calc(var(--mobbar-raum) + var(--sp-3) + 48px + var(--sp-3) + env(safe-area-inset-bottom))}}`);
  });
});
