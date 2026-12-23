// 23.12.2026 — un LV sans facture n'est pas « bezahlt », et une facture du Rechnungsausgang absente du LV est nommée.
import { describe, it, expect } from "vitest";
import { handlungsbedarf } from "../alarmZentrale.js";
import { rechnungenOhneLv, rechnungHinweis } from "../rechnungOhneLv.js";

const REG = [
  { nr: "RE-1", anr: "A-9104", netto: 870, status: "offen" },
  { nr: "RE-2", anr: "A-1, a-9104", netto: 10, status: "offen" },
  { nr: "RE-3", anr: "A-9104", status: "storniert" },
  { nr: "RE-4", anr: "A-7", status: "offen" },
];
const P = (nr = "") => ({ anrs: ["A-9104"], lose: [{ id: "l", abrufe: [{ ln: "1", rechnungNr: nr }] }] });
const lz = (x) => ({ zeilen: [], ln: [], parameter: { firma: "Auftraggeber" }, ...x });

describe("LV und Rechnungsausgang", () => {
  it("nur Rechnungen mit der A-Nr. des Projekts, ohne Storno, ohne die schon eingetragenen", () => {
    expect(rechnungenOhneLv(P(), REG).map((r) => r.nr)).toEqual(["RE-1", "RE-2"]);
    expect(rechnungenOhneLv(P("re-1"), REG).map((r) => r.nr)).toEqual(["RE-2"]);
    expect(rechnungenOhneLv({ lose: [] }, REG)).toEqual([]);
    expect(rechnungenOhneLv(P(), undefined)).toEqual([]);
  });
  it("die fehlende Rechnung wird genannt, mit Betrag und « weitere »", () => {
    const h = handlungsbedarf(lz({ ohneLv: rechnungenOhneLv(P(), REG) })).rechnung;
    expect(h.zeile1).toBe("Rechnung RE-1 steht im Rechnungsausgang");
    expect(h.badge).toBe("nicht im LV");
    expect(h.zeile2).toMatch(/^Beim Leistungsnachweis im LV eintragen · 870,00.€ netto · \+1 weitere$/);
  });
  it("gar keine Rechnung : nicht « bezahlt », nicht « OK »", () => {
    const h = handlungsbedarf(lz()).rechnung;
    expect(h).toEqual({ zeile1: "Keine offenen Rechnungen", badge: "noch keine", zeile2: "Im LV ist noch keine Rechnung eingetragen" });
  });
  it("alles bezahlt : der Satz von gestern", () => {
    expect(rechnungHinweis(lz({ ln: [{ rechnungNr: "RE-1", status: "Bezahlt" }] }))).toBe(null);
    expect(handlungsbedarf(lz({ ln: [{ rechnungNr: "RE-1", status: "Bezahlt" }] })).rechnung.badge).toBe("OK");
  });
  it("die Zeile bringt Nummer und Tag für die Erfassung mit", () => {
    const L = rechnungenOhneLv(P(), [{ nr: "RE-1", anr: "A-9104", netto: 870, von: "2026-12-21T00:00:00.000Z", bis: "2026-12-22T00:00:00.000Z", status: "offen" }]);
    expect(rechnungHinweis({ ohneLv: L }).erfassen).toEqual({ rechnungNr: "RE-1", datum: "2026-12-22" });
    expect(rechnungHinweis({ ohneLv: rechnungenOhneLv(P(), REG) }).erfassen).toEqual({ rechnungNr: "RE-1", datum: "" });
    expect(rechnungHinweis(lz()).erfassen).toBeUndefined();
  });
});
