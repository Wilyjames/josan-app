// ZF-m1 · ZF-m2 · bords (B.zf01, 07.11.2026). Données inventées.
import { describe, it, expect } from "vitest";
import { abwesenheitUeberschneidung } from "../../modules/abwesenheit/logic.js";
import { kategorienAusDaten, nachweisMonat } from "../../modules/lohn/nachweis.js";
import { statusWirkung } from "../../lib/lohn.js";

describe("ZF-m1 · la personne : maId d'abord, sinon gleicherName", () => {
  const da = [{ id: "u1", typ: "urlaub", name: "Anna Muster", maId: "m-1", von: "2026-11-16", bis: "2026-11-20", status: "genehmigt" }];
  it("même maId, nom abîmé → conflit", () => {
    expect(abwesenheitUeberschneidung(da, { typ: "urlaub", name: "Anna  Muster ", maId: "m-1", von: "2026-11-18" })).not.toBe(null);
  });
  it("homonyme : même nom, AUTRE maId → pas de conflit (deux personnes)", () => {
    expect(abwesenheitUeberschneidung(da, { typ: "urlaub", name: "Anna Muster", maId: "m-2", von: "2026-11-18" })).toBe(null);
  });
  it("autre personne sans maId → pas de conflit", () => {
    expect(abwesenheitUeberschneidung(da, { typ: "urlaub", name: "Bert Beispiel", von: "2026-11-18" })).toBe(null);
  });
});

describe("ZF-m2 · Krank le week-end : seulement un jour PLANIFIÉ", () => {
  const ma = { id: "m-1", name: "Anna Muster", vertrag: "vollzeit" };
  const sa = new Date(2026, 10, 14);
  const krank = { id: "k1", typ: "krank", name: "Anna Muster", von: "2026-11-14", bis: "2026-11-15", status: "genehmigt", fileId: "f" };
  const e = (extra = {}) => [{ id: "e1", name: "Anna Muster", date: sa, von: "07:00", bis: "15:00", net: 450, ...extra }];
  const krankTage = (einsaetze, antraege = [krank]) => kategorienAusDaten({ monat: "2026-11", ma, antraege, einsaetze })
    .filter((x) => x.kuerzel === "Krank").map((x) => x.datum);
  it("samedi planifié payé, dimanche sans Schicht non", () => { expect(krankTage(e())).toEqual(["2026-11-14"]); });
  it("week-end sans aucune Schicht : rien (règle d'avant)", () => { expect(krankTage([])).toEqual([]); });
  it("Schicht stornierte : pas planifiée", () => { expect(krankTage(e({ wirk: statusWirkung("storniert") }))).toEqual([]); });
  it("Ausfall en attente de décision : planifié", () => { expect(krankTage(e({ wirk: statusWirkung("ausfallschicht") }))).toEqual(["2026-11-14"]); });
  it("l'Urlaub garde les jours ouvrés (samedi planifié non compté)", () => {
    const u = { id: "u1", typ: "urlaub", name: "Anna Muster", von: "2026-11-14", bis: "2026-11-14", status: "genehmigt" };
    expect(kategorienAusDaten({ monat: "2026-11", ma, antraege: [u], einsaetze: e() }).filter((x) => x.kuerzel === "Urlaub")).toEqual([]);
  });
  it("pas de double paie : le jour porte le Krank, pas l'Einsatz en plus", () => {
    const kat = kategorienAusDaten({ monat: "2026-11", ma, antraege: [krank], einsaetze: e({ status: "", funktion: "100 SI" }) });
    const n = nachweisMonat({ monat: "2026-11", name: "Anna Muster", sd: { mitarbeiter: [ma] }, einsaetze: e({ status: "", funktion: "100 SI" }), kategorien: kat });
    const z = n.zeilen.filter((x) => x.datum === "2026-11-14");
    expect(z.map((x) => x.als)).toEqual(["Krank"]);
  });
});
