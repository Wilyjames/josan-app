// S5-LAGE · 23.12.2026 — ein Tag abgelehnt, der andere angenommen : nur der abgelehnte fehlt. Alles erfunden.
import { describe, it, expect } from "vitest";
import { emptyBlock } from "../../../lib/woche.js";
import { lnKey } from "../logic.js";
import { ausKlassisch, kaestenAusWochen } from "../postfachAdapter.js";
import { lnTafelStaende } from "../lnTafelStand.js";
import { postfachRechnen } from "../postfachLage.js";
import { KONTROLLE_ABGELEHNT, KONTROLLE_KLASSISCH } from "../postfach.js";
const TAG = "21.09-27.09.26", woche = () => { const b = emptyBlock(); for (const d of [0, 1]) { b.titles[d] = "P-Baustelle"; b.days[d] = { ...b.days[d], uhrzeit: "06:00-14:00", kunde: "P-Kunde", anr: "A-1" }; } return { tag: TAG, monday: new Date(2026, 8, 21).toISOString(), blocks: [b] }; };
const rec = (st, fileId, x = {}) => ({ st, fileId, fname: `${fileId}.pdf`, wer: "P-Mia", ts: "2026-09-23T08:00:00.000Z", ...x });
const lies = (a, b) => { const ln = { [lnKey(TAG, 0, 0)]: a, [lnKey(TAG, 0, 1)]: b }, w = [woche()]; return ausKlassisch(ln, { kaesten: kaestenAusWochen(w), tafel: lnTafelStaende(w, ln) }).eintraege.map((e) => [e.tageNr.join(), e.lesung.kontrolle]); };
describe("die Woche hat einen abgelehnten Tag", () => {
  it("der angenommene Tag bleibt angenommen", () => { expect(lies(rec("geprueft", "f1"), rec("abgelehnt", "f2"))).toEqual([["0", "klassisch_geprueft"], ["1", "abgelehnt"]]); expect(lies(rec("abgelehnt", "f1"), rec("geprueft", "f2"))).toEqual([["0", "abgelehnt"], ["1", "klassisch_geprueft"]]); });
  it("ein und dasselbe Blatt für beide Tage, einmal abgelehnt : abgelehnt, wie bisher", () => { for (const [a, b] of [["geprueft", "abgelehnt"], ["abgelehnt", "geprueft"]]) expect(lies(rec(a, "f1"), rec(b, "f1"))).toEqual([["0,1", "abgelehnt"]]); });
  it("im Postfach selbst : ein angenommenes und ein abgelehntes Dossier", () => {
    const w = [woche()], lnState = { [lnKey(TAG, 0, 0)]: rec("geprueft", "f1"), [lnKey(TAG, 0, 1)]: rec("abgelehnt", "f2") }, r = postfachRechnen({ dokumente: [], lnState, weeks: w }), D = (r.lesung || r).dossiers;
    expect(D.map((d) => d.kontrolle.stand).sort()).toEqual([KONTROLLE_ABGELEHNT, KONTROLLE_KLASSISCH].sort());
  });
});
