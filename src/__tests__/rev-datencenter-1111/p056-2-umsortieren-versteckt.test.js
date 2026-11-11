// Parcours 056, repris par rev-datencenter 1111 (vert depuis la correction) — était ROUGE : un reclassement « nur im Datencenter » fait disparaître la pièce d'un autre service — à verdir par la correction dans src/modules/datencenter/logic.js (wendeOverlayAn l.882, nurSichtbareKategorien l.927-930)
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
import { wendeOverlayAn, nurSichtbareKategorien, mitQuellKategorie } from "../../modules/datencenter/logic.js";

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

describe("rev · rien de plus pour personne", () => {
  it("une Lohnabrechnung reclassée « Sonstiges » reste voilée au Material, au Teamleiter et au LN-Büro", () => {
    const sicht = wendeOverlayAn([lohn], { "lohn:y1": { kategorie: "sonstiges" } });
    for (const r of ["material", "teamleiter", "lnb"]) expect(ids(nurSichtbareKategorien(sicht, r)), r).toEqual([]);
  });
  it("une pièce non reclassée garde exactement sa forme (pas de champ inventé)", () => {
    expect(Object.keys(wendeOverlayAn([ln], { "ln:x1": { name: "neu.jpg" } })[0])).not.toContain("quellKategorie");
  });
});

describe("rev · les regards (lecture du centre) voilent comme la liste", () => {
  it("un LN reclassé « lohn » reste dans la lecture du LN-Büro ; une Lohnabrechnung reclassée reste hors de celle du Material", () => {
    const zeilen = wendeOverlayAn([ln, lohn], { "ln:x1": { kategorie: "lohn" }, "lohn:y1": { kategorie: "sonstiges" } });
    const eintraege = [ln, lohn].map((d) => ({ wurzel: "w-" + d.id, kategorie: zeilen.find((z) => z.id === d.id).kategorie, herkunft: { quelleIds: [d.id] } }));
    const lnb = nurSichtbareKategorien(mitQuellKategorie(eintraege, zeilen), "lnb").map((e) => e.wurzel);
    const mat = nurSichtbareKategorien(mitQuellKategorie(eintraege, zeilen), "material").map((e) => e.wurzel);
    expect(lnb).toEqual(["w-ln:x1"]);
    expect(mat).toEqual(["w-ln:x1"]);
  });
});

describe("rev · la carte du crochet (`dz.quellKategorien`) suffit", () => {
  it("carte id → catégorie source : même voile ; carte absente : rien ne change", () => {
    const e = [{ wurzel: "w", kategorie: "lohn", herkunft: { quelleIds: ["ln:x1"] } }];
    expect(nurSichtbareKategorien(mitQuellKategorie(e, new Map([["ln:x1", "ln"]])), "lnb")).toHaveLength(1);
    expect(nurSichtbareKategorien(mitQuellKategorie(e, undefined), "lnb")).toHaveLength(0);
  });
});
