// STIMMT DIE LEHRE NOCH? (JUMEAU-3, 25.12.2026) : wann gefragt wird, was « Stimmt noch » und « Rückgängig » ändern, die eine Glocke, und die Seite.
import { describe, expect, it } from "vitest";
import { lehrenZuPruefen, revisionGlocken, revisionTag } from "../lehreRevision1225.js";
import { bestaetigtAm, lehreStand, normLehre } from "../lehren.js";
import { gedaechtnisEins } from "../../gedaechtnisEins1224/eins.js";
import { gedaechtnisLeserNeu } from "../../gedaechtnisEins1224/lesen.js";

const L = (id, am, ereignisse = []) => normLehre({ id, text: `Lehre ${id}`, bereich: "plan", geltung: { kunde: "Muster" }, am, ereignisse });
const JETZT = Date.parse("2026-12-25T10:00:00Z");

describe("Stimmt die Lehre noch?", () => {
  it("fragt nach zwölf Wochen, nicht früher ; geschlossen oder ohne Datum nie", () => {
    const l = [L("a", "2026-10-02T08:00:00Z"), L("b", "2026-10-03T08:00:00Z"), L("c", "2026-01-01T08:00:00Z", [{ art: "geschlossen", am: "2026-02-01T08:00:00Z", rang: 1 }]), L("d", null)];
    expect(revisionTag(l[0])).toBe("2026-12-25"); expect(lehrenZuPruefen(l, JETZT).map((x) => x.id)).toEqual(["a"]);
  });
  it("« Stimmt noch » beginnt die zwölf Wochen neu, « Rückgängig » stellt die Frage wieder", () => {
    const b = { art: "bestaetigt", am: "2026-12-25T09:00:00Z" }, ja = L("a", "2026-09-01T08:00:00Z", [b]), nein = L("a", "2026-09-01T08:00:00Z", [b, { art: "bestaetigung_zurueck", am: "2026-12-25T09:01:00Z", zu: b.am }]);
    expect(bestaetigtAm(ja)).toBe(b.am); expect(normLehre(ja).geprueftAm).toBe(b.am); expect(lehreStand(ja)).toBe("aktiv");
    expect(lehrenZuPruefen([ja], JETZT)).toEqual([]); expect(lehrenZuPruefen([nein], JETZT).length).toBe(1); expect(nein.geprueftAm).toBeUndefined();
  });
  it("eine Glocke für alle, an das Profil, das antworten darf, ohne den Text der Lehre", () => {
    const g = revisionGlocken([L("a", "2026-09-01T08:00:00Z"), L("b", "2026-09-10T08:00:00Z")]);
    expect(g.map((x) => [x.an, x.typ])).toEqual([["dispo:teamleiter", "lektion_revision"]]);
    expect(JSON.stringify(g)).not.toMatch(/Lehre a|Muster/); expect(revisionGlocken([])).toEqual([]);
  });
  it("die Liste sagt, wie viele zu prüfen sind ; ohne Schreibrecht wird nicht gefragt", () => {
    const l = [L("a", "2026-09-01T08:00:00Z"), L("b", "2026-12-20T08:00:00Z")], q = { lehren: l, faellig: [l[0]] };
    expect(gedaechtnisEins(q, { darfKorrigieren: true }).satz).toBe("2 Sachen gelernt. 1 davon bitte prüfen."); expect(gedaechtnisEins(q).satz).toBe("2 Sachen gelernt.");
  });
  it("der Leser ruft die Tür und bietet den Rückweg an", async () => {
    const rufe = [], P = { wer: () => "k", jetzt: () => JETZT, lehren: async () => [L("a", "2026-09-01T08:00:00Z")], stadt: async () => undefined, wily: async () => [], plan: async () => [], knoepfe: async () => [], darfKorrigieren: async () => true, faellig: async (l) => l, lehreStimmt: async (a) => { rufe.push([a.id, a.zu]); return { am: "2026-12-25T10:00:00Z", naechste: "2027-03-19" }; } };
    const S = gedaechtnisLeserNeu(P, { an: () => true }), g = await S.holen({ profil: "chefin", drole: "chefin" }), e = g.eintraege[0]; expect(e.pruefen).toBe(true);
    const r = await S.stimmt(e); expect(r.text).toBe("Bestätigt. Die Lehre gilt weiter, gefragt wird wieder am 19.03.2027."); await S.stimmt(r.zurueck.eintrag, r.zurueck.zu); expect(rufe).toEqual([["a", null], ["a", "2026-12-25T10:00:00Z"]]);
  });
});
