// ============================================================
//  REVUE einsatzsteuerung 11.11 · R11 — TRANCHÉ (délégation du 10.11) :
//  le compteur « Plan senden » garde ses DEUX dettes (décision du 24.10,
//  banc sim5) ; la phrase devient vraie quand une modification attend :
//  « haben den aktuellen Plan noch nicht erhalten ». Jamais reçu : phrase
//  inchangée. Monde inventé.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { emptyBlock } from "../../lib/woche.js";
import { kopieStempeln } from "../../lib/planKopie.js";
import { wKey } from "../../modules/bestaetigung/logic.js";
import PlanSendenZeile from "../../modules/einsatzsteuerung/components/PlanSendenKnopf.jsx";

const W = { tag: "26.10-01.11.26", monday: "2026-10-25T23:00:00.000Z" };
const AM = "2026-10-24T10:41:00.000Z";
function woche(uhrzeit) {
  const b = emptyBlock();
  b.titles = Array(7).fill("Teststadt Bf");
  b.days[0] = { ...b.days[0], uhrzeit, kunde: "Testkunde" };
  b.pers = [{ perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) }];
  b.pers[0].perDay[0] = { funktion: "300 SAS", gemeldet: "Anna Test", abgerechnet: "", auto: "" };
  return { ...W, blocks: [b] };
}
const zeile = (week, waState) => renderToStaticMarkup(createElement(PlanSendenZeile, {
  data: { stammdaten: { mitarbeiter: [{ id: "ma-a", name: "Anna Test" }] }, weeks: [week] }, week, wi: 0,
  hinweise: [], drole: "einsatzleiter", toast: () => {}, setMsgs: () => {}, setWaState: () => {}, waState }));

describe("R11 · la phrase du compteur", () => {
  it("reçu puis Schicht changée : 1 / 1 « aktuellen Plan », bouton (1), pastille", () => {
    const gesendet = kopieStempeln(woche("21:00-05:00"), ["Anna Test"], AM);
    const geaendert = JSON.parse(JSON.stringify(gesendet));
    geaendert.blocks[0].days[0].uhrzeit = "06:00-14:00";
    const html = zeile(geaendert, { [wKey(W.tag, "Anna Test")]: AM });
    expect(html).toMatch(/1 \/ 1 haben den aktuellen Plan noch nicht erhalten/);
    expect(html).toMatch(/Plan an alle senden \(1\)/);
    expect(html).toMatch(/1 Änderungen noch nicht gesendet/);
  });
  it("jamais reçu : phrase inchangée", () => {
    expect(zeile(woche("21:00-05:00"), {})).toMatch(/1 \/ 1 haben den Plan noch nicht erhalten/);
  });
});
