// 23.12.2026 — joué sur un chantier entier : Kira est krank, ses jours sont « abgesagt ». L'attribution d'une facture au
// Kasten changeait le « contenu du plan » : la Schicht repartait « offen » et l'app lui redemandait de confirmer.
import { describe, it, expect } from "vitest";
import { emptyBlock } from "../../../lib/woche.js";
import { inhaltGleich, personInhalt } from "../../../lib/planKopie.js";
import { wochenStatus } from "../logic.js";

const TAG = "21.12-27.12.26";
function woche({ rechnr = "", ap = "", copieAm = "2026-12-23T10:00:00.000Z" } = {}) {
  const b = emptyBlock(); b.titles[3] = "Probe Nord"; b.rechnr = "";
  Object.assign(b.days[3], { uhrzeit: "07:00-15:00", kunde: "Kunde Vier", anr: "A-1", tp: "Bahnhof", sid: "s1" });
  const zelle = { funktion: "100 SI", gemeldet: "Kira Vorlage", abgerechnet: "", auto: "", maId: "pa-ma-11" };
  b.pers = [{ perDay: Array(7).fill(null).map((_, d) => (d === 3 ? zelle : { funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) }];
  b.days[3].gesendet = { "kira vorlage": { i: personInhalt(b, 3, "kira vorlage"), s: "s1", am: copieAm } };
  b.rechnr = rechnr; if (ap) b.days[3].ap = ap;
  return { tag: TAG, monday: new Date("2026-12-21T12:00:00.000Z"), blocks: [b] };
}
const conf2 = (grund) => ({ [`${TAG}_kira vorlage`]: { ts: "2026-12-23T13:00:00.000Z", schichten: { "b0:t3:p0": { st: "abgelehnt", ts: "2026-12-23T13:00:00.000Z", quelle: "app", grund } } } });
const KRANK = "Abwesenheit (Krank) am 24.12.2026 — Einsatz abgesagt, Ersatz einplanen";
const st = (w, grund) => [...wochenStatus(w, {}, conf2(grund)).values()][0].st;

describe("eine Absage bleibt, wenn sich für die Person nichts ändert", () => {
  it("die Rechnungs-Nr. am Kasten öffnet keine Absage wieder", () => {
    expect(st(woche(), "Termin")).toBe("abgelehnt");
    expect(st(woche({ rechnr: "RE-1" }), "Termin")).toBe("abgelehnt");
    const w = woche({ rechnr: "RE-1" }), b = w.blocks[0];
    expect(inhaltGleich(b.days[3].gesendet["kira vorlage"].i, personInhalt(b, 3, "kira vorlage"))).toBe(true);
  });
  it("eine echte Änderung fragt neu, wie gestern — aber nicht eine krank gemeldete Person", () => {
    expect(st(woche({ ap: "Neue Bauleitung" }), "Termin")).toBe("offen");
    expect(st(woche({ ap: "Neue Bauleitung" }), KRANK)).toBe("abgelehnt");
  });
  it("ein neuer Versand NACH der Absage fragt auch sie wieder", () => {
    expect(st(woche({ copieAm: "2026-12-23T14:00:00.000Z" }), KRANK)).toBe("offen");
  });
});
