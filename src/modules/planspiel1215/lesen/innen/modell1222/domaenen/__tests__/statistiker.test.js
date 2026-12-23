import { describe, it, expect } from "vitest";
import { modell } from "../statistiker.js";
import { vertrag, von, gesten, leer, ein } from "./_w3Pruefen.js";
describe("Statistik : stimmen die Zahlen jeder Baustelle?", () => {
  it("sources absentes", () => leer(modell, ["Kosten ohne Zuordnung", "Kosten und Ergebnis der Baustellen", "Befunde"]));
  it("beaucoup de coûts avec la même proposition : une seule carte, chaque coût sur une ligne ; moins de quatre : une carte chacun", () => {
    const K = (n) => Array.from({ length: n }, (_x, i) => ({ id: `g${i}`, bezeichnung: `Büro ${i}`, betrag: i === 0 ? null : 10, datum: "2026-12-10", vorschlag: null, ziel: "alle" }));
    const m = vertrag(modell(ein({ kostenOffen: [...K(9), { id: "k1", bezeichnung: "Werkzeug", betrag: 50, datum: "2026-12-10", vorschlag: "Probebaustelle Nord" }], ergebnisse: [], befunde: [] })));
    expect(m.objekte.map((o) => o.id)).toEqual(["kosten-gruppe:alle", "kosten:k1"]); const g = von(m, "kosten-gruppe:alle");
    expect(g.name).toBe("9 Kosten ohne Baustelle"); expect(g.grund).toMatch(/auf alle Baustellen verteilen/); expect(g.grund).toMatch(/80,00/); expect(g.grund).toMatch(/bei 1 fehlt der Betrag/); expect(g.bedingungen.filter((b) => b.id.startsWith("k:"))).toHaveLength(9);
    expect(modell(ein({ kostenOffen: K(3), ergebnisse: [], befunde: [] })).objekte).toHaveLength(3);
  });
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
