// S2 26.12.2026 (COORD) — « Zur Quelle » führt zum selben Betrag : der Zeitraum und der Reiter der Antwort reisen mit. In der App misst es scripts/josan-handeln-1223/geld-schirm.mjs.
import { describe, expect, it } from "vitest";
import { zeitFein, zieleFein } from "../../lib/assistent/wissen/fragen/zielFein1226.js"; import { erkennen } from "../../lib/assistent/wissen/fragen/erkennen.js";
import { zielWuenschen, zielWunsch, zielWunschHoeren } from "../../lib/navigation/zielWunsch1226.js"; import { zahlenKarte } from "../../modules/assistent/antwortPremium/zahlen.js"; import { PERIODEN } from "../../modules/statistik/logic.js";
const jetzt = new Date("2026-12-26T10:00:00+01:00"), zeit = (s) => erkennen(`⇢wi-f34 ${s}`, { woerter: {}, jetzt, saetze: [] }).zeit;
describe("der Zeitraum der Frage, in den Worten des Schirms", () => {
  it.each([["Kosten im November", { periode: "monat", anker: "2026-11-15" }], ["Kosten im Dezember", { periode: "monat", anker: "2026-12-15" }], ["Was ist offen", { periode: "jahr", anker: "2026-12-26" }]])("%s", (s, z) => { expect(zeitFein(zeit(s))).toEqual(z); expect(PERIODEN).toContain(z.periode); });
  it("das beste Quartal öffnet dieses Quartal", () => expect(zeitFein(zeit("Kosten dieses Jahr"), "2026: Am besten war das 3. Quartal mit 5,00 € Minus.")).toEqual({ periode: "quartal", anker: "2026-08-15" }));
});
describe("das Ziel der Antwort", () => {
  const a = (view, mehr = {}) => ({ kopf: "x", ziel: { view, ...mehr }, zeilen: [{ text: "y", ziel: { view } }] });
  it("die Rentabilität öffnet mit dem Monat, auch von jeder Zeile aus", () => { const r = zieleFein("wi-f34", a("rentab"), { zeit: zeit("Kosten im November") }); expect(r.ziel.zeit.anker).toBe("2026-11-15"); expect(r.zeilen[0].ziel.zeit.anker).toBe("2026-11-15"); });
  it("die Miete steht unter Verträge", () => expect(zieleFein("unt-f10", a("unterkunft"), { zeit: zeit("Kosten im November") }).ziel).toEqual({ view: "unterkunft", reiter: "vertraege", zeit: { periode: "monat", anker: "2026-11-15" } }));
  it("die Rechnungen nur, wenn das Profil den Schirm hat", () => { expect(zieleFein("wi-f10", a("finanzen"), {}, ["ln", "finanzen"]).ziel).toEqual({ view: "ln", unteransicht: "rechnung" }); expect(zieleFein("wi-f10", a("finanzen"), {}, ["finanzen"]).ziel).toEqual({ view: "finanzen" }); });
  it("ein genaues Ziel bleibt, wie es ist", () => expect(zieleFein("wi-f10", a("projekte", { projektId: "p" }), {}, ["ln"]).ziel).toEqual({ view: "projekte", projektId: "p" }));
});
describe("der Wunsch", () => {
  it("gilt kurz und nur für seinen Schirm", () => { let n = 0; const weg = zielWunschHoeren(() => { n += 1; }); zielWuenschen({ view: "rentab", zeit: { periode: "monat", anker: "2026-11-15" } }, 1000); expect(n).toBe(1); weg();
    expect(zielWunsch("rentab", 2000).zeit.periode).toBe("monat"); expect(zielWunsch("plan", 2000)).toBeNull(); expect(zielWunsch("rentab", 60000)).toBeNull(); zielWuenschen({ view: "rentab" }, 2000); expect(zielWunsch("rentab", 2000)).toBeNull(); });
});
it("« Geld im Januar » meint im Dezember den kommenden Januar ; Kosten im November den vergangenen", () => {
  const z = (s) => erkennen(`⇢wi-f30 ${s}`, { woerter: {}, jetzt, saetze: [] }).zeit.monat; expect(z("Wie viel Geld kommt im Januar rein?")).toBe("2027-01"); expect(z("Rechnungen im Januar geschrieben")).toBe("2026-01"); });
it("das Eurozeichen bleibt beim Betrag", () => expect(JSON.stringify(zahlenKarte("Projekt Eins: Es ist kein Budget eingetragen. Bekannte Kosten bis jetzt: 35.134,87 €.") || "")).not.toMatch(/"wort":"[^"]*€"/u));
