// 08.11.2026 · LAUF 4 · B1-r2 — Team MA au bureau (dk-team.png) : la MÊME liste branchée dans la
// vue large de team.html#ma (.mx-team-wide2 : liste | volet), le volet montre le fil ouvert ou
// « Wähle einen Chat » ; au téléphone, rien ne change. Et la vue branchée coule dans la coque (.mx-team-coque).
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import TeamChats from "../TeamChats.jsx";

const Z = [{ art: "bau", konvId: "k1", schluessel: "k1", titel: "BS-014 Nordring", zeit: "06:58", vorschau: "x", ungelesen: 1 }];

describe("Team MA · bureau et coque", () => {
  it("téléphone : pas de volet, FAB sur le téléphone, classe de coque", () => {
    const h = renderToStaticMarkup(<TeamChats zeilen={Z} />);
    expect(h).not.toContain("mx-team-wide2");
    expect(h).toContain('class="mx-team-phone mx-team-has-fab"');
    expect(h).toContain("mx-team-coque");
  });
  it("bureau : liste | « Wähle einen Chat », la liste branchée dans la colonne", () => {
    const h = renderToStaticMarkup(<TeamChats zeilen={Z} breit />);
    expect(h).toMatch(/mx-team-wide2"><div class="mx-team-wl mx-team-has-fab">[\s\S]*BS-014 Nordring[\s\S]*<div class="mx-team-wr">[\s\S]*Wähle einen Chat/);
  });
  it("bureau : le fil ouvert prend le volet", () => {
    const h = renderToStaticMarkup(<TeamChats zeilen={Z} breit rechts={<p data-t="fil">Fil</p>} />);
    expect(h).toContain('<div class="mx-team-wr"><p data-t="fil">Fil</p></div>');
    expect(h).not.toContain("Wähle einen Chat");
  });
});
