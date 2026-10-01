// ============================================================
//  P2 · 02.10.2026 — LOT H : UN KASTEN DEPUIS UNE PHRASE.
//  Wortlaut 340 ; docs/KONZEPT-PLANUNGSASSISTENT-V2.md, section 9.
//
//  Banc d'unité : la phrase se LIT, et ce qu'elle ne dit pas est nommé. Il ne
//  prouve pas que le Kasten se pose à l'écran : c'est la porte de l'hôte, et
//  elle se regarde au navigateur.
// ============================================================
import { describe, it, expect } from "vitest";
import { planSatz, kastenAusSatz, postenAus, baustelleAus, wochentagAus, istPlanSatz } from "../planSatz.js";
import { offenePosten } from "../wochenVorschlag.js";

const WEEK = { tag: "KW40", monday: new Date(2026, 8, 28), blocks: [] };

describe("lot H · la phrase se lit par ses morceaux", () => {
  it("la phrase du concept rend le chantier, le jour, l'horaire et trois postes", () => {
    const r = planSatz("Plane Hanau am Montag, 22 bis 6, eine SA und zwei SI", { week: WEEK });
    expect(r.erkannt).toBe(true);
    expect(r.fehlend).toEqual([]);
    expect(r.werte).toMatchObject({ baustelle: "Hanau", d: 0, datum: "2026-09-28", von: "22:00", bis: "06:00" });
    expect(r.werte.posten).toEqual([
      { funktion: "150 SA", anzahl: 1, anzahlAngenommen: false },
      { funktion: "100 SI", anzahl: 2, anzahlAngenommen: false },
    ]);
  });
  it("une date écrite tombe sur SON jour de la semaine affichée, ou se dit hors semaine", () => {
    expect(planSatz("Plane Hanau Nord am 2.10. von 7 bis 15 Uhr, 2 x SI", { week: WEEK }).werte)
      .toMatchObject({ baustelle: "Hanau Nord", d: 4, datum: "2026-10-02", von: "07:00", bis: "15:00" });
    const r = planSatz("Plane Hanau am 20.10. von 7 bis 15, eine SA", { week: WEEK });
    expect(r.fehlend).toEqual(["tag_ausserhalb"]);
    expect(r.werte.d).toBeNull();
  });
  it("ce que la phrase ne dit pas est NOMMÉ, jamais deviné", () => {
    const r = planSatz("Plane Hanau, eine SA", { week: WEEK });
    expect(r.fehlend).toEqual(["tag", "uhrzeit"]);
    expect(r.werte.von).toBeNull();
    expect(planSatz("Plane am Montag 7 bis 15", { week: WEEK }).fehlend).toEqual(["baustelle", "posten"]);
  });
  it("« die SA » désigne un poste, et le nombre supposé se dit", () => {
    expect(postenAus("am Freitag 8 bis 16 die SA")).toEqual([{ funktion: "150 SA", anzahl: 1, anzahlAngenommen: true }]);
    expect(postenAus("drei SI und 2 SA")).toEqual([
      { funktion: "100 SI", anzahl: 3, anzahlAngenommen: false }, { funktion: "150 SA", anzahl: 2, anzahlAngenommen: false }]);
    expect(postenAus("nichts davon")).toEqual([]);
  });
  it("une question n'est pas un ordre de planification", () => {
    expect(istPlanSatz("Wer kann am Freitag die SA machen?")).toBe(false);
    expect(planSatz("Wer kann am Freitag die SA machen?", { week: WEEK })).toEqual({ erkannt: false, werte: null, fehlend: [] });
    expect(istPlanSatz("  bitte plane Hanau am Montag")).toBe(true);
  });
  it("le jour se lit en toutes lettres ; un jour n'est pas un chantier", () => {
    expect(wochentagAus("am Donnerstag")).toBe(3);
    expect(wochentagAus("nächste Woche")).toBeNull();
    expect(baustelleAus("Plane Montag, 7 bis 15")).toBeNull();
    expect(baustelleAus("Plane Musterstadt Ost am Freitag")).toBe("Musterstadt Ost");
  });
});

describe("lot H · le Kasten du brouillon", () => {
  it("une phrase complète rend un Kasten de la maison : titre, horaire, postes OUVERTS, aucun nom", () => {
    const b = kastenAusSatz(planSatz("Plane Hanau am Montag, 22 bis 6, eine SA und zwei SI", { week: WEEK }));
    expect(b.titles[0]).toBe("Hanau");
    expect(b.days[0].uhrzeit).toBe("22:00-06:00");
    expect(b.pers).toHaveLength(3);
    expect(b.pers.map((p) => p.perDay[0].funktion)).toEqual(["150 SA", "100 SI", "100 SI"]);
    expect(b.pers.every((p) => p.perDay[0].gemeldet === "")).toBe(true);
    // Posé dans une semaine, il ouvre exactement trois postes pour le brouillon.
    expect(offenePosten({ ...WEEK, blocks: [b] })).toHaveLength(3);
  });
  it("une phrase incomplète ne rend AUCUN Kasten", () => {
    expect(kastenAusSatz(planSatz("Plane Hanau, eine SA", { week: WEEK }))).toBeNull();
    expect(kastenAusSatz(planSatz("Guten Morgen", { week: WEEK }))).toBeNull();
    expect(kastenAusSatz(null)).toBeNull();
  });
});
