// A4 (24.12.2026) — « Welche Kosten fehlen? » : die Rechnung, die Sätze, ein Tipp je Zeile, und kein Bereich, den ein Profil nicht sieht. Alles erfunden.
import { describe, it, expect } from "vitest";
import { frag, mit, id, text } from "./hilfe-neu-1224.js";
import { kostenFehlen, eineZeile } from "../../../../../modules/statistik/kostenFehlen1224.js";
import { formulieren } from "../../../formulierung.js"; import { gliedern } from "../../../lesart.js";

const Q = { material: { inventar: [{ id: "a", name: "Warnweste", einheit: "Stück", preis: 0 }, { id: "b", name: "Helm", preis: 9 }, { id: "c", name: "Horn", preis: null }, { id: "d", name: "Altes", archiviert: true }], bewegungen: [{ typ: "ausgabe", artikelId: "c", menge: 3 }], miete: [] },
  fuhrpark: { fahrzeuge: [{ id: "f1", kennzeichen: "XX-UE 1", name: "Bus 1" }, { id: "f2", kennzeichen: "XX-UE 2", name: "Bus 2" }], kfzKosten: [], ereignisse: [{ id: "e", typ: "panne", fahrzeugId: "f2", datum: "2026-12-03", panneStatus: "erledigt" }], versicherungen: [{ id: "v", fahrzeugId: "f1", versicherungsnummer: "UE-1", beitrag: 0 }] },
  unterkunft: { liste: [], vertraege: [], zahlungen: [] }, schulungen: [{ id: "s", thema: "Erste Hilfe", von: "2026-12-01", kosten: 90 }], psa: null };
const L = kostenFehlen(Q, "2026-12-16"), W = (l = L) => mit("kostenFehlen", l), F = (d, t, l) => frag(d, t, W(l)), zeilen = (e) => e.antwort.zeilen;

describe("die Rechnung", () => {
  it("vier Zustände ; was draußen ist, steht vorn ; Archiviertes zählt nicht", () => {
    expect(L.map((b) => [b.key, b.stand, b.text])).toEqual([["material", "fehlt", "2 Artikel ohne Preis"], ["fuhrpark", "fehlt", "2 Fahrzeuge ohne Kosten, 1 Versicherung ohne Beitrag, 1 Reparatur ohne Betrag"], ["unterkunft", "leer", "noch nichts eingetragen"], ["schulungen", "ok", "alles hat einen Betrag"], ["psa", "ungelesen", "nicht gelesen"]]);
    expect(L[0].eintraege.map((e) => e.name)).toEqual(["Horn", "Warnweste"]); expect(kostenFehlen({ ...Q, fuhrpark: undefined }, "2026-12-16").map((b) => b.key)).not.toContain("fuhrpark");
    const Z = eineZeile([], L); expect(Z.map((x) => x.wort)).not.toContain("Unterkunft"); expect(Z[0]).toMatchObject({ wort: "Material", teile: [{ text: "2 Artikel ohne Preis", view: "material" }] }); expect(Z.find((x) => x.wort === "Fuhrpark").teile[0].view).toBe("fzkosten"); expect(Z.find((x) => x.wort === "PSA").grund).toBe("nicht gelesen");
  });
});
describe("die Fragen", () => {
  it("jede Art, es zu sagen", () => {
    for (const s of ["Welche Kosten fehlen?", "Welche Kosten fehlen noch?", "Wo fehlen noch Beträge?", "In welchen Bereichen fehlen Kosten?", "Sind alle Kosten eingetragen?", "Welche Artikel haben keinen Preis?", "Zeig mir alle Artikel ohne Preis", "Bei welchen Artikeln fehlt der Preis?", "Wo fehlt noch der Preis?", "Welche Fahrzeuge haben keine Kosten?", "Welche Versicherungen haben noch keinen Beitrag?", "Welche Unterkünfte haben keine Kosten?", "Welche Schulungen haben keine Kosten?", "Welche PSA-Bestellungen haben keine Kosten?"]) expect([s, id(F("chefin", s))]).toEqual([s, "wi-f16"]);
    for (const s of ["Was kosten die Fahrzeuge im Monat?", "Welche Autos sind frei?", "Welche Belege fehlen?", "Wer fehlt heute?"]) expect([s, id(F("chefin", s))]).not.toEqual([s, "wi-f16"]);
  });
  it("die ganze Liste, je Bereich eine Zeile und ein Tipp", () => {
    const e = F("chefin", "Welche Kosten fehlen?"); expect(e.antwort.kopf).toBe("In 2 Bereichen fehlen noch Beträge: Material und Fuhrpark."); expect(zeilen(e).map((z) => z.text)).toEqual(["Material: 2 Artikel ohne Preis", expect.stringContaining("Fuhrpark: 2 Fahrzeuge"), "Unterkunft: noch nichts eingetragen", "Schulungen: alles hat einen Betrag", "PSA: gerade nicht gelesen"]);
    expect(zeilen(e)[0].tun).toEqual({ text: "Liste zeigen", frage: "Welche Artikel haben keinen Preis?" }); expect(zeilen(e)[2].tun).toEqual({ text: "Öffnen", ziel: { view: "unterkunft" } }); expect(id(F("chefin", zeilen(e)[1].tun.frage))).toBe("wi-f16");
  });
  it("ein Bereich : jede Zeile sagt, was fehlt, und führt zum Eintragen", () => {
    const e = F("material", "Welche Artikel haben keinen Preis?"); expect(e.antwort.kopf).toBe("2 von 3 Artikeln haben keinen Preis."); expect(zeilen(e)[0]).toMatchObject({ text: "Horn: kein Preis, 3 Stück schon ausgegeben", tun: { frage: "Setz den Preis von Horn" } });
    expect(zeilen(F("fuhrpark", "Welche Kosten fehlen?")).map((z) => z.tun.frage)).toEqual(["Trag für XX-UE 1 Kosten ein", "Trag für XX-UE 2 Kosten ein", "Trag für XX-UE 1 die Versicherung Nummer UE-1 ein", "Trag für XX-UE 2 die Reparatur vom 03.12.2026 ein"]);
    expect(F("chefin", "Welche Schulungen haben keine Kosten?").antwort.kopf).toBe("Schulungen: Alles hat einen Betrag."); expect(F("chefin", "Welche PSA-Bestellungen haben keine Kosten?").antwort.kopf).toContain("PSA");
  });
  it("die Rechte : ein Profil hört nur von seinem Bereich ; ein fremdes bekommt nein", () => { expect(text(F("material", "Welche Kosten fehlen?"))).not.toMatch(/Fuhrpark|Schulung|PSA/); expect(F("lohn", "Welche Kosten fehlen?").refus.code).toBe("kein_recht"); });
  it("der Tipp kommt bis zur Zeile auf dem Schirm", () => { const g = gliedern(formulieren(F("chefin", "Welche Kosten fehlen?"), "de")); expect(g.bloecke.at(-1).saetze[0].tun.text).toBe("Liste zeigen"); });
});
