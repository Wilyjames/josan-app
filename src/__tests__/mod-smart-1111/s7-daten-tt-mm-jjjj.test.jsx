// ============================================================
//  AUDIT D'UN DOMAINE · smart · 11.11.2026 — S7 : Frist, « gültig bis », dates du bilan et du Wörterbuch en TT.MM.JJJJ (jour de Berlin).
//  Banc de COMPORTEMENT (la fonction est jouée, le composant monté) ; monde inventé.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { bilanzFuer } from "../../lib/smart/bilanz.js";
import { JosanSatz } from "../../modules/smart/components/JosanBand.jsx";
import BilanzSchirm from "../../modules/smart/components/BilanzSchirm.jsx";
import WoerterbuchSchirm from "../../modules/smart/components/WoerterbuchSchirm.jsx";
import LageMitarbeiter from "../../modules/smart/components/LageMitarbeiter.jsx";
import { lageMitarbeiter } from "../../lib/smart/lageMitarbeiter.js";

const rendu = (C, p) => renderToStaticMarkup(createElement(C, p));

describe("S7 · les dates se lisent TT.MM.JJJJ, au jour de Berlin", () => {
  it("la Frist d'une phrase de Josan", () => {
    const s = { id: "x:1", regel: "x", dimension: "kompass", schwere: "info", text: "Aufgabe überfällig", namen: [],
      aktion: { view: null, anker: null }, frist: "2026-11-12" };
    const html = renderToStaticMarkup(createElement("ul", null, createElement(JosanSatzOffen, { s })));
    expect(html).toContain("12.11.2026");
    expect(html).not.toContain("2026-11-12");
  });
  it("le bilan : zeitraum et lignes", () => {
    const b = bilanzFuer({ entscheidungenVorher: [], entscheidungenNachher: [], verlauf: [], zeitraum: { von: "2026-11-09", bis: "2026-11-15" },
      aufschuebe: [], akten: [{ id: "a1", grund: "erledigt vor Ort", wer: "Tessa Probe", zeit: "2026-11-09T23:30:00.000Z" }] });
    const html = rendu(BilanzSchirm, { bilanz: b });
    expect(html).toContain("09.11.2026 – 15.11.2026");
    expect(html).toContain("Tessa Probe · 10.11.2026");   // 23:30 UTC = le 10 à Berlin
    expect(html).not.toMatch(/2026-11-\d\d/);
  });
  it("le Wörterbuch : proposé le, accepté le", () => {
    const liste = [
      { id: "a|ort|b", wort: "nordkurve", bedeutung: { art: "ort", name: "BS Nordkurve" }, von: "Tessa Probe", zeit: "2026-11-09T23:30:00.000Z", stand: "vorgeschlagen" },
      { id: "c|ort|d", wort: "suedkurve", bedeutung: { art: "ort", name: "BS Südkurve" }, von: "Tessa Probe", zeit: "2026-11-01T10:00:00.000Z",
        stand: "angenommen", entschiedenVon: "Ilka Muster", entschiedenAm: "2026-11-03T08:00:00.000Z" }];
    const html = rendu(WoerterbuchSchirm, { liste });
    expect(html).toContain("10.11.2026");
    expect(html).toContain("03.11.2026");
    expect(html).not.toMatch(/2026-11-\d\d/);
  });
  it("la Lage du Mitarbeiter : « gültig bis »", () => {
    const jetzt = new Date(2026, 10, 10, 9, 0, 0, 0);
    const lage = lageMitarbeiter({ data: { weeks: [] }, person: { name: "Tessa Probe" }, jetzt, welt: null,
      dossiers: [{ id: "d1", person: { name: "Tessa Probe" }, stueck: { name: "G25", gueltigBis: "2026-11-20", stand: "bald" } }] });
    const html = rendu(LageMitarbeiter, { lage, name: "Tessa Probe", jetzt });
    expect(html, "TÉMOIN : la ligne du Nachweis est rendue").toContain('data-anker="lage-ma-nachweis"');
    expect(html).toContain("gültig bis 20.11.2026");
    expect(html).not.toContain("2026-11-20");
  });
});

/** La phrase avec son « Warum? » ouvert : `JosanSatz` rend la phrase repliée ; on la rend dépliée
 *  (ses crochets tournent dans ce composant-ci). */
function JosanSatzOffen({ s }) {
  const el = JosanSatz({ s });
  return createElement(el.type, { ...el.props, offen: true });
}
