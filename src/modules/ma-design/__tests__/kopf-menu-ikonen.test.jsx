// ============================================================
//  08.11.2026 · MA-DESIGN — P6 (C coque 8728, A 16:12Z) : dans le menu de l'avatar, « Tutorial » et « Suchen »
//  montraient leurs emojis d'avant (🎓, 🔎) à côté des SVG de la palette.
//  Mesure train-ecrans-1 (390, menu ouvert) : avant « Tutorial ri:TEXT 🎓 », « Suchen ri:TEXT 🔎 » ; après, svg 17 px
//  pour les 5 lignes à icône (le Profil garde son initiale « M »).
//  ① aucune ligne du menu ne porte d'emoji ; Tutorial et Suchen ont l'icône de la palette (learn, search) ;
//  ② les gestes gardent leur onClick (rien de retiré).
//  Mutant tué : l'icône de la palette retirée (k.props.children rendu tel quel) → ① rouge.
// ============================================================
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { KopfGesten } from "../MaKopfTor.jsx";
import { Ic } from "../MaHeute.jsx";

const EMOJI = /\p{Extended_Pictographic}/u;
const alt = (<header className="mahead"><div className="mahead-r">
  <button type="button" data-anker="ma-tutorial" title="Tutorial" onClick={() => {}}>🎓</button>
  <button type="button" title="Suchen" onClick={() => {}}>🔎</button>
</div></header>);

describe("menu de l'avatar · les icônes de la palette, pas d'emoji", () => {
  it("① Tutorial → learn, Suchen → search ; aucun emoji", () => {
    const h = renderToStaticMarkup(<KopfGesten altEl={alt} />);
    expect(h).not.toMatch(EMOJI);
    const learn = renderToStaticMarkup(<Ic n="learn" />), search = renderToStaticMarkup(<Ic n="search" />);
    expect(h).toContain(learn);
    expect(h).toContain(search);
    expect((h.match(/class="mx-row"/g) || []).length).toBe(4); // Anträge (25.12), Tutorial, Suchen, Frag Josan
  });
  it("② les lignes restent des boutons de geste", () => {
    const h = renderToStaticMarkup(<KopfGesten altEl={alt} />);
    expect(h).toMatch(/<button type="button" class="mx-row" data-anker="ma-tutorial">/);
    expect(h).toContain("<b>Suchen</b>");
  });
});
