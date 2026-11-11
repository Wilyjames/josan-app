// ROUGE VOULU : un reclassement « nur im Datencenter » fait disparaître la pièce d'un autre service — à verdir par la correction dans src/modules/datencenter/logic.js (wendeOverlayAn l.882, nurSichtbareKategorien l.927-930)
// ============================================================
//  PARCOURS 056 (11.11.2026) — Lohnbuchhaltung · Dokumente.
//  Joué au navigateur (monde de banc local) : la Lohnbuchhaltung ouvre
//  Datencenter › Ganzes Haus › « ln_wiesloch.jpg » (Leistungsnachweis) ›
//  ✎ Bearbeiten › Kategorie « Lohnabrechnungen » › Speichern. Toast :
//  « Gespeichert — nur im Datencenter, die App-Daten bleiben unverändert. »
//  Puis le LN-Büro (lnb) et le Teamleiter ouvrent leur Datencenter, Ganzes
//  Haus : la pièce n'y est PLUS (Leistungsnachweise 2 → 1). Le voile de la
//  paie (VERTRAULICH) est jugé sur la catégorie RECLASSÉE, pas sur celle de
//  la source : un simple reclassement retire la pièce à son propriétaire.
//  Données inventées.
// ============================================================
import { describe, it, expect } from "vitest";
import { wendeOverlayAn, nurSichtbareKategorien } from "../../modules/datencenter/logic.js";

const ln = { id: "ln:x1", kategorie: "ln", name: "ln_probe.jpg", bezug: "02.11-08.11.26", wer: "Probe Person", datum: "2026-11-11T00:00:00Z" };
const lohn = { id: "lohn:y1", kategorie: "lohn", name: "abr_probe.pdf", bezug: "2026-11", wer: "Probe Person", datum: "2026-11-11T00:00:00Z" };
const ids = (l) => l.map((d) => d.id);

describe("Parcours 056 · reclassement dans le Datencenter", () => {
  it("un LN reclassé « Lohnabrechnungen » par la paie reste visible au LN-Büro et au Teamleiter (Ganzes Haus)", () => {
    const sicht = wendeOverlayAn([ln], { "ln:x1": { kategorie: "lohn", von: "Lohnbuchhaltung" } });
    expect(sicht[0].kategorie, "le reclassement s'applique bien dans le centre").toBe("lohn");
    expect(ids(nurSichtbareKategorien(sicht, "lnb")), "lnb : sa pièce a disparu").toContain("ln:x1");
    expect(ids(nurSichtbareKategorien(sicht, "teamleiter")), "teamleiter : la pièce a disparu").toContain("ln:x1");
  });

  it("garde-fou : une Lohnabrechnung reste à la paie, reclassée ou non", () => {
    const sicht = wendeOverlayAn([lohn], { "lohn:y1": { kategorie: "sonstiges" } });
    expect(ids(nurSichtbareKategorien(sicht, "lohn"))).toContain("lohn:y1");
    expect(ids(nurSichtbareKategorien(wendeOverlayAn([lohn], {}), "material"))).toEqual([]);
  });
});
