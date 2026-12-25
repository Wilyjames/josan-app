// Z4 · 25.12.2026 — am Fall « Leistungsnachweise fehlen » steht, was angekündigt und was schon angefordert ist.
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import LnStand, { LnStandBild } from "../LnStand1225.jsx";
import { LN_GESTE, lnSaetze, lnStandAn, wann } from "../lnStand1225.js";
const JETZT = Date.parse("2026-12-25T12:00:00Z"), W = "21.12-27.12.26", in_ = (h) => new Date(JETZT + h * 36e5).toISOString();
const A = (bi, h, x = {}) => ({ geste: LN_GESTE, status: "einspruch_frist", einspruch_bis: in_(h), entwurf: { key: `${W}|${bi}|box`, tag: W, bi }, ...x }), R = (bi, h, x = {}) => ({ key: `${W}|${bi}|box`, tag: W, bi, status: "offen", createdAt: in_(h), ...x });
const D = (...l) => l.map((x) => ({ id: `ln:2026-12-21:${x}` })), S = (dinge, auftraege, anfragen, mehr = {}) => lnSaetze(dinge, { auftraege, anfragen, ...mehr }, JETZT);

describe("der Fall sagt, was mit seinen Nachweisen schon läuft", () => {
  it("angekündigt : wie viele davon, wann ; ein anderer Kasten, eine andere Woche oder eine abgelaufene Frist zählt nicht", () => {
    expect(S(D("2-0", "2-1", "3-0"), [A(2, 24), A(9, 24), A(3, -1), A(3, 24, { status: "einspruch" }), A(3, 24, { geste: "x" })], []).angekuendigt).toBe("2 davon fordert Wily morgen um 13:00 Uhr an, wenn niemand Einspruch einlegt.");
    expect(S(D("2-0", "3-0"), [A(2, 24), A(3, 25)], []).angekuendigt).toBe("Beide fordert Wily ab morgen um 13:00 Uhr an, wenn niemand Einspruch einlegt.");
    expect(S([{ id: "ln:2026-12-14:2-0" }], [A(2, 24)], [R(2, -1)])).toMatchObject({ angekuendigt: "", angefordert: "", ungelesen: "" });
  });
  it("angefordert : nur was offen ist, mit der letzten Erinnerung", () => {
    expect(S(D("2-0", "3-0"), [], [R(2, -24), R(3, -5, { status: "erledigt" })]).angefordert).toBe("1 davon ist schon angefordert, zuletzt gestern um 13:00 Uhr.");
    expect(S(D("2-0", "2-1"), [], [R(2, -72, { letzteMahnung: in_(-1) })]).angefordert).toBe("Beide sind schon angefordert, zuletzt heute um 12:00 Uhr.");
    expect(S([{ id: "ln-woche:2026-12-21:2:Beispielhausen" }], [], [R(2, -1)]).angefordert).toBe("Schon angefordert, heute um 12:00 Uhr.");
  });
  it("in der Frist fragt eine Person selbst : dann steht nur noch « schon angefordert », Wily fragt nicht ein zweites Mal", () => {
    expect(S(D("2-0", "3-0"), [A(2, 24), A(3, 24)], [R(2, 0)])).toMatchObject({ angekuendigt: "1 davon fordert Wily morgen um 13:00 Uhr an, wenn niemand Einspruch einlegt.", angefordert: "1 davon ist schon angefordert, zuletzt heute um 13:00 Uhr." });
  });
  it("ein einziger Nachweis, und ein angehaltener Bereich", () => {
    expect(S(D("2-0"), [A(2, 3)], []).angekuendigt).toBe("Wily fordert ihn heute um 16:00 Uhr an, wenn niemand Einspruch einlegt.");
    expect(S(D("2-0"), [A(2, 3)], [], { angehalten: true }).angekuendigt).toBe("Die Anforderung ist angekündigt, aber angehalten, bis der Bereich wieder startet.");
  });
  it("nicht gelesen ist gesagt, nie « nichts »", () => {
    expect(S(D("2-0"), null, []).ungelesen).toBe("was Wily angekündigt hat"); expect(S(D("2-0"), null, null).ungelesen).toBe("was Wily angekündigt hat, was schon angefordert ist"); expect(S(D("2-0"), [], []).ungelesen).toBe("");
  });
  it("Jahreswechsel und Sommerzeit : der Tag in Berlin", () => { expect(wann(Date.parse("2026-12-31T23:30:00Z"), Date.parse("2026-12-31T12:00:00Z"))).toBe("morgen um 00:30 Uhr"); expect(wann(Date.parse("2027-03-28T10:00:00Z"), Date.parse("2027-03-27T10:00:00Z"))).toBe("morgen um 12:00 Uhr"); expect(wann(JETZT + 72 * 36e5, JETZT)).toBe("am 28.12.2026 um 13:00 Uhr"); });
  it("Schalter aus oder andere Ursache : nichts ; leere Sätze : nichts", () => {
    expect(lnStandAn(() => undefined)).toBe(false); expect(lnStandAn((k) => k === "zwilling:angekuendigt_1225")).toBe(true); expect(renderToStaticMarkup(<LnStand loesen={{ ursache: "ln", dinge: D("2-0") }} />)).toBe(""); expect(renderToStaticMarkup(<LnStand loesen={null} />)).toBe("");
    expect(renderToStaticMarkup(<LnStandBild saetze={{ angekuendigt: "", angefordert: "", ungelesen: "" }} />)).toBe(""); expect(renderToStaticMarkup(<LnStandBild klasse="zn-satz" saetze={{ angekuendigt: "A", angefordert: "", ungelesen: "x" }} />)).toBe('<p class="zn-satz" data-ln-stand="angekuendigt">A</p><p class="zn-satz" data-ln-stand="ungelesen">Nicht gelesen: x.</p>');
  });
});
