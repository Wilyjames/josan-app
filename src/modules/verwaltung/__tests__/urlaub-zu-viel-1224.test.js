// 24.12.2026 — wer im Vorjahr zu viel Urlaub nahm : genannt, abgezogen erst auf Klick, und zurück. Alles erfunden.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import UrlaubZuViel from "../components/UrlaubZuViel.jsx";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { jahresUebergang } from "../logic.js";
import { zuVielGenommen, zuVielSatz } from "../urlaubZuViel1224.js";
const now = new Date("2027-01-02T09:00:00Z"), M = (id, o = {}) => ({ id, name: `Person ${id}`, eintritt: "2022-01-01", urlaubTage: 24, ...o }), K = (genommen, o = {}) => ({ jahr: 2026, anspruch: 24, genommen, uebertrag: 0, ...o });
const opts = () => ({ standard: 24, belegtDurch: {} }), rufe = (mitarbeiter, urlaubKonto, kontoOpts = opts) => zuVielGenommen({ mitarbeiter, urlaubKonto, now, kontoOpts }).map(({ ma, ...z }) => ({ id: ma.id, ...z }));
const gebucht = (k) => jahresUebergang(k, 2027, opts()).konto;
beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(now); _readFromFuerBank({ "urlaub:jahreswechsel_18h": "an", "urlaub:dezember_korrektur_1223": "an", "urlaub:uebertrag_minus_1223": "an" }); });
afterEach(() => { vi.useRealTimers(); _readFromFuerBank({}); });
describe("mehr Urlaub genommen als zustand", () => {
  it("vor dem Buchen und danach : nur wer im Minus war", () => {
    const l = [M("a"), M("b")]; expect(rufe(l, { a: K(26), b: K(24) })).toEqual([{ id: "a", vorjahr: 2026, tage: 2, gebucht: false, abgezogen: false, ziel: -2 }]);
    expect(rufe(l, { a: gebucht(K(26.5)), b: gebucht(K(20)) })).toEqual([{ id: "a", vorjahr: 2026, tage: 2.5, gebucht: true, abgezogen: false, ziel: -2.5 }]);
  });
  it("abgezogen wird erkannt ; eine andere Zahl von Hand ist schon entschieden", () => {
    const k = gebucht(K(26)); expect(rufe([M("a")], { a: { ...k, uebertrag: -2 } })[0]).toMatchObject({ abgezogen: true, tage: 2 }); expect(rufe([M("a")], { a: { ...k, uebertrag: -1 } })).toEqual([]);
  });
  it("wer ausgetreten ist, steht nicht da ; wer zurückkam, schon", () => {
    expect(rufe([M("a", { austritt: "2026-10-31" })], { a: K(26) })).toEqual([]); expect(rufe([M("a", { austritt: "2020-10-31" })], { a: K(26) })).toHaveLength(1);
  });
  it("ein kranker Tag mit AU, danach gemeldet, macht aus zwei Tagen einen", () => {
    const k = gebucht(K(26, { gebuchteAntraege: { u: { tageListe: ["2026-12-14", "2026-12-15"] } } })); expect(rufe([M("a")], { a: k }, () => ({ standard: 24, belegtDurch: { "2026-12-14": "Krank" } }))[0]).toMatchObject({ tage: 1, ziel: -2 });
  });
  it("gezeichnet : wer ändern darf, sieht den Knopf ; wer nicht darf, liest nur ; vor dem Buchen kein Knopf", () => {
    const z = (k, o = {}) => renderToStaticMarkup(h(UrlaubZuViel, { vw: { urlaubKonto: { a: k }, urlaubSpeichern: () => {} }, mitarbeiter: [M("a")], now, kontoOpts: opts, faktenDa: true, ...o })), k = gebucht(K(26));
    expect(z(k)).toContain("Von 2027 abziehen"); expect(z({ ...k, uebertrag: -2 })).toContain("Rückgängig"); const lesen = z(k, { wacheFehler: "nur lesen" }); expect(lesen).toContain("2 Tage"); expect(lesen).not.toContain("<button");
    expect(z(K(26))).toContain("Abziehen geht nach dem Jahreswechsel."); expect(z(K(26))).not.toContain("<button"); expect(z(k, { faktenDa: false })).toBe("");
  });
  it("der Satz", () => { expect(zuVielSatz(1, 2026)).toBe("1 Person hat 2026 mehr Urlaub genommen, als ihr zustand."); expect(zuVielSatz(3, 2026)).toBe("3 Personen haben 2026 mehr Urlaub genommen, als ihnen zustand."); });
});
