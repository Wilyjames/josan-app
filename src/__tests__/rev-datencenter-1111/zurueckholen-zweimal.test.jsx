// ============================================================
//  REV-DATENCENTER 1111 · A5 — DEUX « ZURÜCKHOLEN » RAPIDES.
//
//  Chaque geste recopiait l'état DU CLIC (`{ ...rep }`) : deux Auffälligkeiten
//  rangées, deux « Zurückholen » avant la première réponse → la seconde
//  réponse réécrivait la première dans la liste « zurückgestellt ». Le
//  magasin l'avait libérée, l'écran la montrait encore rangée.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("react", async (orig) => {
  const { reactDoppel } = await import("../mod-datencenter-1111/_werkbank.js");
  return reactDoppel(await orig());
});
const { krochenNeu, rendern, mitAnker, textVon } = await import("../mod-datencenter-1111/_werkbank.js");
const { default: Auff } = await import("../../modules/datencenter/components/DatencenterAuffaelligkeiten.jsx");
const { faktVon } = await import("../../modules/datencenter/zurueckstellung.js");

const A1 = { id: "an-1", art: "doppelt", text: "Auffälligkeit Eins", wurzeln: ["w1"], werte: {} };
const A2 = { id: "an-2", art: "doppelt", text: "Auffälligkeit Zwei", wurzeln: ["w2"], werte: {} };
const tick = () => new Promise((r) => setTimeout(r, 0));
let warten;
const tuer = { reportLesen: async () => null, zurueckstellen: async () => ({ ok: true, modus: "lokal" }),
  zurueckholen: (id) => new Promise((r) => { warten[id] = r; }) };
const props = () => ({ auffaelligkeiten: { anomalien: [A1, A2] }, darfSchreiben: true, toast: () => {}, heute: "2026-11-11", tuer,
  zurueckgestellt: { "an-1": { bis: "2026-12-01", fakt: faktVon(A1) }, "an-2": { bis: "2026-12-01", fakt: faktVon(A2) } } });
beforeEach(() => { krochenNeu(); warten = {}; });

describe("A5 · deux « Zurückholen » avant la première réponse", () => {
  it("les deux reviennent dans la liste active", async () => {
    let k = rendern(Auff, props());
    expect(mitAnker(k, "datencenter.auffaelligkeit.geparkt")).toHaveLength(2);
    const [b1, b2] = mitAnker(k, "datencenter.auffaelligkeit.zurueckholen");
    b1.el.props.onClick(); b2.el.props.onClick();
    warten["an-1"]({ ok: true }); await tick();
    warten["an-2"]({ ok: true }); await tick();
    k = rendern(Auff, props());
    expect(mitAnker(k, "datencenter.auffaelligkeit.geparkt").map((n) => textVon(n.el))).toEqual([]);
    expect(mitAnker(k, "datencenter.auffaelligkeit")).toHaveLength(2);
  });
});
