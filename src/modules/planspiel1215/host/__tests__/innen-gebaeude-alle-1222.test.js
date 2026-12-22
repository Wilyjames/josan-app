// C2-PS-INNEN-W2 · 22.12.2026 — l'ouverture générique (host/innenGebaeude1222.js) : chaque lieu de W1 et W3 qui porte `modell1222` s'ouvre dans le
// dessin du socle, avec toutes ses pièces, ses objets bloqués et sa réponse (données inventées).
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import Ansicht from "../../lesen/innen/modell1222/bild/Ansicht.jsx";
import { gebaeude1222 } from "../innenGebaeude1222.js";
import { opt } from "../../lesen/innen/modell1222/domaenen/__tests__/_welt.js";
import { ein } from "../../lesen/innen/modell1222/domaenen/__tests__/_w3Pruefen.js";

const D = import.meta.glob("../../lesen/innen/modell1222/domaenen/*.js"), W1 = ["baustelle", "baustellen", "berichte", "mitarbeiter", "projekte", "sakra", "wochenplan"];
const W3 = ["antraege", "finanzen", "kommunikation", "verwaltung", "qm", "signale", "chefin", "statistiker", "projektmanager", "administrator"], ZIEL = { baustelle: "nord", mitarbeiter: "m1" };
const text = (s) => renderToStaticMarkup(createElement("i", null, s)).slice(3, -4);

describe("un lieu qui porte modell1222 s'ouvre dans le dessin", () => {
  for (const d of [...W1, ...W3]) it(d, async () => {
    const { modell } = await D[`../../lesen/innen/modell1222/domaenen/${d}.js`](), ziel = ZIEL[d] || null;
    const M = modell(W1.includes(d) ? opt({ ziel }) : ein({}));
    expect(M.achse.stufen.length).toBeGreaterThan(1);
    const r = gebaeude1222({ art: "innen", domaene: d, ziel, modell: { titel: "Ort", modell1222: M } });
    expect([r.domaene, r.modell.gestern1222]).toEqual(["modell1222", d]);
    const html = renderToStaticMarkup(createElement(Ansicht, { innen: r.modell, pfad: [{ titel: "Stadt", ziel: "stadt" }], onZiel: () => {}, onZurueck: () => {} }));
    for (const s of M.achse.stufen) expect(html).toContain(text(s.name));
    expect(html).not.toMatch(/\[object Object\]|>undefined<|NaN/);
  });
  it("sans le champ, refusé ou déjà dessiné : la réponse reçue elle-même", () => {
    for (const r of [null, { art: "aus" }, { art: "verweigert", modell: { modell1222: { achse: {} } } }, { art: "innen", domaene: "qm", modell: {} }, { art: "innen", domaene: "modell1222", modell: { modell1222: { achse: {} } } }]) expect(gebaeude1222(r)).toBe(r);
  });
});
