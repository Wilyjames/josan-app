// n°103 — l'Übersicht des absences : la logique pure.
import { describe, it, expect } from "vitest";
import { periodenStatus, verfPerioden, abwesenheitsListe, heuteAbwesend } from "../logic.js";

const HEUTE = "2026-08-06";

describe("periodenStatus — aktiv / kommend / vorbei", () => {
  it("chevauche aujourd'hui = aktiv ; futur = kommend ; passé = vorbei", () => {
    expect(periodenStatus("2026-08-05", "2026-08-08", HEUTE)).toBe("aktiv");
    expect(periodenStatus("2026-08-06", "2026-08-06", HEUTE)).toBe("aktiv");
    expect(periodenStatus("2026-08-10", "2026-08-12", HEUTE)).toBe("kommend");
    expect(periodenStatus("2026-07-01", "2026-07-05", HEUTE)).toBe("vorbei");
    expect(periodenStatus("", "", HEUTE)).toBe("unbekannt");
  });
});

describe("verfPerioden — les jours « nein » regroupés en périodes", () => {
  it("trois jours contigus = UNE période de 3 jours", () => {
    const p = verfPerioden({ "2026-08-10": "nein", "2026-08-11": "nein", "2026-08-12": "nein" });
    expect(p).toEqual([{ von: "2026-08-10", bis: "2026-08-12", tage: 3 }]);
  });
  it("un trou coupe la période ; les « ja » ne comptent pas", () => {
    const p = verfPerioden({ "2026-08-10": "nein", "2026-08-11": "ja", "2026-08-12": "nein" });
    expect(p).toHaveLength(2);
    expect(p[0]).toEqual({ von: "2026-08-10", bis: "2026-08-10", tage: 1 });
  });
  it("vide ou absent : aucune période, aucun plantage", () => {
    expect(verfPerioden({})).toEqual([]);
    expect(verfPerioden(null)).toEqual([]);
  });
});

describe("abwesenheitsListe — les trois familles", () => {
  const antraege = [
    { id: "a1", typ: "urlaub", status: "genehmigt", name: "Anna", von: "2026-08-04", bis: "2026-08-07" },
    { id: "a2", typ: "krank", status: "genehmigt", name: "Ben", von: "2026-08-06", bis: "2026-08-08", quelle: "buero" },
    { id: "a3", typ: "urlaub", status: "eingereicht", name: "Cem", von: "2026-08-10", bis: "2026-08-12" },
    { id: "a4", typ: "krank", status: "abgelehnt", name: "Dua", von: "2026-08-01" },
  ];
  const verf = { "ma-eva": { "2026-08-06": "nein", "2026-08-07": "nein" } };
  const mitarbeiter = [{ id: "ma-eva", name: "Eva" }];
  const liste = abwesenheitsListe({ antraege, verf, mitarbeiter, heute: HEUTE });

  it("seuls les GENEHMIGT comptent — un eingereicht n'agit encore nulle part", () => {
    expect(liste.urlaub.map((u) => u.name)).toEqual(["Anna"]);
    expect(liste.krank.map((k) => k.name)).toEqual(["Ben"]);
  });
  it("la saisie bureau porte sa source (« telefonisch erfasst »)", () => {
    expect(liste.krank[0].quelle).toBe("telefonisch erfasst");
    expect(liste.urlaub[0].quelle).toBe("vom Mitarbeiter beantragt");
  });
  it("les jours « nein » deviennent une période nommée", () => {
    expect(liste.nichtVerfuegbar).toEqual([{ name: "Eva", maId: "ma-eva", art: "Nicht verfügbar",
      von: "2026-08-06", bis: "2026-08-07", tage: 2, status: "aktiv" }]);
  });
  it("« heute abwesend » réunit les trois familles, une fois par personne", () => {
    const heute = heuteAbwesend(liste);
    expect(heute.map((h) => h.name)).toEqual(["Anna", "Ben", "Eva"]);
  });
});
