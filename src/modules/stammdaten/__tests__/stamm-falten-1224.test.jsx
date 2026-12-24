// 24.12.2026 — Stammdaten au téléphone : une ligne par section. Le parcours réel est joué dans l'app montée (prets/A6-TELEFON-1224.md).
import { describe, it, expect, vi } from "vitest";
import fs from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import StammKopf from "../StammKopf.jsx";
import { STAMM_FALTEN_CSS, SCHMAL, HIN, hinMelden, abschnitte } from "../StammFalten.jsx";

const lies = (p) => fs.readFileSync(p, "utf8");
const sec = (id, anker, eltern) => ({ id, getAttribute: () => anker, querySelector: () => ({}), parentElement: { closest: () => eltern } });

describe("Stammdaten, sections repliées au téléphone", () => {
  it("la liste des Mitarbeiter reste ouverte ; le Büro-Personal qu'elle contient et les autres sections se replient", () => {
    const ma = sec("stamm-mitarbeiter", "stammdaten.mitarbeiter", null), buero = sec("", "lohn.buero-personal", ma), innen = sec("", "kunden.schirm", ma), kunden = sec("stamm-kunden", "stammdaten.kunden", null);
    expect(abschnitte({ querySelectorAll: () => [ma, buero, innen, kunden] })).toEqual([buero, kunden]);
  });
  it("tout vit sous 620 px et à l'écran : rien au bureau, rien à l'impression ; aucun px hors du point de rupture", () => {
    expect(SCHMAL).toBe("(max-width:620px)");
    const [vor, rest] = STAMM_FALTEN_CSS.split(`@media screen and ${SCHMAL}{`);
    expect(vor.trim()).toBe(".sf-ort{display:none}");
    expect(rest).toContain(".sec[data-sf=zu]>:not(.sec-h){display:none}");
    expect(rest).not.toMatch(/\d+px/);
  });
  it("au serveur : aucun nœud de plus", () => {
    expect(renderToStaticMarkup(createElement(StammKopf))).not.toMatch(/sf-|data-stamm-falten/);
    expect(lies("src/modules/stammdaten/StammKopf.jsx"), "la référence et le crochet dans le même composant").toMatch(/nav = useRef\(null\), falten = useStammFalten\(nav\)/);
  });
  it("un saut le dit avant de partir : l'événement remonte ; sans élément, rien ne casse", () => {
    const el = { dispatchEvent: vi.fn() }; hinMelden(el); hinMelden(null);
    expect(el.dispatchEvent).toHaveBeenCalledTimes(1);
    expect(el.dispatchEvent.mock.calls[0][0]).toMatchObject({ type: HIN, bubbles: true });
    for (const p of ["src/modules/stammdaten/StammKopf.jsx", "src/modules/stammdaten/listeEinlesen/ListeEinlesen.jsx", "src/modules/standardwerte/WasFehlt.jsx"]) expect(lies(p), p).toMatch(/hinMelden\(el\); if \(el/);
    expect(lies("src/modules/gemeinsam/hinZu.js")).toContain(`new CustomEvent("${HIN}"`);
  });
});
