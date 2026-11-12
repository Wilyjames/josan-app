// 09.11.2026 · FIX-TEAM — ORDRE DE LE PROPRIÉTAIRE (A 00:31Z, point 5) : l'en-tête de Team = la coque MA (date, cloche, avatar),
// comme Plan. Au téléphone, le geste « Anträge & Belege » devient un rond ＋ de 44 (mot caché à l'œil, gardé au lecteur)
// pour que la date tienne sur une ligne (sonde 412 : « Mo., 09.11.2026 » sur une ligne, en-tête sans débordement).
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import AntraegeKnopf from "../AntraegeKnopf.jsx";

const CSS = readFileSync(new URL("../../../styles/ma-app.js", import.meta.url), "utf8");

describe("Team · en-tête de la coque", () => {
  it("le bouton garde son nom « Anträge & Belege » dans un mot que le téléphone cache à l'œil", () => {
    const h = renderToStaticMarkup(<AntraegeKnopf />);
    expect(h).toMatch(/<span class="mx-einr-wort">Anträge &amp; Belege<\/span>/);
  });
  it("au téléphone (ordre de le propriétaire 09.11) : pilule de 44 de haut avec le mot court ÉCRIT, une action « Antrag stellen » (capture iPhone 09.11 ; « Antrag einreichen » coupait « Team » à 390 px) ; le nom long reste visuellement caché (pas display:none)", () => {
    expect(renderToStaticMarkup(<AntraegeKnopf />)).toMatch(/<span class="mx-einr-kurz" aria-hidden="true">Antrag<span class="mx-einr-zus"> stellen<\/span><\/span>/);
    expect(CSS).toContain("@media (max-width:359px){.maapp .mx-top .mx-einr .mx-einr-zus{display:none}}");   // 320 px : « + Antrag », le titre ne se casse plus
    const m = CSS.match(/@media \(max-width:599px\)\{\.maapp \.mx-top \.mx-einr\{([^}]*)\}\.maapp \.mx-top \.mx-einr \.mx-einr-wort\{([^}]*)\}\.maapp \.mx-top \.mx-einr \.mx-einr-kurz\{([^}]*)\}\}/);
    expect(m).toBeTruthy();
    expect(m[1]).toContain("min-width:var(--mx-ziel)");
    expect(m[1]).toContain("height:var(--mx-ziel)");
    expect(m[2]).toContain("clip-path:inset(50%)");
    expect(m[2]).not.toContain("display:none");
    expect(m[3]).toContain("display:inline");
    expect(CSS).toContain(".maapp .mx-einr .mx-einr-kurz{display:none}");   // hors en-tête de téléphone : le nom long seul
  });
});
