// Z4 · 24.12.2026 — ein « Ja », dem die Person danach abgesagt hat, zählt nirgends mehr als bestätigt ; eine Schicht, die zu Ende ist, wird nicht mehr beurteilt. ERFUNDENE DATEN.
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { ABSAGE_IM_PLAN, geltendeAntworten } from "../../lib/planung/absageImPlan1223.js";
import { unbestaetigteZeilen } from "../../modules/bestaetigung/rueck.js";
import { standProPerson, wochenBilanz } from "../../modules/bestaetigung/logic.js";
import { dispoBestaetigung } from "../../lib/smart/startTag.js";
import { schichtZahlen } from "../../lib/schichtZahlen1223.js";
import { heuteKarten } from "../../modules/v2/ansicht/terrain/leitungModell.js";
import { berlinMinuten } from "../../modules/v2/kern/zeit.js";

const TAG = "21.12-27.12.26", LEUTE = [{ id: "p1", name: "Probe Eins" }, { id: "p2", name: "Probe Zwei" }], JA = "2026-12-20T10:00:00.000Z";
const W = { tag: TAG, monday: "2026-12-21", blocks: [{ titles: ["", "", "", "Probe Gbf"], days: [{}, {}, {}, { uhrzeit: "07:00-15:00" }],
  pers: LEUTE.map((p) => ({ perDay: [null, null, null, { gemeldet: p.name, maId: p.id, abgerechnet: p.name, abMaId: p.id }] })) }] };
const antworten = (ts = JA) => new Map([[`${TAG}_0_3_0`, { st: "bestaetigt", ts }], [`${TAG}_0_3_1`, { st: "bestaetigt", ts }]]);
const absage = { id: "m1", from: "ma", maId: "p1", name: "Probe Eins", ts: "2026-12-22T10:00:00.000Z", text: "✋ ABSAGE · Probe Gbf · Donnerstag 24.12.2026: geheimer Grund" };
const gilt = (msgs, statusMap = antworten()) => geltendeAntworten({ week: W, statusMap, msgs, mitarbeiter: LEUTE });
const stand = (karte) => { const z = unbestaetigteZeilen(W, karte), d = dispoBestaetigung({ zeilen: z }, W);
  return { zeilen: z.length, bestaetigt: standProPerson(W, karte).filter((p) => p.n === p.m).length, abgelehnt: standProPerson(W, karte).filter((p) => p.stati.includes("abgelehnt")).length, lage: `${d.bestaetigt}/${d.gesamt}`, gruen: wochenBilanz(W, karte).gruen }; };
beforeEach(() => schalterLeserSetzen(() => ({ [ABSAGE_IM_PLAN]: "an" }))); afterEach(() => schalterLeserSetzen(null));

describe("Absage nach einem Ja", () => {
  it("vorher (nur die Antworten) : 2 von 2, niemand abgelehnt — der Fehler", () => expect(stand(antworten())).toEqual({ zeilen: 0, bestaetigt: 2, abgelehnt: 0, lage: "2/2", gruen: 2 }));
  it("jetzt : Bestätigungen, Lage und Bilanz sagen 1 von 2, eine Person abgelehnt", () => expect(stand(gilt([absage]))).toEqual({ zeilen: 1, bestaetigt: 1, abgelehnt: 1, lage: "1/2", gruen: 1 }));
  it("die Stunden der Tagesübersicht : weiter geplant, nicht mehr bestätigt", () => {
    const k = gilt([absage]), z = schichtZahlen(W, null, (e) => !!(k.get(e.id) || {}).absageGemeldet), alt = schichtZahlen(W);
    expect([alt.bestaetigt, z.bestaetigt, z.geplant]).toEqual([2, 1, 2]); expect(z.nettoGeplant).toBe(alt.nettoGeplant); expect(z.nettoBestaetigt).toBe(alt.nettoBestaetigt / 2);
  });
  it("der Grund bleibt in der Nachricht", () => expect(JSON.stringify([...gilt([absage])])).not.toContain("geheim"));
  it("danach wieder bestätigt, keine Nachricht, Nachrichten nicht gelesen, Schalter aus : dieselbe Karte", () => {
    const spaeter = antworten("2026-12-23T10:00:00.000Z"), a = antworten();
    expect(gilt([absage], spaeter)).toBe(spaeter); expect(gilt([], a)).toBe(a); expect(gilt(null, a)).toBe(a);
    schalterLeserSetzen(() => ({})); expect(gilt([absage], a)).toBe(a);
  });
  it("die Schirme lesen diese Karte", () => {
    const h = readFileSync("src/modules/bestaetigung/hooks.js", "utf8"), app = readFileSync("src/legacy/App.jsx", "utf8");
    expect(h).toContain("statusMap: gilt,"); expect(h).toContain("unbestaetigteZeilen(week, gilt,"); expect(app).toContain("stammdaten.mitarbeiter,msgs});"); expect(app).toContain(".absageGemeldet)"); expect(app).toContain('m.text.split(": ")[0].slice(0,110)');
  });
});

describe("« Heute auf den Baustellen » um 16:02", () => {
  const H = "2026-12-24", v = (id, von, bis, tag = H, tagBis = tag) => ({ id, zustand: "zu_bestaetigen", baustelle: id, segment: { von: berlinMinuten(tag, von), bis: berlinMinuten(tagBis, bis) } });
  const L = [v("nacht-gestern", "21:00", "06:00", "2026-12-23", H), v("frueh", "06:00", "14:30"), v("spaet", "14:00", "22:30"), v("nacht-heute", "23:00", "07:00", H, "2026-12-25")], um = (u) => heuteKarten(L, { heute: H, jetzt: berlinMinuten(H, u) });
  it("vorher : vier Karten, zwei davon zu Ende", () => expect(heuteKarten(L, { heute: H }).karten).toHaveLength(4));
  it("jetzt : nur was läuft oder kommt", () => expect([um("16:02").karten.map((k) => k.id), um("16:02").vorbei, um("16:02").zaehlung.zu_bestaetigen]).toEqual([["spaet", "nacht-heute"], 2, 2]));
  it("bis zur letzten Minute beurteilt, dann nicht mehr", () => expect([um("14:29").karten.length, um("14:30").karten.length]).toEqual([3, 2]));
  it("alles zu Ende : das wird gesagt, nicht « kein Einsatz geplant »", () => { const k = heuteKarten(L.slice(0, 2), { heute: H, jetzt: berlinMinuten(H, "16:02") }); expect([k.leer, k.vorbei]).toEqual([true, 2]); });
});
