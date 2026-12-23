// Prod, 23.12.2026, 23:31 : die Zahlen der Gruppen bewegten sich, solange gelesen wurde (9, dann 7 ; 12, dann 10), und 14 Sekunden stand keine Zeile da. Erfundene Fälle.
import { describe, it, expect } from "vitest";
import { bestandNeu } from "../bestand.js";
import { ABGLEICH } from "../liste.js";
const e = (id, m = {}) => ({ id, ids: [id], was: `Fall ${id}`, anzahl: 1, dringend: false, meins: true, regel: id, ...m });
const L = (n, m = {}) => { const eintraege = [e("nw", { was: `Ablaufende Nachweise: ${n}`, anzahl: n, dringend: true }), e("b")]; return { eintraege, karten: eintraege, vorn: eintraege, gruppen: [{ regel: "nw", thema: "Ablaufende Nachweise", anzahl: n, einheit: "offene Punkte" }], laedt: [], nichtGelesen: [], ...m }; };
const auf = { laedt: [ABGLEICH], nichtGelesen: [ABGLEICH] };

describe("eine Zahl erst, wenn ihre Quelle ganz ist", () => {
  it("während der Lesung: die Zeilen stehen da, ohne Zahl ; danach die richtige", () => {
    const b = bestandNeu(), r = b.sieh("chefin", L(9, auf), 0);
    expect(r.bestand).toBe(null); expect(r.gruppen[0]).toMatchObject({ anzahl: null, einheit: "wird gelesen" }); expect(r.vorn.map((x) => x.was)).toEqual(["Ablaufende Nachweise", "Fall b"]); expect(r.eintraege.length).toBe(2);
    const g = b.sieh("chefin", L(7), 5000); expect(g.bestand).toEqual({ offen: 2, rot: 1 }); expect(g.gruppen[0].anzahl).toBe(7); expect(g.vorn[0].was).toBe("Ablaufende Nachweise: 7");
  });
  it("eine Nachlesung ändert keine Zahl, bis sie fertig ist", () => {
    const b = bestandNeu(); b.sieh("chefin", L(7), 0); const r = b.sieh("chefin", L(12, auf), 1000);
    expect([r.gruppen[0].anzahl, r.gruppen[0].einheit, r.vorn[0].was, r.bestand.offen]).toEqual([7, "offene Punkte", "Ablaufende Nachweise: 7", 2]); expect(b.sieh("chefin", L(10), 2000).gruppen[0].anzahl).toBe(10);
  });
  it("der Abgleich kommt nicht: nach der Frist steht die gelesene Zahl da, kein Laden ohne Ende", () => {
    const b = bestandNeu({ frist: 30000 }), l = L(9, { nichtGelesen: [ABGLEICH] }); expect(b.sieh("chefin", l, 0).bestand).toBe(null); expect(b.sieh("chefin", l, 30001).gruppen[0].anzahl).toBe(9);
  });
  it("ein anderes Profil sieht nichts vom vorigen ; das erste Rechnen zählt noch nicht", () => {
    const b = bestandNeu(); b.sieh("chefin", L(7), 0); expect(b.sieh("qm", L(3, auf), 10).gruppen[0].anzahl).toBe(null); expect(b.sieh("qm", { ...L(3), vorlaeufig: true }, 20).bestand).toBe(null);
  });
});
