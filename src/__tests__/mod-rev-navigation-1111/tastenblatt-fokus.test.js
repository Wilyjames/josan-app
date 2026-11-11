// REVUE navigation 1111 · 1 — la feuille des raccourcis, ouverte au clavier par
// « ? », doit RECEVOIR le focus : sinon Tab parcourt la page cachée derrière
// un dialogue `aria-modal` et le lecteur d'écran ne l'annonce pas. Le banc
// rend la pièce (React 19 émet `autofocus`, que le client exécute au montage).
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import Tastenblatt from "../../modules/navigation/Tastenblatt.jsx";

describe("Tastenblatt — le focus entre dans la feuille", () => {
  it("le bouton « Schließen » porte autofocus, et lui seul", () => {
    const html = renderToStaticMarkup(createElement(Tastenblatt, { allow: ["plan"], onClose: () => {} }));
    const knopf = (html.match(/<button[^>]*data-anker="nav.tasten-schliessen"[^>]*>/) || [""])[0];
    expect(knopf).toContain('autofocus=""');
    expect(html.match(/autofocus/g) || []).toHaveLength(1);
    expect(html).toContain('type="button"');
  });
});
