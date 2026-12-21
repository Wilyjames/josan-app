// ============================================================
//  PLANSPIEL-3 · LIVRAISON §B 1219 — le Steuerpult n'invente plus de 0 (COORD 06:25, Pupitre.jsx l.151 et l.161).
//  Toutes les Stufen « nicht gemessen » → la tuile « Abläufe am Maximum » et les onglets de Bereich écrivent « nicht gemessen »,
//  jamais « 0 / N » ; Stufen lues → le compte (avec « · N nicht gemessen » s'il en reste). DONNÉES INVENTÉES, aucun nom.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import Pupitre from "../Pupitre.jsx";
import { pupitreLesen, DOMAENEN } from "../../../lesen/pupitre.js";
import GEN from "../../../lesen/pupitre.gen.json";

vi.setConfig({ testTimeout: 120000 });
const AN = { "concept:vernetzung_1217": "an", "vernetzung:ausfuehrer_1217": "an", "vernetzung:ereignis_1217": "an", "vernetzung:kette_1217": "an", ...Object.fromEntries(DOMAENEN.map((d) => [`vernetzung:wirkung_${d}_1217`, "an"])) };
const kachel = (html) => (/<div class="pp-kachel"><b>([^<]*)<\/b><span>Abläufe am Maximum<\/span>/.exec(html) || [])[1];
const reiter = (html) => [...html.matchAll(/<em>([^<]*)<\/em>/g)].map((m) => m[1]);

describe("Steuerpult : « nicht gemessen » au lieu d'un 0 inventé", () => {
  it("aucune Stufe lue → « nicht gemessen » (tuile et onglets), jamais « 0 / N »", () => {
    const leer = pupitreLesen({ gen: GEN, karte: AN, ablaufStufen: null, autopilot: null, auftraege: null });
    expect(leer.summe.nichtGemessen).toBe(leer.summe.ablaeufe);
    const html = r(h(Pupitre, { start: leer, profil: "chefin" }));
    expect(kachel(html)).toBe("nicht gemessen");
    expect(html).not.toMatch(/>0 \/ \d+</);
    const em = reiter(html).filter((t) => /\d|nicht gemessen/.test(t));
    expect(em.length).toBeGreaterThan(0);
    for (const t of em) expect(t).not.toMatch(/^0\/\d+/);
  });
  it("Stufen lues → le compte, comme avant", () => {
    const pult = pupitreLesen({ gen: GEN, karte: AN, ablaufStufen: { stufen: {}, darf: true }, autopilot: { plan: 2 }, auftraege: [] });
    const html = r(h(Pupitre, { start: pult, profil: "chefin" }));
    const s = pult.summe;
    const erwartet = s.ablaeufe > 0 && s.nichtGemessen === s.ablaeufe ? "nicht gemessen" : `${s.amMaximum} / ${s.ablaeufe}${s.nichtGemessen > 0 ? ` · ${s.nichtGemessen} nicht gemessen` : ""}`;
    expect(kachel(html)).toBe(erwartet);
    expect(s.nichtGemessen).toBeLessThan(s.ablaeufe);
  });
});
