import { describe, it, expect } from "vitest";
import { modell } from "../projektmanager.js";
import { vertrag, von, gesten, leer, ein } from "./_w3Pruefen.js";
describe("Projektleitung : bleibt jedes Projekt im Vertrag?", () => {
  it("sources absentes", () => leer(modell, ["Projekte", "Nachträge"]));
  const P = (id, stufe, quote, mehr = {}) => ({ id, titel: `Projekt ${id}`, baustellen: ["Probebaustelle Nord"], bis: "2027-03-01", budget: { gesamt: 1000, verbraucht: 1000 * (quote || 0), quote, stufe, stunden: 40 }, ...mehr });
  const N = (id, projektId, status, betrag = 100) => ({ id, projektId, projekt: `Projekt ${projektId}`, betreff: "Mehrstunden", betrag, status, ts: "2026-12-12T08:00:00Z" });
  it("un projet à LV se lit contre ce qui est abgerufen : le mot le dit (K7 : « 0 % verbraucht » à côté de 1.755 heures)", () => {
    const p = P("1", "ok", 0); p.budget = { ...p.budget, abgerechnet: true, stunden: 1755, stundenSoll: 1400 };
    expect(von(vertrag(modell(ein({ projekte: [p], nachtraege: [] }))), "projekt:1").grund).toBe("1.755 Std. gearbeitet, 355 Std. mehr als im Vertrag · 0 % des Vertrags abgerufen · kein Nachtrag gestellt");
  });
  it("dépassé sans Nachtrag = bloqué ; avec un Nachtrag en route = ouvert ; sans prix = non mesurable", () => {
    const m = vertrag(modell(ein({ projekte: [P("1", "ueber", 1.2), P("2", "ueber", 1.1), P("3", "warnung", 0.85), P("4", "ok", 0.3), P("5", "ohne_preis", null), P("6", "ok", 0.2, { bis: "2026-12-01" })], nachtraege: [N("n1", "2", "erfasst"), N("n2", "3", "eingereicht", 0), N("n3", "3", "eingereicht"), N("n4", "4", "abgerechnet"), N("n5", "4", "genehmigt")] })));
    expect(von(m, "projekt:1")).toMatchObject({ zustand: "blockiert", grund: "120 % des Vertrags verbraucht · kein Nachtrag gestellt", frist: "01.03.2027", stunden: 40 });
    expect(gesten(von(m, "projekt:1"))[0]).toBe("Nachtrag erfassen");
    // JUMEAU-1, 24.12. : plus d'heures que le contrat mais peu d'argent facturé ne se lit plus comme une contradiction : chaque phrase dit ce qu'elle mesure
    const u = vertrag(modell(ein({ projekte: [P("7", "ok", 0, { budget: { gesamt: 1000, verbraucht: 0, quote: 0, stufe: "ok", stunden: 3585, stundenSoll: 1800 } })], nachtraege: [] })));
    expect(von(u, "projekt:7").grund).toBe("3.585 Std. gearbeitet, 1.785 Std. mehr als im Vertrag · 0 % des Vertragswerts abgerechnet · kein Nachtrag gestellt");
    expect(von(m, "projekt:2")).toMatchObject({ zustand: "offen", links: ["baustelle:b1", "nachtrag:n1"] });
    expect(von(m, "projekt:5")).toMatchObject({ stufe: "unklar", zustand: "ohne" });
    expect(von(m, "projekt:6").grund).toMatch(/Projektende 21 Tage überschritten/);
    expect(gesten(von(m, "nachtrag:n1"))).toEqual(["Nachtrag prüfen"]);
    expect(gesten(von(m, "nachtrag:n2"))).toEqual(["Nachtrag ablehnen"]);   // sans montant, il ne s'accorde pas
    expect(gesten(von(m, "nachtrag:n3"))).toEqual(["Nachtrag genehmigen", "Nachtrag ablehnen"]);
    expect(gesten(von(m, "nachtrag:n5"))).toEqual(["Nachtrag abrechnen"]);
    expect(m.objekte.some((o) => o.id === "nachtrag:n4")).toBe(false);
  });
  it("montants : la règle de l'app (betraegeFuer) — la Projektleitung lit les parts, la Geschäftsführung les euros", () => {
    const q = { projekte: [P("1", "ueber", 1.2)], nachtraege: [N("n1", "1", "eingereicht")] };
    for (const profil of ["projektmanager", "teamleiter", "statistiker"]) expect(JSON.stringify(modell(ein(q, { profil })).objekte), profil).not.toContain("€");
    for (const profil of ["chefin", "master"]) { const m = modell(ein(q, { profil })); expect(von(m, "nachtrag:n1").grund, profil).toContain("100,00 €"); expect(von(m, "projekt:1").fuenf.geplant).toContain("Vertrag 1.000,00 €"); }
  });
});
