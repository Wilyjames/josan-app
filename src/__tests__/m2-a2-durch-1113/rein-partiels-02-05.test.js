// M2.a2-durch (13.11) — les bancs de rein.rouge (audit A2-partiels 02, 03, 04, 05), déplacés ici :
// rein.rouge.test.js reste supprimé comme au train 37 (OUI chef-38 …rpev, condition 1). 02/03/04 jouent
// la version du 37 (clés komm:anfragen_nur_mit_recht et ma:plan_nur_echter_storno) ; aucune assertion retirée. Monde inventé.
import { describe, it, expect } from "vitest";
import { anfragenWarteschlange, sichtbareArten } from "../../modules/mitteilungen/warteschlange.js"; import { ANFRAGEN_NUR_MIT_RECHT as NUR_MIT_ENTSCHEIDUNG_SCHALTER } from "../../modules/mitteilungen/schalter.js"; import { NUR_ECHTER_STORNO } from "../../modules/ma/stornoSchalter.js"; import { _readFromFuerBank } from "../../data/backendFlag.js";   // 03 et 04 sous EIN (clés du 37)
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
      _readFromFuerBank({ [NUR_MIT_ENTSCHEIDUNG_SCHALTER]: "an" }); let a; try { a = sichtbareArten({ drole, ansichten: DISPO_ALLOW[drole] || [] }); } finally { _readFromFuerBank(null); }
      expect(a).not.toContain("ln");
      expect(a).not.toContain("stellungnahme");
    });
  }  it("AUS (défaut) : la prod est inchangée — teamleiter et qm gardent « ln » et « stellungnahme » ; chefin les garde sous EIN", () => { _readFromFuerBank({}); try { for (const d of ["teamleiter", "qm"]) { const a = sichtbareArten({ drole: d, ansichten: DISPO_ALLOW[d] || [] }); expect(a).toContain("ln"); expect(a).toContain("stellungnahme"); } _readFromFuerBank({ [NUR_MIT_ENTSCHEIDUNG_SCHALTER]: "an" }); const c = sichtbareArten({ drole: "chefin", ansichten: DISPO_ALLOW.chefin || [] }); expect(c).toContain("ln"); expect(c).toContain("stellungnahme"); } finally { _readFromFuerBank(null); } });
});

describe("FAUTE-A2-partiels-04 · semaine du MA : une Ausfallschicht en attente affichée « storno »", () => {
  it("« Ausfall · Entscheidung offen » reste SA Schicht (MaSearch.jsx:30, PR-ma-f-06)", () => {
    _readFromFuerBank({ [NUR_ECHTER_STORNO]: "an" }); let t; try { t = wochenBlickTage({ tage: ["Mo"], datumVon: () => new Date(2026, 10, 9), heute: new Date(2026, 10, 9),
      eins: [{ id: "a", tag: 0, block: 0, baustelle: "B", wirk: { zaehlt: false, pending: true, label: "Ausfall · Entscheidung offen" } }] }); } finally { _readFromFuerBank(null); }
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
