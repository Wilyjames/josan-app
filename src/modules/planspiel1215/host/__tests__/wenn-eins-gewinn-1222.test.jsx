// C2-PS-INNEN-W2 · 22.12.2026 — audit du Chef, contre-épreuve C5 : le gain par Baustelle, à la main sur _wennEinsWelt.js ; aucun poste
// tenu n'est déplacé sans le dire ; une recherche arrêtée ne fait pas passer un poste vide pour couvert.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { gesamtPruefen } from "../../../v2/szenario/gesamt.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import * as M from "../wennEinsModell1222.js";
import * as O from "../wennEinsOptionen1222.js";
import { WennEinsOptionen } from "../WennEinsOptionen1222.jsx";
import { Zeile } from "../WennEins1222.jsx";
import { weltStand, H, P, LESER } from "./_wennEinsWelt.js";

const person = (k) => M.ereignis("person", P[k]), voll = async (w) => gesamtPruefen(w);
const auftrag = M.ereignis("auftrag", "neu1", { tag: "2026-12-15", uhr: { von: "22:00", bis: "06:00" }, posten: [{ funktion: "150", anzahl: 1 }] });
const spiel = async (E, { rechnen = voll, teilbar = false } = {}) => { const b = M.basisLesen(weltStand(), { heute: H, profil: "chefin", leser: LESER, teilbar }), r = await M.durchspielenAsync(b, E, rechnen), x = await O.optionenRechnen(b, E, r, { rechnen }); return { b, r, x, von: (id) => x.optionen.find((o) => o.id === id) }; };
const orte = (b, r) => O.jeBaustelle(b, r).map((x) => [x.ort, x.ohne / 60, x.mit / 60, x.gewinn / 60]);
beforeEach(() => schalterLeserSetzen(() => ({ "plan.sperre_serveur": "ein" })));
afterEach(() => schalterLeserSetzen(null));

describe("le gain par Baustelle", () => {
  it("Bernd fällt aus : l'échange rend 16 Std. à Nord et en prend 8 à Ost ; la personne déplacée est nommée", async () => {
    const { b, von } = await spiel([person("SI1")]), t = von("tausch");
    expect(orte(b, t.r)).toEqual([["Nord", 16, 0, 16], ["Ost", 0, 8, -8]]);
    expect(O.verschoben(t.r)).toHaveLength(1); expect(O.verschoben(t.r)[0]).toMatch(/^Detlef SI-3 \(bisher Ost, /);
    expect(orte(b, von("ersatz").r)).toEqual([["Nord", 16, 16, 0]]); expect(O.verschoben(von("ersatz").r)).toEqual([]);
    expect(orte(b, von("verstaerkung").r)).toEqual([["Nord", 16, 16, 0]]);   // un renfort sans promesse n'est pas un gain
  });
  it("trois absences, une panne, un chantier de plus : chaque Baustelle a sa ligne, la somme est celle du résultat", async () => {
    const { b, x } = await spiel([person("SI1"), person("SA1"), person("SA2"), M.ereignis("fahrzeug", "F1"), auftrag]);
    for (const o of x.optionen) {
      const l = O.jeBaustelle(b, o.r), k = o.k; expect(l.map((y) => y.ort).sort()).toEqual(["Neuer Auftrag", "Nord", "Süd"]);
      if (!k.fiktiv) expect(l.reduce((n, y) => n + y.mit, 0)).toBe(k.verlust);
      expect(O.verschoben(o.r)).toEqual([]);
    }
  });
  it("« die anderen arbeiten weiter » : seules les heures de la personne absente sont en jeu", async () => {
    const { b, r } = await spiel([person("SI1")], { teilbar: true }); expect(orte(b, r)).toEqual([["Nord", 8, 8, 0]]);
  });
});

describe("une recherche arrêtée avant la fin", () => {
  it("les postes restés vides comptent comme non couverts : jamais recommandés à tort", async () => {
    const knapp = async (w) => gesamtPruefen({ ...w, personal: { ...w.personal, grenzeKnoten: 3 } }), { b, r, x } = await spiel([person("SI1"), person("SA1")], { rechnen: knapp });
    expect(r.roh.g.personal.suche.vollstaendig).toBe(false); const l = O.ohnePerson(b, r); expect([...l.values()].reduce((n, m) => n + m, 0)).toBeGreaterThan(0);
    for (const o of x.optionen) { const v = o.r.roh.g.personal.verdikte.filter((y) => y.fehlend.length && !o.r.roh.k.weg.has(y.engagementId)); if (v.length) expect(o.k.verlust).toBeGreaterThan(0); }
  });
});

it("l'écran : la table par Baustelle, sans <select>, et la phrase sur les postes déplacés", async () => {
  const E = [person("SI1")], { b, r, x } = await spiel(E), html = renderToStaticMarkup(createElement(WennEinsOptionen, { b, ereignisse: E, r, namen: new Map([[E[0].id, "Bernd fällt aus"]]), rechnen: voll, schluessel: "s", Zeile, start: x }));
  expect(html).toContain('data-wo-ort="Nord"'); expect(html).toContain("−8 Std."); expect(html).toMatch(/Wird verschoben: Detlef SI-3/); expect(html).not.toMatch(/<select|NaN|undefined/);
});
