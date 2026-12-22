import { describe, it, expect } from "vitest";
import { modell } from "../statistiker.js";
import { vertrag, von, gesten, leer, ein } from "./_w3Pruefen.js";
describe("Statistik : stimmen die Zahlen jeder Baustelle?", () => {
  it("sources absentes", () => leer(modell, ["Kosten ohne Zuordnung", "Kosten und Ergebnis der Baustellen", "Befunde"]));
  it("un coût à ranger, une facture qui manque, un minus, un Befund, une Baustelle complète", () => {
    const e = (baustelle, mehr) => ({ baustelle, gewinn: 10, kosten: 90, erloes: 100, erloesFehlt: false, kostenFehlen: false, urteil: "kein_defizit", ...mehr });
    const m = vertrag(modell(ein({ kostenOffen: [{ id: "k1", bezeichnung: "Werkzeug", betrag: 50, datum: "2026-12-10", vorschlag: "Probebaustelle Nord" }, { id: "k2", bezeichnung: "Leasing", betrag: 70, datum: null, vorschlag: null }, { id: "k3", bezeichnung: "Lohn", betrag: 9 }],
      ergebnisse: [e("Probebaustelle Nord"), e("Probebaustelle Süd", { urteil: "defizit", gewinn: -5 }), e("Dritte", { erloesFehlt: true, urteil: "unbekannt", gewinn: null }), e("Vierte", { kostenFehlen: true })],
      befunde: [{ id: "f1", titel: "Fahrtkosten hoch", baustelle: "Probebaustelle Nord", wer: "Anna Muster", frist: "2026-12-20", status: "in_arbeit", ursache: false, nachweis: false }, { id: "f2", status: "abgeschlossen", titel: "x" }] })));
    expect(m.objekte.map((o) => o.stufe)).toEqual(["zuordnen", "zuordnen", "ohne_rechnung", "ohne_rechnung", "defizit", "befund", "vollstaendig"]);
    expect(gesten(von(m, "kosten:k1"))).toEqual(["Vorschlag übernehmen", "Manuell zuordnen"]);
    expect(gesten(von(m, "kosten:k2"))).toEqual(["Manuell zuordnen"]);
    expect(von(m, "befund:f1")).toMatchObject({ zustand: "blockiert", verantwortlich: "Anna Muster", frist: "20.12.2026" });
    expect(von(m, "ergebnis:b1")).toMatchObject({ stufe: "vollstaendig", zustand: "ok" });
    expect(JSON.stringify(m)).not.toMatch(/lohn/i);
  });
});
