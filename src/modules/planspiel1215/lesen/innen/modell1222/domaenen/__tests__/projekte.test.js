import { describe, it, expect } from "vitest";
import { modell } from "../projekte.js";
import { opt, ohne, vertragPruefen, obj, bed, gesten, ohneQuelle, GELESEN } from "./_welt.js";
const M = modell(opt());
describe("Projekte : ce qui court, et le travail sans Auftrag", () => {
  it("chaque projet à son étape ; jamais un montant", () => {
    vertragPruefen(M); expect(obj(M, "projekt:p1").stufe).toBe("laeuft"); expect(obj(M, "projekt:p3").stufe).toBe("aufsetzen"); expect(obj(M, "projekt:p4")).toMatchObject({ stufe: "fertig", zustand: "ok" });
  });
  it("plus d'heures que le contrat, sans Nachtrag : bloqué, et la geste est d'en saisir un", () => {
    const o = obj(M, "projekt:p1"); expect(bed(o, "verbrauch")).toMatchObject({ zustand: "blockiert", name: "Geplant in den geladenen Wochen: 96 Std., das sind 56 Std. mehr als im Vertrag" }); expect(o).toMatchObject({ zustand: "blockiert", verantwortlich: "Projektmanager", stunden: 64 }); expect(gesten(o)[0]).toBe("nachtrag");
    const N = modell(opt({ gelesen: { ...GELESEN, nachtraege: [{ id: "n9", projektId: "p1", typ: "stunden", status: "erfasst" }] } })), q = obj(N, "projekt:p1"); expect(bed(q, "verbrauch").zustand).toBe("offen"); expect(gesten(q)).not.toContain("nachtrag"); expect(gesten(obj(N, "nachtrag:n9"))).toEqual(["nt_pruefen"]);
  });
  it("un Nachtrag chez le client : depuis quand, qui, et la seule geste possible ; un Nachtrag fini disparaît", () => {
    expect(obj(M, "nachtrag:n1")).toMatchObject({ stufe: "nt_kunde", grund: "Stand: beim Kunden, seit 10 Tagen.", verantwortlich: "der Kunde" }); expect(gesten(obj(M, "nachtrag:n1"))).toEqual(["nt_entscheiden"]); expect(M.objekte.some((o) => o.id === "nachtrag:n2")).toBe(false);
  });
  it("Schicht hors du Zeitraum ; Schichten sans projet, avec leurs heures", () => {
    expect(bed(obj(M, "projekt:p2"), "ausserhalb").name).toBe("1 Schicht liegt außerhalb des Zeitraums");
    expect(obj(M, "ohne-projekt:west")).toMatchObject({ stunden: 8, grund: "Kein Projekt mit der Nummer A-999." }); expect(M.antwort).toMatch(/2 Baustellen arbeiten ohne Projekt/);
  });
  it("lectures tombées", () => {
    ohneQuelle(modell, ["weeks", "nachtraege", "lnStaende", "bestaetigungen"]); expect(bed(obj(modell(opt({ gelesen: ohne("nachtraege") })), "projekt:p1"), "nachtraege").zustand).toBe("ohne");
  });
  it("le contrat : donneur d'ordre, Vergabe, Maßnahme, Lose ; vide dans l'app : « nicht eingetragen » ; jamais l'adresse ni un prix", () => {
    const G = opt().gelesen, projekte = G.projekte.map((p) => (p.id === "p1" ? { ...p, vertrag: { auftraggeber: "Probe AG", auftraggeberStelle: "Stelle Nord", auftraggeberAdresse: "Geheimweg 1", vergabeNr: "V-12", vergabeart: "", massnahme: "Gleis 7 erneuern" }, lose: [{ projektNr: "L-1", bestellNr: "", titel: "Sicherung", positionen: [{ preis: 777 }], abrufe: [] }] } : p));
    const m = modell(opt({ gelesen: { ...G, projekte } })), o = obj(m, "projekt:p1"); vertragPruefen(m);
    expect(bed(o, "auftraggeber").name).toBe("Auftraggeber: Probe AG, Stelle Nord"); expect(bed(o, "vergabe").name).toBe("Vergabe V-12, Maßnahme Gleis 7 erneuern"); expect(bed(o, "los0").name).toBe("Los L-1: Sicherung, Bestellnummer nicht eingetragen, 1 Position, 0 Abrufe");
    expect(bed(obj(m, "projekt:p2"), "auftraggeber").name).toBe("Auftraggeber: nicht eingetragen"); expect(JSON.stringify(m)).not.toMatch(/Geheimweg|777/);
  });
});
