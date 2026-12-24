// 24.12.2026 — Stammdaten au téléphone : une ligne par section, un toucher l'ouvre, « Alle öffnen » les ouvre toutes. Dans Dokumente elles sont ouvertes d'elles-mêmes. Le parcours réel est joué dans l'app montée (prets/A6-TELEFON-1224.md).
import { describe, it, expect, vi } from "vitest";
import fs from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import StammKopf from "../StammKopf.jsx";
import { STAMM_FALTEN_CSS, SCHMAL, HIN, hinMelden, abschnitte, offenVon } from "../StammFalten.jsx";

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
  it("la ligne fermée dit ce qui manque ; rien à faire : rien ; adresses pas lues : « nicht gelesen », jamais un nombre", () => {
    const S = (id, anker, stand, n) => ({ id, getAttribute: () => anker, querySelector: () => (stand ? {} : null), querySelectorAll: () => ({ length: n }) });
    expect(offenVon(S("stamm-kunden", "", true, 0), 4)).toBe("4 ohne LNW-Typ"); expect(offenVon(S("stamm-kunden", "", true, 0), 0)).toBe("");
    expect(offenVon(S("stamm-adressen", "", true, 6))).toBe("6 unvollständig"); expect(offenVon(S("stamm-adressen", "", true, 0))).toBe(""); expect(offenVon(S("stamm-adressen", "", false, 6))).toBe("nicht gelesen");
    const W = "stammdaten.was_fehlt_abschnitt"; expect([1, 3, 0].map((n) => offenVon(S("", W, true, n)))).toEqual(["1 fehlt", "3 fehlen", ""]); expect(offenVon(S("", "autre", true, 9))).toBe("");
  });
  it("Stammdaten : fermée tant que personne ne l'a touchée ; Dokumente (`nur`) : ouverte ; « Alle öffnen » seulement dans Stammdaten (COORD4, 24.12.)", () => {
    const q = lies("src/modules/stammdaten/StammFalten.jsx"); expect(q).toContain("istAuf = (s) => stand.current.get(s) ?? !!nur"); expect(q).toContain('istAuf(s) ? "auf" : "zu"');
    expect(q).toMatch(/koepfe\.length > 1 && !nur \? <button[^>]*sf-alle/); expect(q).toContain('"Alle schließen" : "Alle öffnen"');
  });
  it("au serveur : aucun nœud de plus", () => {
    expect(renderToStaticMarkup(createElement(StammKopf))).not.toMatch(/sf-|data-stamm-falten/);
    expect(lies("src/modules/stammdaten/StammKopf.jsx"), "la référence et le crochet dans le même composant").toMatch(/nav = useRef\(null\), ohneTyp = kundenOhneTyp\(sd\), falten = useStammFalten\(nav, ohneTyp\.length\)/);
  });
  it("un saut le dit avant de partir : l'événement remonte ; sans élément, rien ne casse", () => {
    const el = { dispatchEvent: vi.fn() }; hinMelden(el); hinMelden(null);
    expect(el.dispatchEvent).toHaveBeenCalledTimes(1);
    expect(el.dispatchEvent.mock.calls[0][0]).toMatchObject({ type: HIN, bubbles: true });
    for (const p of ["src/modules/stammdaten/StammKopf.jsx", "src/modules/stammdaten/listeEinlesen/ListeEinlesen.jsx", "src/modules/standardwerte/WasFehlt.jsx"]) expect(lies(p), p).toMatch(/hinMelden\(el\); if \(el/);
    expect(lies("src/modules/gemeinsam/hinZu.js")).toContain(`new CustomEvent("${HIN}"`);
  });
});
