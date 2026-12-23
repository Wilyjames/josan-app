import { describe, it, expect } from "vitest";
import { modell } from "../finanzen.js";
import { vertrag, von, gesten, bed, leer, ein } from "./_w3Pruefen.js";

const R = (nr, mehr = {}) => ({ nr, datum: "2026-12-01", faellig: "2026-12-30", brutto: 1190, netto: 1000, eingB: 0, offen: 1190, baustelle: "Probebaustelle Nord", kunde: "Musterkunde", zeitraumText: "KW 48", ...mehr });
const reg = (...rows) => ({ rechnreg: { stand: "", rows }, ergebnisse: [], wirtschaft: [] });

const PJ = (id, vertrag = {}, mehr = {}) => ({ id, titel: `Projekt ${id}`, baustellen: ["Probebaustelle Nord"], bis: "2027-03-01", jahr: "2026", geteilt: false, gebucht: true, kosten: 700, erloes: 900, gewinn: 200, erloesFehlt: false, kostenFehlen: false, urteil: "kein_defizit",
  nachtragOffen: { anzahl: 0, betrag: null }, vertrag: { lv: 1000, gesamt: 1000, verbraucht: 400, quote: 0.4, stufe: "ok", stundenIst: 40, stundenSoll: 100, zeit: 0.5, ...vertrag }, ...mehr });
describe("Jumeau économique (M.7) : prévu contre réel, par projet", () => {
  const w = [PJ("1"), PJ("2", { quote: 1.2, verbraucht: 1200, stufe: "ueber", stundenIst: 130, prognose: 260 }), PJ("3", { quote: 1.1, verbraucht: 1100, stufe: "ueber" }, { nachtragOffen: { anzahl: 1, betrag: 300 } }), PJ("4", { quote: 0.8, stufe: "warnung", stundenIst: 80, prognose: 160, prognoseUeber: true }), PJ("5", {}, { urteil: "defizit", gewinn: -50 }),
    PJ("6", { gesamt: 0, quote: null, stufe: "offen", lv: null, zeit: null }, { geteilt: true, kosten: null, erloes: null, gewinn: null, urteil: "unbekannt" })];
  const e = { rechnreg: { rows: [] }, ergebnisse: [], wirtschaft: w };
  it("chaque projet dans une pièce, l'écart et ce qu'une décision change", () => {
    const m = vertrag(modell(ein(e)));
    expect(m.objekte.map((o) => [o.id, o.stufe, o.zustand])).toEqual([["projekt:2", "vertrag", "blockiert"], ["projekt:3", "vertrag", "offen"], ["projekt:4", "vertrag", "offen"], ["projekt:6", "vertrag", "offen"], ["projekt:1", "vertrag", "ok"], ["projekt:5", "defizit", "blockiert"]]);
    expect(von(m, "projekt:2").tuer).toEqual({ nach: "ohne_rechnung", name: "Tür zu Rechnungsbüro", grund: "120 % des Vertrags verbraucht · kein Nachtrag gestellt" });
    expect(bed(von(m, "projekt:2"))).toMatchObject({ rahmen: "blockiert", stunden: "offen", tempo: "offen" });
    expect(von(m, "projekt:3").fuenf.fehlt).toBe("Genehmigung des Nachtrags: der Vertrag wächst dann um 300,00 €");
    expect(von(m, "projekt:4").grund).toBe("80 % des Vertrags verbraucht · voraussichtlich 160 Std. statt 100 Std.");
    expect(von(m, "projekt:5").grund).toMatch(/^Defizit bestätigt: −50,00 €/);
    expect(von(m, "projekt:1").fuenf).toMatchObject({ geplant: "Leistungsverzeichnis 1.000,00 € · Vertrag 1.000,00 € · 100 Std. geplant", getan: "Verbraucht 400,00 € · 40 Std. geleistet · Kosten 700,00 € (2026) · Erlös 900,00 € (2026)" });
    expect(von(m, "projekt:6").grund).toMatch(/Kosten nicht zuzuordnen/);
  });
  it("montants : la règle de l'app (betraegeFuer) — Geschäftsführung et Admin", () => {
    expect(JSON.stringify(modell(ein(e, { profil: "master" })).objekte)).toContain("€");
    for (const profil of ["statistiker", "projektmanager", "teamleiter"]) expect(JSON.stringify(vertrag(modell(ein(e, { profil }))).objekte), profil).not.toContain("€");
  });
});

describe("Finanzen : welches Geld fehlt noch, und wo verlieren wir?", () => {
  it("chaque source absente est nommée", () => leer(modell, ["Rechnungsausgang", "Kosten und Ergebnis der Baustellen", "Projekte mit Vertrag und Ergebnis", "Eingegangene Dateien"]));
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
    const e = (baustelle, mehr) => ({ baustelle, zeitraum: "Jahr 2026", gewinn: 100, kosten: 900, erloes: 1000, erloesFehlt: false, kostenFehlen: false, urteil: "kein_defizit", ...mehr });
    const m = vertrag(modell(ein({ rechnreg: { rows: [] }, ergebnisse: [e("Probebaustelle Nord", { urteil: "defizit", gewinn: -250.5 }), e("Probebaustelle Süd", { urteil: "defizit_vermutet", gewinn: -20, erloesFehlt: true, kostenFehlen: true }), e("Ohne Akte", { urteil: "unbekannt", gewinn: null, erloesFehlt: true }), e("Gut", {})] })));
    expect(m.objekte.map((o) => [o.name, o.stufe, o.zustand])).toEqual([["Probebaustelle Süd", "ohne_rechnung", "offen"], ["Ohne Akte", "ohne_rechnung", "offen"], ["Probebaustelle Nord", "defizit", "blockiert"]]);
    expect(m.objekte[2].tuer).toEqual({ nach: null, name: "Ausgang zu Statistik und Rechnung", grund: "Defizit bestätigt: −250,50 € (2026)" });
    expect(m.objekte[2].grund).toBe("Defizit bestätigt: −250,50 € (2026)");
    expect(gesten(m.objekte[2])).toEqual(["Defizit ansehen und entscheiden", "Kosten der Baustelle öffnen"]);
    expect(gesten(m.objekte[0])[0]).toBe("Leistung abrechnen");
    expect(JSON.stringify(m)).not.toMatch(/lohn/i);
  });
});
