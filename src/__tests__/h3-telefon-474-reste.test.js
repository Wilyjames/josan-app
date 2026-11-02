// ============================================================
//  WORTLAUT 473, LOT H3 (08.10.2026) : ce que les recettes du 474, jouées à
//  375 px, ont trouvé, et ce qui a été corrigé. Le banc garde chaque correctif.
//   · hoch474-msgs et hoch474-ma-chat : un nom de Baustelle (.csk-bst) et
//     l'aperçu d'une conversation (<small>) s'ellipsaient sans title ;
//   · hoch474-fzprotokoll, fzpostfach, lohnauto : un geste répété d'une liste
//     (un par véhicule, un par personne) restait un aplat d'or au téléphone.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const SRC = join(dirname(fileURLToPath(import.meta.url)), "..");
const lies = (p) => readFileSync(join(SRC, p), "utf8");

describe("Lot H3 · le téléphone en portrait, les restes du 474", () => {
  it("le nom de la Baustelle d'une conversation dit son nom entier en title", () => {
    expect(lies("modules/chat/components/DispoPosteingang.jsx")).toContain('<span className="csk-bst" title={f.wer}>');
    expect(lies("modules/chat/components/MaChatSchichten.jsx")).toContain('<span className="csk-bst" title={s.baustelle}>');
  });

  it("l'aperçu d'une conversation du Mitarbeiter porte son title", () => {
    const s = lies("modules/chat/components/MaChatSchichten.jsx");
    const ohne = [...s.matchAll(/<small(\s[^>]*)?>/g)].filter((m) => !/title=/.test(m[1] || ""));
    expect(ohne.map((m) => m[0])).toEqual([]);
  });

  it("un toast ne porte aucun geste et laisse passer le doigt (U-ZE-04, U-ZE-05 : ze-ruecknahme couvert)", () => {
    const css = lies("styles.js");
    expect(css).toMatch(/\.toasts\{position:fixed;[^}]*pointer-events:none\}/);
    expect(css).not.toMatch(/\.toasts?\{[^}]*pointer-events:(auto|all)/);
    // le conteneur des toasts n'a aucun gestionnaire de clic : rien ne s'y joue au doigt
    const app = lies("legacy/App.jsx");
    const i = app.indexOf('data-testid="toasts"');
    expect(app.slice(app.lastIndexOf("<div", i), app.indexOf("</div></div>", i))).not.toMatch(/onClick|<button/);
  });

  it("au téléphone, les gestes répétés des cartes du Fuhrpark et des lignes du Lohn sont à l'encre", () => {
    const css = lies("styles.js");
    const debut = css.indexOf("WORTLAUT 474 . 08.10.2026");
    const fin = css.indexOf("/* ---- fin WORTLAUT 474 ---- */");
    const bloc = css.slice(debut, fin);
    const i = bloc.indexOf(".kf-item .fp-einst-btn.btn-prim,.lohn-zeile-freigeben.btn-prim");
    expect(i).toBeGreaterThan(0);
    // dans la @media du téléphone, et à l'encre
    expect(bloc.lastIndexOf("@media screen and (max-width:620px)", i)).toBeGreaterThan(0);
    expect(bloc.slice(i, bloc.indexOf("}", i) + 1)).toContain("background:var(--tinte)");
    expect(lies("modules/lohn/components/LohnBereich.jsx")).toContain('className="btn-prim sm no-print lohn-zeile-freigeben"');
  });
});
