// ============================================================
//  K4-COCKPIT-K19 · Abschnitt „Ausgaben mit Beleg und Herkunft“
//  (Punkte K19.7–K19.9). Logik: src/modules/statistik/sammler.js
//  (abgeleiteteKosten), lohnkosten.js, kostenKategorien.js, logic.js
//  (wirkungFuer, verteileKostenPositionen). ERFUNDENE DATEN.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { KAT_LABEL } from "../../modules/statistik/kostenKategorien.js";
import { wirkungFuer, verteileKostenPositionen, KOSTENMODELL_STANDARD } from "../../modules/statistik/logic.js";

const quelle = (p) => readFileSync(fileURLToPath(new URL(p, import.meta.url)), "utf8");

describe("K19.7 · Kosten stammen aus Lohn, Kraftstoff, Fuhrpark, Material, Unterkunft und Verwaltung", () => {
  it("abgeleiteteKosten sammelt Material, Kraftstoff, Schulungen (Verwaltung), Fuhrpark-Ereignisse, Unterkunft", () => {
    const s = quelle("../../modules/statistik/sammler.js");
    const koerper = s.slice(s.indexOf("export function abgeleiteteKosten"), s.indexOf("export function herkunftsBilanz"));
    for (const f of ["kostenAusMaterial", "kostenAusKraftstoff", "kostenAusSchulungen", "kostenAusEreignissen", "kostenAusUnterkunft"])
      expect(koerper, f).toContain(f + "(");
  });
  it("Lohnkosten haben ein eigenes Modul (lohnkosten.js), eigene Kosten werden in Kategorien ergänzt", () => {
    expect(quelle("../../modules/statistik/lohnkosten.js").length).toBeGreaterThan(0);
    for (const k of ["material", "kraftstoff", "unterkunft", "verwaltung", "leasing", "frei"]) expect(KAT_LABEL[k], k).toBeTruthy();
  });
});

describe("K19.8 · Kategorien und Belege machen die Beträge erklärbar", () => {
  it("jede Kategorie hat ein lesbares Wort (keine rohe Schlüssel-Anzeige)", () => {
    for (const [k, w] of Object.entries(KAT_LABEL)) expect(w, k).not.toBe(k);
  });
  it("die Kraftstoff-Kosten tragen den Beleg-Bezug (Tankbeleg-Zuordnung) in den Sammler", () => {
    const s = quelle("../../modules/statistik/sammler.js");
    expect(s).toMatch(/export function kostenAusKraftstoff\(fuelreq = \{\}, \{ tankbelegZuordnung = \{\} \} = \{\}\)/);
  });
  // K19.8b — FRAGE (Katalog): Eine von Hand ergänzte Kostenposition (Verwaltung → Kosten)
  // hat heute KEIN Beleg-/Dateifeld. Diese Wache hält den Ist-Stand fest; ändert die
  // Fachseite das, wird sie bewusst angepasst.
  it("K19.8b · Ist-Stand: Kostenformular der Verwaltung und kostenSpeichern kennen keinen Beleg-Anhang", () => {
    const ui = quelle("../../modules/verwaltung/components/VerwaltungBereich.jsx");
    const a = ui.indexOf("export function KostenTab"), b = ui.indexOf("\nexport function ", a + 10);
    expect(ui.slice(a, b)).not.toMatch(/beleg[^u]|dateiId|hochlad|upload|anhang/i);
    const repo = quelle("../../modules/verwaltung/repository.js");
    const r = repo.indexOf("async kostenSpeichern(k)");
    expect(repo.slice(r, repo.indexOf("async kostenLoeschen", r))).not.toMatch(/datei|beleg/i);
  });
});

const zeile = (b) => ({ baustelle: b, kunde: "", anr: "", lohnCt: 0, kraftstoffCt: 0, materialCt: 0, sonstigeCt: 0,
  pauschalCt: 0, unterkunftCt: 0, erloesCt: 0, anzahl: 0, tage: 0, _tage: new Set() });
const summeCt = (bs) => [...bs.values()].reduce((s, z) => s + z.materialCt + z.sonstigeCt + z.kraftstoffCt + z.unterkunftCt + z.lohnCt, 0);

describe("K19.9 · direkte Kosten zum verursachenden Auftrag, gemeinsame Kosten nachvollziehbar verteilt", () => {
  it("eine Position mit Baustelle wirkt DIREKT; Leasing ohne Baustelle ist pauschal (nach Einsatztagen)", () => {
    expect(wirkungFuer({ kategorie: "material", baustelle: "Bst Nord" })).toBe("direkt");
    expect(wirkungFuer({ kategorie: "leasing" })).toBe("pauschal_tage");
    expect(KOSTENMODELL_STANDARD.material).toBe("direkt");
  });
  it("direkt: der ganze Betrag landet auf der genannten Baustelle", () => {
    const bs = new Map([["Bst Nord", zeile("Bst Nord")], ["Bst Süd", zeile("Bst Süd")]]);
    verteileKostenPositionen({ bs, ankerIso: "2026-09-15", kostenPositionen: [
      { id: "k1", kategorie: "material", baustelle: "Bst Nord", betrag: 250, datum: "2026-09-10" }] });
    expect(bs.get("Bst Nord").materialCt + bs.get("Bst Nord").sonstigeCt).toBe(25000);
    expect(summeCt(bs)).toBe(25000);
  });
  it("aufteilen 60/40: Summe bleibt erhalten, Anteile nachvollziehbar", () => {
    const bs = new Map([["Bst Nord", zeile("Bst Nord")], ["Bst Süd", zeile("Bst Süd")]]);
    verteileKostenPositionen({ bs, ankerIso: "2026-09-15", kostenPositionen: [
      { id: "k2", kategorie: "frei", betrag: 100, datum: "2026-09-10", verteilungsregel: "aufteilen",
        aufteilung: [{ baustelle: "Bst Nord", prozent: 60 }, { baustelle: "Bst Süd", prozent: 40 }] }] });
    expect(summeCt(bs)).toBe(10000);
    const nord = bs.get("Bst Nord"), sued = bs.get("Bst Süd");
    expect(nord.materialCt + nord.sonstigeCt + nord.kraftstoffCt + nord.unterkunftCt).toBe(6000);
    expect(sued.materialCt + sued.sonstigeCt + sued.kraftstoffCt + sued.unterkunftCt).toBe(4000);
  });
  it("pauschal: gemeinsame Kosten gehen in einen ausgewiesenen Umlage-Topf mit Schlüssel", () => {
    const bs = new Map([["Bst Nord", zeile("Bst Nord")]]);
    const r = verteileKostenPositionen({ bs, ankerIso: "2026-09-15", kostenPositionen: [
      { id: "k3", kategorie: "leasing", betrag: 300, datum: "2026-09-10" }] });
    expect(r.pauschalTageCt).toBe(30000);
    expect(r.pauschalItems[0]).toMatchObject({ id: "k3", schluessel: "pro_kopf_tag" });
  });
});
