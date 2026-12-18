// QUELLEN R3 + E4 (LISTE-RESTE-V2-1218 §A E4, §B R3 ; concept 13.3, 13.6) — chaque élément porte « Stand hh:mm · Quelle »
// et un des 6 états ; date de lecture ; S−1 / S+1 ; « Neu lesen » ; paie jamais lue ; clé concept:v2_quellen_1218 AUS =
// identique à l'octet.
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { reinheit } from "../../kern/__tests__/reinheit.js";
import {
  quellStempel, stempelVereinen, elementeStempeln, stempelAusInnen, nachbarText, standText, istLohnQuelle,
  ZUSTAENDE, V2_QUELLEN_SCHALTER, v2QuellenAn,
} from "../stempel.js";
import { QuellStempel } from "../QuellStempel.jsx";

const AN = () => true;
const AUS = () => false;
const T0 = Math.floor(Date.UTC(2026, 11, 15, 13, 5) / 60000);    // 15.12. 14:05 Berlin
const JETZT = Math.floor(Date.UTC(2026, 11, 15, 15, 0) / 60000); // 15.12. 16:00 Berlin
const GESTERN = T0 - 24 * 60;                                     // 14.12. 14:05 Berlin
afterEach(() => schalterLeserSetzen(null));

describe("concept 13.3 — les 6 états, par élément", () => {
  it("gelesen : « Stand hh:mm · Quelle » (même jour)", () => {
    const s = quellStempel({ quelle: "Wochenplan", gelesen: true, um: T0 }, { jetzt: JETZT });
    expect(s.zustand).toBe("gelesen");
    expect(s.text).toBe("Stand 14:05 · Wochenplan");
    expect(s.neuLesen).toBe(false);
  });
  it("date de lecture : autre jour → « Stand TT.MM. hh:mm » ; jetzt inconnu → date aussi", () => {
    expect(quellStempel({ quelle: "Stammdaten", gelesen: true, um: GESTERN }, { jetzt: JETZT }).text).toBe("Stand 14.12. 14:05 · Stammdaten");
    expect(quellStempel({ quelle: "Stammdaten", gelesen: true, um: T0 }).text).toBe("Stand 15.12. 14:05 · Stammdaten");
  });
  it("teilweise, veraltet (seulement avec une durée passée), widerspruch, nicht gelesen, nicht erlaubt", () => {
    const st = (q) => quellStempel(q, { jetzt: JETZT });
    expect(st({ quelle: "Wochenplan", gelesen: true, um: T0, vollstaendig: false }).text).toBe("Stand 14:05 · Wochenplan · teilweise");
    expect(st({ quelle: "Material", gelesen: true, um: T0, maxAlter: 60 }).zustand).toBe("veraltet");
    expect(st({ quelle: "Material", gelesen: true, um: T0 }).zustand).toBe("gelesen");   // aucune durée → jamais « veraltet » inventé
    expect(st({ quelle: "Fuhrpark", gelesen: true, um: T0, widerspruch: true }).zustand).toBe("widerspruch");
    const ng = st({ quelle: "Unterkünfte", gelesen: false });
    expect(ng.text).toBe("Stand nicht gemessen · Unterkünfte · nicht gelesen");
    expect(ng.neuLesen).toBe(true);
    const ne = st({ quelle: "Verwaltung", gelesen: true, um: T0, erlaubt: false });
    expect(ne).toMatchObject({ zustand: "nicht erlaubt", um: null, text: "Verwaltung · nicht erlaubt", neuLesen: false });
    expect(ne.text).not.toMatch(/\d/);
  });
  it("les 6 états sont tous atteignables et seulement eux", () => {
    const vus = new Set([
      { quelle: "A", gelesen: true, um: T0 }, { quelle: "A", gelesen: true, um: T0, vollstaendig: false },
      { quelle: "A", gelesen: true, um: T0, maxAlter: 1 }, { quelle: "A", gelesen: false },
      { quelle: "A", gelesen: true, widerspruch: true }, { quelle: "A", erlaubt: false },
    ].map((q) => quellStempel(q, { jetzt: JETZT }).zustand));
    expect([...vus].sort()).toEqual([...ZUSTAENDE].sort());
  });
  it("sans source : rien d'inventé", () => {
    expect(quellStempel({}).text).toBe("Stand nicht gemessen · Quelle nicht angegeben · nicht gelesen");
  });
});

