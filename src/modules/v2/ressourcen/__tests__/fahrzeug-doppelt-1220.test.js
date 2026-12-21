// §7.8 « Éviter le double retrait » (l. 561) pour la PLACE DE VÉHICULE — K-CONCEPT-FIN-C, lot 11 (banc seul, sans clé : réserve de
// CONCEPT-LOTS-1220 §1, « la place de véhicule n'a pas de banc double retrait »). Le lit (BETT_DOPPELT) et le matériel (MAT_DOPPELT)
// ont déjà le leur (r-c-ressourcen.test.js). Concept : « À chaque recalcul, remplacer les consommations provisoires de la variante
// précédente sur sa copie. Une réservation réelle rapprochée d'une ligne simulée devient sa preuve. Elle ne consomme pas une deuxième
// fois le lit, la place ou l'article. En cas d'identité ambiguë, demander le rapprochement. » Données fictives (V1, A, B, P-…).
import { describe, it, expect } from "vitest";
import { fahrzeugePruefen } from "../fahrzeug.js";
import { berlinMinuten, tagSegment } from "../kernBruecke.js";

const NACHT = { von: berlinMinuten("2026-12-14", "22:00"), bis: berlinMinuten("2026-12-15", "06:00") };
const fz = (id, eig = {}) => ({ typ: "fahrzeug", id, verfuegbar: [{ von: 0, bis: 9e12 }], eigenschaften: { kennzeichen: id, status: "verfuegbar", sitze: 4, ...eig } });
const fahrer = (id) => [{ personId: id, fuehrerschein: "gueltig" }];
const Q = { fuehrerscheine: "gelesen" };
const A = { engagementId: "A", baustelle: "A", segment: NACHT, personen: 3, fahrer: fahrer("P1"), personIds: ["P1", "P2", "P3"] };
const B = { engagementId: "B", baustelle: "B", segment: NACHT, personen: 2, fahrer: fahrer("P4"), personIds: ["P4", "P5"] };
const codes = (v) => v.gruende.map((g) => g.code);

describe("§7.8 · place de véhicule : pas de double retrait", () => {
  it("réservation réelle du MÊME engagement rapprochée de la ligne simulée : elle en est la preuve, une seule consommation", () => {
    const belegt = [{ ressourceId: "V1", engagementId: "A", segment: { ...NACHT }, rolle: "fahrzeug" }];   // réelle, déjà dans l'app
    const r = fahrzeugePruefen({ bedarfe: [A], fahrzeuge: [fz("V1")], belegt, quellen: Q });
    expect(r.verdikte[0].zustand).toBe("bereit");
    expect(codes(r.verdikte[0])).not.toContain("FZ_BELEGT");
    expect(r.zuteilungen).toEqual([{ ressourceId: "V1", engagementId: "A", segment: NACHT, rolle: "fahrzeug" }]);   // une seule ligne, pas deux
  });
  it("cette réservation ne libère pas le véhicule pour un autre engagement aux mêmes heures (aucune place comptée deux fois)", () => {
    const belegt = [{ ressourceId: "V1", engagementId: "A", segment: { ...NACHT }, rolle: "fahrzeug" }];
    const r = fahrzeugePruefen({ bedarfe: [A, B], fahrzeuge: [fz("V1")], belegt, quellen: Q });
    const v = Object.fromEntries(r.verdikte.map((x) => [x.engagementId, x]));
    expect(v.A.zustand).toBe("bereit");
    expect(v.B.zustand).toBe("nicht_moeglich");
    expect(codes(v.B)).toContain("FZ_BELEGT");
    expect(r.zuteilungen.filter((z) => z.ressourceId === "V1")).toHaveLength(1);
  });
  it("recalcul : les consommations provisoires de la variante précédente sont REMPLACÉES, jamais ajoutées (3 recalculs = même résultat)", () => {
    const erst = fahrzeugePruefen({ bedarfe: [A, B], fahrzeuge: [fz("V1"), fz("V2")], quellen: Q });
    expect(erst.zuteilungen).toHaveLength(2);
    let belegt = erst.zuteilungen;
    for (let i = 0; i < 3; i += 1) {
      const neu = fahrzeugePruefen({ bedarfe: [A, B], fahrzeuge: [fz("V1"), fz("V2")], belegt, quellen: Q });
      expect(neu.verdikte.map((v) => [v.engagementId, v.zustand])).toEqual(erst.verdikte.map((v) => [v.engagementId, v.zustand]));
      expect(neu.zuteilungen).toEqual(erst.zuteilungen);
      for (const v of neu.verdikte) expect(codes(v)).not.toContain("FZ_BELEGT");
      belegt = neu.zuteilungen;
    }
  });
  it("Zuordnung réelle du Fuhrpark à un membre de l'équipe : c'est la même place, pas une deuxième", () => {
    const belegt = [{ ressourceId: "V1", engagementId: "fuhrpark-zuordnung:7", personId: "P2", segment: tagSegment("2026-12-14") }];
    const r = fahrzeugePruefen({ bedarfe: [A], fahrzeuge: [fz("V1", { sitze: 3 })], belegt, quellen: Q });
    expect(r.verdikte[0].zustand).toBe("bereit");
    expect(r.zuteilungen).toHaveLength(1);
  });
  it("identité ambiguë (autre engagement, personne hors de l'équipe) : jamais rapprochée en silence — le véhicule reste pris", () => {
    const belegt = [{ ressourceId: "V1", engagementId: "fuhrpark-zuordnung:8", personId: "P9", segment: tagSegment("2026-12-14") }];
    const r = fahrzeugePruefen({ bedarfe: [A], fahrzeuge: [fz("V1")], belegt, quellen: Q });
    expect(r.verdikte[0].zustand).toBe("nicht_moeglich");
    expect(r.zuteilungen).toEqual([]);
  });
  it("places : la réservation réelle ne retire pas les places une deuxième fois (3 personnes, 3 places : admis)", () => {
    const belegt = [{ ressourceId: "V1", engagementId: "A", segment: { ...NACHT }, rolle: "fahrzeug" }];
    const r = fahrzeugePruefen({ bedarfe: [A], fahrzeuge: [fz("V1", { sitze: 3 })], belegt, quellen: Q });
    expect(r.verdikte[0].zustand).toBe("bereit");
    expect(codes(r.verdikte[0])).not.toContain("FZ_PLAETZE");
  });
});
