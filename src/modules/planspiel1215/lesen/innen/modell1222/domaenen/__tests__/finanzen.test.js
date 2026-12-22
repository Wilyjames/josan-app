import { describe, it, expect } from "vitest";
import { modell } from "../finanzen.js";
import { vertrag, von, gesten, bed, leer, ein } from "./_w3Pruefen.js";

const R = (nr, mehr = {}) => ({ nr, datum: "2026-12-01", faellig: "2026-12-30", brutto: 1190, netto: 1000, eingB: 0, offen: 1190, baustelle: "Probebaustelle Nord", kunde: "Musterkunde", zeitraumText: "KW 48", ...mehr });
const reg = (...rows) => ({ rechnreg: { stand: "", rows }, ergebnisse: [] });

describe("Finanzen : welches Geld fehlt noch, und wo verlieren wir?", () => {
  it("chaque source absente est nommée", () => leer(modell, ["Rechnungsausgang", "Kosten und Ergebnis der Baustellen", "Eingegangene Dateien"]));
  it("une facture : son étape, son échéance, ce qui manque", () => {
    const m = vertrag(modell(ein(reg(R("R1"), R("R2", { faellig: "2026-12-12" }), R("R3", { offen: 0, eingB: 1190, datum: "2026-12-21" }), R("R4", { status: "storniert", ersatzNr: "R5", datum: "2026-12-21" }), R("R6", { offen: "" }), R("R7", { offen: 0, datum: "2026-10-01", faellig: "2026-10-20" })))));
    expect(m.objekte.map((o) => [o.id, o.stufe])).toEqual([["rechnung:R1", "offen"], ["rechnung:R6", "offen"], ["rechnung:R2", "ueberfaellig"], ["rechnung:R3", "bezahlt"], ["rechnung:R4", "abgeschlossen"]]);
    expect(von(m, "rechnung:R2")).toMatchObject({ zustand: "blockiert", grund: "1.190,00 € offen, 10 Tage überfällig", verantwortlich: "Musterkunde", frist: "12.12.2026", links: ["baustelle:b1"] });
    expect(bed(von(m, "rechnung:R2")).zahlung).toBe("blockiert");
    expect(von(m, "rechnung:R6")).toMatchObject({ zustand: "ohne" });   // un montant vide n'est pas « bezahlt »
    expect(von(m, "rechnung:R4").grund).toBe("Storniert, ersetzt durch R5");
    expect(von(m, "rechnung:R3").gesten).toEqual([]);
  });
  it("Defizit : vermutet tant que les coûts sont incomplets, bestätigt sinon ; le poste qui manque n'est pas nommé", () => {
    const e = (baustelle, mehr) => ({ baustelle, monat: "Dezember 2026", gewinn: 100, kosten: 900, erloes: 1000, erloesFehlt: false, kostenFehlen: false, urteil: "kein_defizit", ...mehr });
    const m = vertrag(modell(ein({ rechnreg: { rows: [] }, ergebnisse: [e("Probebaustelle Nord", { urteil: "defizit", gewinn: -250.5 }), e("Probebaustelle Süd", { urteil: "defizit_vermutet", gewinn: -20, erloesFehlt: true, kostenFehlen: true }), e("Ohne Akte", { urteil: "unbekannt", gewinn: null, erloesFehlt: true }), e("Gut", {})] })));
    expect(m.objekte.map((o) => [o.name, o.stufe, o.zustand])).toEqual([["Ohne Akte", "ohne_rechnung", "offen"], ["Probebaustelle Nord", "defizit", "blockiert"], ["Probebaustelle Süd", "defizit", "offen"]]);
    expect(m.objekte[1].tuer).toEqual({ nach: null, name: "Ausgang zu Statistik und Rechnung", grund: "Defizit bestätigt: −250,50 €" });
    expect(m.objekte[1].grund).toBe("Defizit bestätigt: −250,50 €");
    expect(gesten(m.objekte[1])).toEqual(["Defizit ansehen und entscheiden", "Kosten der Baustelle öffnen"]);
    expect(gesten(m.objekte[2])[0]).toBe("Leistung abrechnen");
    expect(JSON.stringify(m)).not.toMatch(/lohn/i);
  });
});
