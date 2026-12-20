// P-INNEN-UNIVERS-2 · 20.12.2026 — banc des 15 autres domaines dessinés (table _faelle2.js, lecteurs réels, données inventées neutres).
// Par domaine : AUS = la vue d'hier à l'octet ; AN : maisons = objets lus un pour un, rien d'inventé ; vide (source lue) → « Keine
// Einträge. » ; source non lue → « Objekte: nicht gelesen. » ; fiche = carte de la Liste à l'octet ; onglet Liste = rendu d'avant.
import React from "react";
import { afterEach, describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../../../lib/schalterKarte.js";
import InnenAnsicht from "../../InnenAnsicht.jsx";
import { ansichtFuer } from "../../../../../host/innenAnsichten.js";
import { UNIVERS_SCHALTER, UNIVERS_DOMAENEN, universFuer } from "../universSchalter.js";
import { universModell, zustandWort, OBJEKTE_NG, BILD_QUELLEN } from "../universModell.js";
import { universHuelle } from "../UniversAnsicht.jsx";
import { Karte } from "../karte.jsx";
import { FAELLE } from "./_faelle2.js";

afterEach(() => schalterLeserSetzen(null));
const karte = (m) => schalterLeserSetzen(() => m);
const props = (innen, titel) => ({ innen, pfad: [{ titel: "Stadt", ziel: "stadt" }, { titel }], onZiel: () => {}, onZurueck: () => {}, nacht: true, thema: "dunkel", aktionen: null });
const html = (C, p) => renderToStaticMarkup(<C {...p} />);
const svg = (s, cls) => { const i = s.indexOf(`class="${cls}"`); return i < 0 ? "" : s.slice(i, s.indexOf("</svg>", i)); };
const labels = (t) => [...t.matchAll(/<g role="button" tabindex="0" aria-label="([^"]*)"/g)].map((m) => m[1]);

describe("la table des domaines dessinés", () => {
  it("liste exacte des domaines et de leurs sources dessinées", () => {
    expect(UNIVERS_DOMAENEN).toEqual(["kraftstoff", "mitarbeiter", "baustelle", "fuhrpark", "material", "unterkunft", "fahrgemeinschaft", "antraege"]);
    expect(BILD_QUELLEN).toEqual({
      mitarbeiter: ["tankanfragen", "antraege"], baustelle: ["schichten", "unterkunft", "tagesberichte", "ln"],
      fuhrpark: ["uebersicht"], material: ["uebersicht"], unterkunft: ["unterkuenfte"], fahrgemeinschaft: ["fahrgemeinschaften", "vorschlaege", "probleme"], antraege: ["antraege"],
    });
    expect(FAELLE.map((f) => f.domaene)).toEqual(UNIVERS_DOMAENEN.slice(3));
  });
});

for (const F of FAELLE) {
  describe(`${F.titel} dessiné`, () => {
    const I = F.lesen(F.voll());
    it("le lecteur réel rend des objets (données de la forme prod)", () => {
      expect(Array.isArray(I.objekte)).toBe(true);
      expect(I.objekte.length).toBeGreaterThan(2);
      expect(I.verweigert).not.toBe(true);
    });
    it("AUS (absente, « aus », autre, lecteur qui tombe) : InnenAnsicht elle-même, même HTML", async () => {
      karte({}); const ref = html(InnenAnsicht, props(I, F.titel));
      for (const m of [{}, { [UNIVERS_SCHALTER]: "aus" }, { [UNIVERS_SCHALTER]: "ein" }, null]) {
        if (m === null) schalterLeserSetzen(() => { throw new Error("x"); }); else karte(m);
        const A = await ansichtFuer(F.domaene);
        expect(A).toBe(InnenAnsicht);
        expect(html(A, props(I, F.titel))).toBe(ref);
      }
    });
    it("AN : maisons = objets lus, un pour un, rien d'inventé ; aucun montant dans le dessin", async () => {
      karte({ [UNIVERS_SCHALTER]: "an" });
      expect(universFuer(F.domaene)).toBe(true);
      const A = await ansichtFuer(F.domaene);
      expect(A.liste).toBe(InnenAnsicht);
      const s = html(A, props(I, F.titel));
      const M = universModell(I, { domaene: F.domaene });
      const gezeigt = M.gruppen.flatMap((g) => g.objekte.map((x) => x.o));
      expect(gezeigt.length).toBe(Math.min(I.objekte.length, gezeigt.length));
      for (const o of gezeigt) expect(I.objekte.includes(o)).toBe(true);
      expect(M.objekteZahl).toBe(I.objekte.length);
      const erwartet = gezeigt.map((o) => `${o.titel} · ${zustandWort(o)}`).sort();
      const b = labels(svg(s, "pu-breit"));
      expect(b.filter((l) => !/^(Signal|Ablauf): /.test(l)).sort()).toEqual(erwartet);
      expect(labels(svg(s, "pu-schmal"))).toEqual(b);
      expect(svg(s, "pu-breit")).not.toMatch(/€/);
    });
    it("vide, source lue → « Keine Einträge. » au centre ; source non lue → « Objekte: nicht gelesen. » ; aucune maison", () => {
      const L = F.lesen(F.leer());
      expect(L.objekte).toEqual([]);
      const a = svg(html(universHuelle(InnenAnsicht, F.domaene), props(L, F.titel)), "pu-breit");
      expect(a).toContain('role="status">Keine Einträge.</text>');
      expect(labels(a).filter((l) => !/^(Signal|Ablauf): /.test(l))).toEqual([]);
      const U = F.lesen(F.ungelesen());
      expect(U.objekte).toEqual([]);
      const u = svg(html(universHuelle(InnenAnsicht, F.domaene), props(U, F.titel)), "pu-breit");
      expect(u).toContain(`role="status">${OBJEKTE_NG}</text>`);
      expect(u).not.toContain("Keine Einträge.");
    });
    it("fiche = la carte de la Liste à l'octet, pour chaque objet dessiné", () => {
      karte({});
      const liste = html(InnenAnsicht, props(I, F.titel));
      const karten = [...liste.matchAll(/<article class="pi-karte"[\s\S]*?<\/article>/g)].map((m) => m[0]);
      const M = universModell(I, { domaene: F.domaene });
      for (const g of M.gruppen) {
        if (g.anzahl > 12) continue;   // au-delà de 12, la Liste montre des lignes, pas des cartes
        for (const x of g.objekte) {
          const k = renderToStaticMarkup(<Karte innen={I} o={x.o} onZiel={() => {}} links={(I.links || []).filter((l) => l.von === x.o.id)} treffer={false} />);
          expect(karten).toContain(k);
        }
      }
    });
    it("onglet Liste = le rendu d'avant, tel quel", () => {
      karte({}); const ref = html(InnenAnsicht, props(I, F.titel));
      karte({ [UNIVERS_SCHALTER]: "an" });
      const s = html(universHuelle(InnenAnsicht, F.domaene, { start: "liste" }), props(I, F.titel));
      expect(s.slice(s.indexOf("</div>", s.indexOf('class="pu-reiter"')) + 6)).toBe(`${ref}</div>`);
    });
  });
}
