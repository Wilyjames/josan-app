// ============================================================
//  04.12.2026 · M10-B3 — LE RÉ-IMPORT DU LV EFFAÇAIT « BEZAHLT AM », « RECHNUNG BRUTTO » ET LA BEMERKUNG D'UN LN.
//  loseZusammenfuehren ne reprenait de l'Abruf importé que rechnungNr et datum ; les champs posés au Tracker (lnFeldPatch)
//  disparaissaient : le LN repassait de « Bezahlt » à « RE fehlt », le % Rest remontait, l'alarme s'éteignait sans un mot.
//  ROUGE sur ecb654f141, VERT après. Données inventées.
// ============================================================
import { describe, it, expect } from "vitest";
import { loseZusammenfuehren } from "../lvImport.js";
import { lnFeldPatch, trackerStand } from "../trackerDaten.js";

const pos = [{ nr: "01", kurztext: "[h] B3-Position", preis: 100, mengeLV: 10 }];
const importLos = () => ({ id: "los_1", projektNr: "B3-1", positionen: pos, abrufe: [{ ln: "LN 1", datum: null, rechnungNr: "", mengen: { "01": 8 }, ausImport: true }], rechnungsSchluessel: [] });
const welt = () => {
  let p = { id: "p-b3", zeitraum: { von: "2026-01-01", bis: "2026-12-31" }, lose: [importLos()] };
  p = { ...p, lose: [{ ...p.lose[0], abrufe: [{ ...p.lose[0].abrufe[0], rechnungNr: "R-B3-1" }] }] };
  for (const [f, v] of [["rechnungBrutto", 952], ["bezahltAm", "2026-03-10"], ["bemerkung", "B3 geprüft"]]) p = { ...p, ...lnFeldPatch("los_1", 0, f, v)(p) };
  return p;
};
const stand = (p) => trackerStand(p, {}, { heute: "2026-12-04" }).lose[0];

describe("B3 · le ré-import garde ce que le Tracker a saisi sur un LN importé", () => {
  for (const an of [true, false]) it(`même fichier ré-importé (Tracker ${an ? "AN" : "AUS"}) : bezahltAm, rechnungBrutto, bemerkung restent`, () => {
    const p = welt();
    expect(stand(p).ln[0].status, "témoin : avant le ré-import, le LN est payé").toBe("Bezahlt");
    const p2 = { ...p, lose: loseZusammenfuehren(p.lose, [importLos()], { an }) };
    const a = p2.lose[0].abrufe[0];
    expect([a.bezahltAm, a.rechnungBrutto, a.bemerkung, a.rechnungNr]).toEqual(["2026-03-10", 952, "B3 geprüft", "R-B3-1"]);
    expect(stand(p2).ln[0].status).toBe("Bezahlt");
    expect(stand(p2).kpi.status).toBe(stand(p).kpi.status);
  });
  it("le fichier qui APPORTE une valeur l'emporte, comme pour la Rechnungs-Nr.", () => {
    const p = welt(); const neu = importLos(); neu.abrufe[0] = { ...neu.abrufe[0], bemerkung: "aus Datei", rechnungBrutto: 1000 };
    const a = loseZusammenfuehren(p.lose, [neu], { an: true })[0].abrufe[0];
    expect([a.bemerkung, a.rechnungBrutto, a.bezahltAm]).toEqual(["aus Datei", 1000, "2026-03-10"]);
  });
});
