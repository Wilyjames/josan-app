// AUDIT A2-partiels (13.11) — bancs ROUGES sur des fonctions pures. Monde inventé.
import { describe, it, expect } from "vitest";
import { anfragenWarteschlange, sichtbareArten } from "../../modules/mitteilungen/warteschlange.js";
import { DISPO_ALLOW } from "../../lib/roles.js";
import { wochenBlickTage } from "../../modules/ma/maPlanLogik.js";
import { abschlussDatenJeSchicht, abschlussAmpel } from "../../modules/durchfuehrung/abschluss.js";

describe("FAUTE-A2-partiels-02 · file des Anfragen : un Tausch lu au numéro du jour", () => {
  it("un Tausch pour le jeudi dans 4 semaines n'est pas « dringend » ni « KW 1 »", () => {
    const r = anfragenWarteschlange({ drole: "chefin", ansichten: ["antr"], jetzt: new Date("2026-11-13T10:00:00Z"),
      quellen: { antraege: [], sonstige: [{ id: "t3", typ: "tausch", name: "MA Test", mitarbeiterId: "m1", status: "beantragt",
        createdAt: "2026-11-13T09:00:00Z", schichtRef: { weekTag: "07.12-13.12.26", block: 0, tag: 3, datum: "2026-12-10" } }] } });
    const z = r.zeilen.find((x) => String(x.id).includes("t3"));
    expect(z, "la ligne existe").toBeTruthy();
    expect(z.faellig).toBe("2026-12-10");
    expect(z.prioritaet).not.toBe(3);
  });
});

describe("FAUTE-A2-partiels-03 · file des Anfragen : du travail montré sans droit de décision", () => {
  for (const drole of ["teamleiter", "qm"]) {
    it(`${drole} : ni « ln » ni « stellungnahme » (vue seule, darfSchreiben faux)`, () => {
      const a = sichtbareArten({ drole, ansichten: DISPO_ALLOW[drole] || [] });
      expect(a).not.toContain("ln");
      expect(a).not.toContain("stellungnahme");
    });
  }
});

describe("FAUTE-A2-partiels-04 · semaine du MA : une Ausfallschicht en attente affichée « storno »", () => {
  it("« Ausfall · Entscheidung offen » reste SA Schicht (MaSearch.jsx:30, PR-ma-f-06)", () => {
    const t = wochenBlickTage({ tage: ["Mo"], datumVon: () => new Date(2026, 10, 9), heute: new Date(2026, 10, 9),
      eins: [{ id: "a", tag: 0, block: 0, baustelle: "B", wirk: { zaehlt: false, pending: true, label: "Ausfall · Entscheidung offen" } }] });
    expect(t[0].schichten[0].punkt).not.toBe("storno");
  });
});

describe("FAUTE-A2-partiels-05 · Ampel : Ist-Zeit exigée de la personne ABSENTE", () => {
  it("un présent avec Ist-Zeit + un « nicht durchgeführt » ⇒ zeitenErfasst vrai", () => {
    const liste = [
      { id: "K_0_0_0", weekTag: "K", block: 0, tag: 0, pi: 0, name: "A", status: "durchgefuehrt", datum: "2026-10-05" },
      { id: "K_0_0_1", weekTag: "K", block: 0, tag: 0, pi: 1, name: "B", status: "nicht_durchgefuehrt", datum: "2026-10-05" },
    ];
    const [d] = abschlussDatenJeSchicht(liste, () => "Erfolgreich", { K_0_0_0: { von: "07:00", bis: "15:00", st: "ok" } });
    expect(d.zeitenErfasst).toBe(true);
    expect(abschlussAmpel(d).abschliessbar).toBe(true);
  });
  it("témoin : sans l'absent, la même Schicht est verte", () => {
    const [d] = abschlussDatenJeSchicht([{ id: "K_0_0_0", weekTag: "K", block: 0, tag: 0, pi: 0, name: "A", status: "durchgefuehrt", datum: "2026-10-05" }],
      () => "Erfolgreich", { K_0_0_0: { von: "07:00", bis: "15:00", st: "ok" } });
    expect(d.zeitenErfasst).toBe(true);
  });
});
