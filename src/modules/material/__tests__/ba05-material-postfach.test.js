// ============================================================
//  BA-05 E-02 (audit métier 11.11.2026) — LE MATERIAL-POSTFACH (525 ②③).
//  Wortlaut 525 : « il doit egalement avoir un le materiel postfach » ;
//  KONZEPT-POSTFACH-PRO-PROFIL §5 : demandes, retours, locations (Frist),
//  alarmes. Chaque entrée porte geste, état, provenance ; une source non
//  chargée se dit ; la Kaution (argent) n'apparaît qu'aux profils d'argent
//  (décision M1 (i), `mieteGeldSicht`). L'écran n'existait pas
//  (WORTLAUT-ABDECKUNG : 525 « règle sans preuve »).
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { materialPostfach, MATERIAL_POSTFACH_QUELLEN } from "../materialPostfach.js";

const HEUTE = "2026-11-11";
const MAT = {
  inventar: [{ id: "a1", name: "Warnleuchte", einheit: "Stk", bestand: 2, mindest: 5 }, { id: "a2", name: "Bake", bestand: 9, mindest: 5 }],
  rueckgaben: [{ id: "r1", status: "pruefung", maName: "MA Eins", name: "Warnleuchte", menge: 2, createdAt: "2026-11-10T08:00:00Z" },
    { id: "r2", status: "angenommen", maName: "MA Zwei" }],
  miete: [
    { id: "m1", bezeichnung: "Stromaggregat", baustelle: "Nord", beginn: "2026-10-01", rueckgabeGeplant: "2026-11-05", vermieter: { name: "V" } },
    { id: "m2", bezeichnung: "Bauzaun", baustelle: "Süd", beginn: "2026-10-01", rueckgabeGeplant: "2026-12-30", vermieter: { name: "V" },
      rueckgabeIst: "2026-11-02", status: "zurueckgegeben", nebenkosten: [{ art: "kaution", betrag: 300 }] },
  ],
};

describe("BA-05 E-02 · Material-Postfach", () => {
  it("Rückgabe zu prüfen, Mindestbestand, Mietrückgabe fällig — avec geste et provenance", () => {
    const r = materialPostfach({ mat: MAT, heute: HEUTE, geld: false });
    const arten = r.eintraege.map((e) => e.art).sort();
    expect(arten).toEqual(["miete_faellig", "rueckgabe_pruefen", "unter_mindest"]);
    for (const e of r.eintraege) {
      expect(e.geste, e.art).toMatch(/^(ar|bestand|miete|woche)$/);
      expect(e.stand && e.herkunft && e.titel, e.art).toBeTruthy();
    }
    expect(r.eintraege.find((e) => e.art === "miete_faellig").stand).toMatch(/überfällig/);
    expect(r.eintraege.find((e) => e.art === "unter_mindest").stand).toBe("2 Stk von mindestens 5");
  });
  it("la Kaution offen n'entre que pour un profil d'argent", () => {
    expect(materialPostfach({ mat: MAT, heute: HEUTE, geld: false }).eintraege.some((e) => e.art === "kaution_offen")).toBe(false);
    const g = materialPostfach({ mat: MAT, heute: HEUTE, geld: true });
    const k = g.eintraege.find((e) => e.art === "kaution_offen");
    expect(k && k.geste).toBe("miete");
    expect(g.quellen.find((q) => q.id === "kaution").n).toBe(1);
    expect(materialPostfach({ mat: MAT, heute: HEUTE, geld: false }).quellen.some((q) => q.id === "kaution")).toBe(false);
  });
  it("une source absente se dit « nicht geladen » (null), jamais 0", () => {
    const r = materialPostfach({ mat: { inventar: [] }, heute: HEUTE });
    const q = Object.fromEntries(r.quellen.map((x) => [x.id, x.n]));
    expect(q.bestand).toBe(0);
    expect(q.rueckgaben).toBeNull();
    expect(q.miete).toBeNull();
    expect(MATERIAL_POSTFACH_QUELLEN.map((x) => x.id)).toEqual(["rueckgaben", "bestand", "engpass", "miete", "kaution"]);
  });
  it("les Engpässe du plan entrent quand l'écran les donne", () => {
    const r = materialPostfach({ mat: MAT, heute: HEUTE, engpass: [{ name: "Bake", fehlt: 3, einheit: "Stk" }] });
    expect(r.eintraege.find((e) => e.art === "engpass").geste).toBe("woche");
  });
  it("monté dans l'en-tête du module, sans App.jsx", () => {
    const src = readFileSync("src/modules/material/components/MaterialModulKopf.jsx", "utf8");
    expect(src).toMatch(/<MaterialPostfach mat=\{mat\} engpass=\{engpass\} weeks=\{weeks\} stammdaten=\{stammdaten\} drole=\{drole\} onOeffnen=\{setSeg\} \/>/);
  });
});
