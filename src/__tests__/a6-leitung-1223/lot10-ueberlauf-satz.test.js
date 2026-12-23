// Le débordement du PDF d'un LN nomme son champ. Données inventées.
import { describe, it, expect } from "vitest";
import { gedruckterPlan, ueberlaufSatz } from "../../lib/dokument/ueberlaufSatz.js";
const lang = "Probebaustellenbezeichnungohneleerzeichenundsehrlang";
describe("Text läuft über", () => {
  it("nomme le champ et son texte, une fois chacun", () => {
    const u = { ort: "kopf", feld: "baustelle", label: "Baustelle:", text: lang };
    expect(ueberlaufSatz({ ueberlaeufe: [u, u, { ort: "unterschrift", label: "Bauüberwachung", text: "Bauüberwachung" }] })).toBe(`Text läuft über: Baustelle („${lang.slice(0, 39)}…“), Bauüberwachung. Bitte kürzen.`);
  });
  it("trois champs au plus, puis leur nombre ; une page trop haute se dit", () => {
    const f = ["A", "B", "C", "D", "E"].map((label) => ({ label, text: "x" }));
    expect(ueberlaufSatz({ ueberlaeufe: f })).toBe("Text läuft über: A („x“), B („x“), C („x“) und 2 weitere. Bitte kürzen.");
    expect(ueberlaufSatz({ ueberlaeufe: [{ ort: "seite", hoehe: 900 }] })).toContain("ein Abschnitt ist höher als eine Seite");
  });
  it("rien ne déborde : rien n'est dit", () => { expect(ueberlaufSatz({ ueberlaeufe: [] })).toBe(""); expect(ueberlaufSatz(null)).toBe(""); });
});
describe("la mesure est celle de la feuille imprimée", () => {
  const plan = { seiten: 2, unterschriften: [], ueberlaeufe: [{ ort: "tabelle", feld: "bemerkungen", label: "Bemerkungen", text: "2 x Rottenwarngerät" }] };
  it("sur l'original : seul ce que le formulaire a coupé ; sur la feuille de la maison : la mesure d'avant", () => {
    expect(gedruckterPlan(plan, { original: "fwd", gekuerzt: [] }).ueberlaeufe).toEqual([]);
    expect(ueberlaufSatz(gedruckterPlan(plan, { original: "fwd", gekuerzt: [{ seite: 3, ort: "zeile.bemerkungen", text: "zu lang" }] }))).toBe("Text läuft über: Seite 3 („zu lang“). Bitte kürzen.");
    expect(gedruckterPlan(plan, { original: null })).toBe(plan); expect(gedruckterPlan(null, { original: "fwd" })).toBe(null);
  });
});