describe("paie : jamais ouverte, toujours « nicht gelesen »", () => {
  it("même déclarée lue avec une heure : nicht gelesen, sans heure, sans bouton", () => {
    for (const n of ["Lohn", "Lohnsätze", "Gehalt", "Vergütung", "Stundensatz"]) {
      const s = quellStempel({ quelle: n, gelesen: true, um: T0 }, { jetzt: JETZT });
      expect(s, n).toMatchObject({ zustand: "nicht gelesen", um: null, lohn: true, neuLesen: false, text: `${n} · nicht gelesen` });
    }
    expect(istLohnQuelle("Wochenplan")).toBe(false);
  });
  it("le tampon AN n'offre pas « Neu lesen » pour la paie", () => {
    const html = r(h(QuellStempel, { an: AN, quelle: { quelle: "Lohn", gelesen: false }, onNeuLesen: () => {} }));
    expect(html).not.toContain("data-v2-stempel-neu-lesen");
    expect(html).toContain("Lohn · nicht gelesen");
  });
  it("aucun import de paie, aucun réseau (chaîne transitive)", () => {
    const PAIE = /(^|\/)(lohn[^/]*|lohnsaetze[^/]*)\.(m?jsx?)$|\/src\/lib\/lohn|\/src\/modules\/lohn\/|AbwesenheitenView\.jsx$|\/woche\.js$|vertretungQuelle\.js$/;
    const x = reinheit(path.resolve(__dirname, "../stempel.js"));
    expect(x.verboten).toEqual([]);
    expect(x.dateien.filter((f) => PAIE.test(f))).toEqual([]);
  });
});

describe("plusieurs sources par élément, et écrans V2", () => {
  it("l'état le moins sûr l'emporte, la lecture la plus ancienne date l'élément", () => {
    const a = quellStempel({ quelle: "Wochenplan", gelesen: true, um: T0 }, { jetzt: JETZT });
    const b = quellStempel({ quelle: "Stammdaten", gelesen: true, um: T0 - 30, vollstaendig: false }, { jetzt: JETZT });
    expect(stempelVereinen([a, b], { jetzt: JETZT }).text).toBe("Stand 13:35 · Wochenplan + Stammdaten · teilweise");
  });
  it("elementeStempeln : copie, source absente = nicht gelesen", () => {
    const el = [{ id: "s:1", quelle: "Wochenplan" }, { id: "s:2", quellen: ["Wochenplan", "Material"] }, { id: "s:3" }];
    const lesungen = { Wochenplan: { gelesen: true, um: T0 } };
    const out = elementeStempeln(el, lesungen, { jetzt: JETZT });
    expect(out.map((e) => e.stempel.text)).toEqual([
      "Stand 14:05 · Wochenplan",
      "Stand 14:05 · Wochenplan + Material · nicht gelesen",
      "Stand nicht gemessen · Quelle nicht angegeben · nicht gelesen",
    ]);
    expect(el[0].stempel).toBeUndefined();
  });
});

describe("Planspiel : l'état des intérieurs (gelesen / nicht gelesen / fehler) → 6 états", () => {
  it("traduction, heure de l'hôte, refus sans détail", () => {
    const stand = { heute: "2026-12-15", kw: 51, quellen: { weeks: "gelesen", fuhrpark: "fehler", material: "nicht gelesen", verwaltung: "verweigert" } };
    const s = stempelAusInnen(stand, { zeiten: { weeks: T0, fuhrpark: T0 }, jetzt: JETZT });
    expect(s.weeks.text).toBe("Stand 14:05 · weeks");
    expect(s.fuhrpark.zustand).toBe("nicht gelesen");
    expect(s.material.text).toBe("Stand nicht gemessen · material · nicht gelesen");
    expect(s.verwaltung.text).toBe("verwaltung · nicht erlaubt");
    expect(stempelAusInnen(null)).toEqual({});
  });
});

