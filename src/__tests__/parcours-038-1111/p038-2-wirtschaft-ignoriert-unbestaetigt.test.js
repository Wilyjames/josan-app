// VERT (M1.c-stat, 11.11.2026) : repris de a/parcours-038-1111 @847d81d90c, renommé sans .rouge — corrigé dans statistik (wirtschaft.js, Wirtschaft.jsx, WirtschaftCockpit.jsx). Ce qui suit est le constat d'origine.
// AVANT : : Wirtschaft (Defizit-Analyse) dit « Defizit bestätigt · 83 % Datenvollständigkeit » pour BÜ Wiesloch
// quand Controlling, même Baustelle, même période, dit « Datenqualität 60 % — 42 Schichten nicht bestätigt — Lohn
// vorläufig » — à verdir par la correction dans src/modules/statistik/wirtschaft.js:1429-1446 (lueckenJeBaustelle)
// et src/modules/statistik/components/Wirtschaft.jsx:187.
//
// LUECKE_ARTEN (wirtschaft.js:752) définit « stunden_offen — Stunden noch nicht bestätigt » ; aucun producteur ne
// l'émet : lueckenJeBaustelle ne connaît que rechnung_fehlt, betrag_unbekannt, nicht_zugeordnet, regel_fehlt. Le
// pourcentage de Wirtschaft ignore donc les heures non confirmées que Controlling compte (WirtschaftCockpit.jsx:169).
import { describe, it, expect } from "vitest";
import { lueckenJeBaustelle, vollstaendigkeit, defizitUrteil } from "../../modules/statistik/wirtschaft.js";

const zeile = { baustelle: "BÜ Wiesloch", erloes: 1760.87, kosten: 4466.25, gewinn: -2705.38, pauschalUmlage: 0, anzahl: 42 };
const stufen = { erbrachtOffen: { teile: [] }, fakturiert: { unbekannt: [] } };

describe("p038-2 · Wirtschaft : nicht bestätigte Schichten sind eine Lücke", () => {
  it("lueckenJeBaustelle nennt « Stunden noch nicht bestätigt », wenn Schichten offen sind", () => {
    const l = lueckenJeBaustelle({ zeile, stufen, vergleich: null, unbestaetigt: 42 });
    expect(l.map((x) => x.art)).toContain("stunden_offen");
  });
  it("die Vollständigkeit sinkt unter 100 % und der Verdikt nennt die Lücke", () => {
    const v = vollstaendigkeit({ luecken: lueckenJeBaustelle({ zeile, stufen, vergleich: null, unbestaetigt: 42 }) });
    expect(v.prozent).toBeLessThan(100);
    expect(defizitUrteil({ ergebnis: zeile.gewinn, vollstaendig: v }).vollstaendigkeit.luecken.map((x) => x.wort))
      .toContain("Stunden noch nicht bestätigt");
  });
  it("témoin : sans Schicht offene, rien n'est inventé", () => {
    expect(lueckenJeBaustelle({ zeile, stufen, vergleich: null, unbestaetigt: 0 })).toEqual([]);
  });
});
