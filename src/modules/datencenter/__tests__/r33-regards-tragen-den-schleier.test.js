// R3.3 · Datencenter — « Dossiers », « Zu klären » und die Fiche lasen die
// Lesung OHNE Rollen-Schleier : QM, Material, Statistik sahen Lohnabrechnungen,
// AU und MA-Dokumente nach Person gruppiert und konnten sie öffnen.
import { it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { nurSichtbareKategorien } from "../logic.js";

const lesung = [
  { wurzel: "a", kategorie: "lohn" }, { wurzel: "b", kategorie: "au" },
  { wurzel: "c", kategorie: "ma_dokument" }, { wurzel: "d", kategorie: "leistungsnachweis" },
];

it("QM und Material sehen in den Regards keine vertraulichen Kategorien", () => {
  for (const r of ["qm", "material", "statistiker"]) {
    const ids = nurSichtbareKategorien(lesung, r).map((e) => e.wurzel);
    expect(ids, r).not.toContain("a");
    expect(ids, r).not.toContain("b");
  }
});

it("die Ansicht filtert die Einträge der Lesung, bevor Dossiers/Situationen/Fiche sie lesen", () => {
  const src = readFileSync(new URL("../components/DatencenterView.jsx", import.meta.url), "utf8");
  // 11.11 rev-datencenter (P056-2) : la lecture reçoit la catégorie SOURCE des pièces reclassées avant le voile — même exigence (le voile AVANT les regards), réécrite aussi stricte
  expect(src).toMatch(/const eintraege = useMemo\(\(\) => nurSichtbareKategorien\(mitQuellKategorie\(lz\.lesung \? lz\.lesung\.eintraege : \[\], dz\.quellKategorien\), drole\), \[lz\.lesung, drole, dz\.quellKategorien\]\);/);
  expect(src.indexOf("const eintraege = useMemo")).toBeLessThan(src.indexOf("dossiersAus(eintraege"));
});