describe("concept 13.6 — S−1 / S+1 et « Neu lesen »", () => {
  it("S−1 / S+1 lues ou non, avec leurs dates", () => {
    const weeks = [{ monday: "2026-12-14T11:00:00.000Z" }, { monday: "2026-12-07T11:00:00.000Z" }];
    expect(nachbarText(weeks, "2026-12-14").text).toBe("S−1 07.12.–13.12.: gelesen · S+1 21.12.–27.12.: nicht gelesen");
    expect(nachbarText(weeks, "")).toBe(null);
  });
  it("AN : tampon, semaines et bouton (seulement si l'hôte donne son geste)", () => {
    const st = quellStempel({ quelle: "Wochenplan", gelesen: true, um: T0, vollstaendig: false }, { jetzt: JETZT });
    const html = r(h(QuellStempel, { an: AN, stempel: st, wochen: { text: "S−1 07.12.–13.12.: gelesen" }, onNeuLesen: () => {} }));
    expect(html).toContain('data-zustand="teilweise"');
    expect(html).toContain("Stand 14:05 · Wochenplan · teilweise");
    expect(html).toContain("S−1 07.12.–13.12.: gelesen");
    expect(html).toContain("data-v2-stempel-neu-lesen");
    expect(r(h(QuellStempel, { an: AN, stempel: st }))).not.toContain("data-v2-stempel-neu-lesen");
    expect(r(h(QuellStempel, { an: AN, stempel: st, onNeuLesen: () => {}, liest: true }))).toContain("Wird gelesen …");
  });
  it("standText : nicht gemessen sans heure", () => {
    expect(standText(null, JETZT)).toBe("Stand nicht gemessen");
  });
});

describe("clé concept:v2_quellen_1218 AUS = identique à l'octet", () => {
  it("clé absente : rien rendu ; un hôte qui le monte rend les mêmes octets", () => {
    schalterLeserSetzen(() => ({}));
    expect(v2QuellenAn()).toBe(false);
    const st = quellStempel({ quelle: "Wochenplan", gelesen: true, um: T0 }, { jetzt: JETZT });
    expect(r(h(QuellStempel, { stempel: st, onNeuLesen: () => {} }))).toBe("");
    const ohne = r(h("li", { "data-x": "1" }, "Schicht"));
    const mit = r(h("li", { "data-x": "1" }, "Schicht", h(QuellStempel, { stempel: st })));
    expect(mit).toBe(ohne);
    expect(r(h(QuellStempel, { an: AUS, stempel: st }))).toBe("");
  });
  it("clé AN : le tampon apparaît", () => {
    schalterLeserSetzen(() => ({ [V2_QUELLEN_SCHALTER]: "an" }));
    expect(v2QuellenAn()).toBe(true);
    expect(r(h(QuellStempel, { quelle: { quelle: "Wochenplan", gelesen: true, um: T0 }, jetzt: JETZT }))).toContain("Stand 14:05 · Wochenplan");
  });
  it("fiche de clé avec **Profil**, Rückweg et banc ; UI sans <select> ni px", () => {
    const fiche = fs.readFileSync(path.resolve(process.cwd(), "docs/schalter/concept-v2-quellen-1218.md"), "utf8");
    expect(fiche).toMatch(/^\*\*Profil\*\* :/m);
    expect(fiche).toMatch(/Rückweg/);
    expect(fiche).toContain("quellen-stempel-1218.test.jsx");
    for (const f of ["../QuellStempel.jsx", "../stempel.js"]) {
      const src = fs.readFileSync(path.resolve(__dirname, f), "utf8");
      expect(src, f).not.toMatch(/<select/);
      expect(src.replace(/\b1px\b/g, ""), f).not.toMatch(/\d+px\b/);
    }
  });
});
