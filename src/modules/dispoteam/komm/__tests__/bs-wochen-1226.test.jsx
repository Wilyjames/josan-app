// ZWILLING-SMART-4 · 26.12.2026 — am Samstag sieht das Büro auch den Chat der Baustelle vom Montag (komm:baustellen_wochen_1226). ERFUNDENE DATEN.
import { afterEach, describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { unpackWeek } from "../../../../lib/woche.js";
import { wochenFaeden } from "../../../chat/logic.js";
import { queryClient } from "../../../../data/queryClient.js";
import KommTeam from "../KommTeam.jsx";
import { BS_WOCHEN_SCHALTER, bsFaedenVon, bsZeilen } from "../bsWochen1226.js";
const woche = (tag, monday, ort) => unpackWeek({ tag, monday, blocks: [{ a: "", t: Array(7).fill(ort), d: Array.from({ length: 7 }, () => ["07:00-15:00", "Kunde", "", "", "", "", "", "", "", "", "", "", ""]), p: [Array.from({ length: 7 }, () => ["150 SA", "Erfunden Eins", "", "", "ma-1", ""])] }] });
const A = woche("KW52", "2099-12-20T23:00:00.000Z", "Probe Nord"), B = woche("KW53", "2099-12-27T23:00:00.000Z", "Probe Süd"), C = woche("KW2", "2100-01-10T23:00:00.000Z", "Probe West");
const jetzt = new Date("2099-12-26T09:00:00Z"), weeks = [A, B, C], ort = (l) => l.map((f) => f.baustelle), idVon = (w) => wochenFaeden(w)[0].id;
afterEach(() => schalterLeserSetzen(null));
describe("die Chats der Baustellen am Samstag", () => {
  it("AUS : nur die gezeigte Woche ; EIN : auch die nächste, nicht die übernächste", () => {
    expect(ort(bsFaedenVon({ week: A, weeks, jetzt }))).toEqual(["Probe Nord"]);
    expect(ort(bsFaedenVon({ week: A, weeks, jetzt, an: true }))).toEqual(["Probe Nord", "Probe Süd"]);
    expect(ort(bsFaedenVon({ week: C, weeks, jetzt, an: true }))).toEqual(["Probe West", "Probe Nord", "Probe Süd"]);
  });
  it("die Glocke nennt einen Chat : aus jeder geladenen Woche, einmal", () => {
    expect(ort(bsFaedenVon({ week: A, weeks, jetzt, an: true, offen: [idVon(C)] }))).toEqual(["Probe Nord", "Probe Süd", "Probe West"]);
    expect(bsFaedenVon({ week: A, weeks, jetzt, an: true, offen: ["bs:" + idVon(A), "team", null] })).toHaveLength(2);
  });
  it("in der Liste nur, wo jemand schrieb, mit der KW im Titel ; die eigene Woche wie immer", () => {
    const l = bsFaedenVon({ week: A, weeks, jetzt, an: true }), z = (u, letzte = null) => bsZeilen(l.map((faden, i) => ({ faden, u: i ? u : 0, letzte: i ? letzte : null }))).map((b) => b.faden.baustelle);
    expect(z(0)).toEqual(["Probe Nord"]); expect(z(1)).toEqual(["Probe Nord", "Probe Süd · KW 53"]); expect(z(0, { text: "Hallo" })).toEqual(["Probe Nord", "Probe Süd · KW 53"]);
  });
  it("die Glocke öffnet den Chat einer anderen Woche ; AUS wie bisher nicht", () => {
    const html = () => renderToStaticMarkup(<QueryClientProvider client={queryClient}><KommTeam ich={{ email: "gf@bank.test", kontoId: "k", name: "Gina Führung", drole: "chefin" }} dispoProfiles={{}} dispoMsgs={[]} praesenz={{}} week={A} data={{ weeks, stammdaten: { mitarbeiter: [] } }} anfr={() => {}} anfrAuf={1} onFokusVerbraucht={() => {}} fokusKonvId={idVon(C)} /></QueryClientProvider>);
    expect(html()).not.toContain('data-anker="team.baustelle.kopf"');
    schalterLeserSetzen(() => ({ [BS_WOCHEN_SCHALTER]: "an" })); expect(html()).toContain('data-anker="team.baustelle.kopf"');
  });
});
