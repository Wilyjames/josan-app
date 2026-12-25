// 24.12.2026 — entre l'écran de démarrage et l'app, aucune page sans style (mesuré par MAQUETTE : 0,1 s à 1440, 0,5 s à 390).
import { describe, expect, it } from "vitest";
import fs from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import StartBild from "../StartBild.jsx";

const lies = (p) => fs.readFileSync(p, "utf8"), html = lies("index.html");
describe("un seul écran de démarrage", () => {
  it("le même dessin qu'index.html, avec ses propres règles et toujours le même mot", () => {
    const m = renderToStaticMarkup(<StartBild />);
    expect(m).toContain('class="boot startbild"'); expect(m).toContain("wird geladen"); expect(m).toContain("<b>JOSAN</b><i>COCKPIT</i>");
    const wert = (t, a, b) => new RegExp(a.replace(/[.#]/g, "\\$&") + "\\{[^}]*?" + b + ":([^;}]+)").exec(t)?.[1];
    for (const [w, p] of [["mark b", "letter-spacing"], ["mark b", "color"], ["mark b", "line-height"], ["mark i", "color"], ["mark i", "line-height"], ["sub", "line-height"], ["bar", "width"], ["bar", "background"], ["sub", "letter-spacing"]]) { const da = wert(html, "#boot0 .b0" + w, p); expect(da, w + p).toBeTruthy(); expect(wert(m, ".startbild-" + w, p), w + " " + p).toBe(da); }
    expect(html).toContain("@keyframes b0slide");   // le mouvement de la barre vient d'index.html
  });
  it("AuthGate : l'attente du profil, l'app et l'entrée du Mitarbeiter montrent ce dessin ; l'app le reprend sans fondu", () => {
    const g = lies("src/AuthGate.jsx"); expect(g).toContain("const warte = (p) => <LadeWache sofort={!!(p && p.gescheitert)}><StartBild /></LadeWache>;"); expect(g.match(/, \{ warte \}\);/g)).toHaveLength(2); expect(g).not.toMatch(/<StartBild [a-z]+=/);
    expect(html).toContain("html[data-startbild] .boot-c{animation:none}");
  });
});
