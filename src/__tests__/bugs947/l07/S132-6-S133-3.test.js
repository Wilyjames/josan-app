// ============================================================
//  BUGS-947 · L07 — LE PANNEAU ET LE COMPAS DU COVOITURAGE.
//
//  S132-6  `schichtFgIndikator` ne filtrait `vs` que par le JOUR et le
//          CHANTIER. Un Vorschlag dont l equipage roule deja dans une
//          Fahrgemeinschaft CONFIRMEE de la meme Schicht versait donc ses
//          kilometres dans `potenzialKm` — les memes qui sont deja comptes
//          dans `bereitsKm`. Le panneau annoncait un potentiel acquis.
//
//  S133-3  `FG_PLAN_MOTIFS` contient `passagier_offen`, et `fgAktualitaet`
//          emet CE MEME motif pour un depassement de capacite (regle 8).
//          Un cas « Fahrt nach Planänderung » s ouvrait donc alors que tout
//          le monde est encore planifie : `weg` vide, `ohnePlatz` vide, et
//          une phrase « Nicht mehr eingeplant: » qui ne nomme personne.
// ============================================================
import { describe, it, expect } from "vitest";
import { schichtFgIndikator, INDIKATOR_ZUSTAND } from "../../../modules/fahrgemeinschaft/indikator.js";
import { fahrtNachPlanaenderungListe } from "../../../modules/fahrgemeinschaft/menue.js";

const TAG = "2026-09-07";
const ZIEL = "Worms Hbf";

describe("S132-6 — un Vorschlag deja tranche n est plus un potentiel", () => {
  const EQUIPAGE = { fahrer: { name: "Anna" }, mitfahrer: [{ name: "Bernd" }] };
  const FG = { datum: TAG, baustelle: ZIEL, status: "Bestätigt", ...EQUIPAGE, kmErsparnis: 40 };
  const VS_GLEICH = { datum: TAG, baustelle: ZIEL, ...EQUIPAGE, kmErsparnis: 40 };
  const VS_ANDERS = { datum: TAG, baustelle: ZIEL, fahrer: { name: "Carlo" },
    mitfahrer: [{ name: "Dora" }], kmErsparnis: 60 };
  const BASIS = { datumIso: TAG, baustelle: ZIEL, mitarbeiterZahl: 5,
    autoNamen: ["Anna", "Bernd", "Carlo", "Dora"] };

  it("le MEME trajet, vu d avant et d apres, n est compte qu une fois", () => {
    const i = schichtFgIndikator({ ...BASIS, fahrgemeinschaften: [FG], vorschlaege: [VS_GLEICH] });
    expect(i.zustand).toBe(INDIKATOR_ZUSTAND.ANALYSIERT);
    expect(i.bereitsKm, "les 40 km sont acquis").toBe(40);
    expect(i.potenzialKm, "et ne sont PLUS un potentiel").toBe(null);
    expect(i.vorschlaege, "il ne reste rien a decider").toBe(0);
  });

  it("un Vorschlag qui porte un STATUT est tranche, lui aussi", () => {
    const i = schichtFgIndikator({ ...BASIS, fahrgemeinschaften: [],
      vorschlaege: [{ ...VS_ANDERS, status: "Bestätigt" }] });
    expect(i.potenzialKm).toBe(null);
    expect(i.vorschlaege).toBe(0);
  });

  it("un Vorschlag d un AUTRE equipage reste un potentiel entier", () => {
    const i = schichtFgIndikator({ ...BASIS, fahrgemeinschaften: [FG], vorschlaege: [VS_ANDERS] });
    expect(i.bereitsKm).toBe(40);
    expect(i.potenzialKm).toBe(60);
    expect(i.vorschlaege).toBe(1);
  });

  it("et les deux ensemble : seul l equipage neuf compte", () => {
    const i = schichtFgIndikator({ ...BASIS, fahrgemeinschaften: [FG],
      vorschlaege: [VS_GLEICH, VS_ANDERS] });
    expect(i.potenzialKm).toBe(60);
    expect(i.vorschlaege).toBe(1);
  });
});

describe("S133-3 — un cas sans personne n est pas un cas", () => {
  const week = { tag: "KW37", monday: new Date(TAG + "T00:00:00").toISOString() };
  // Tout le monde est encore planifie sur le chantier, ce jour-la.
  const einsaetze = [
    { name: "Anna", maId: "ma-anna", baustelle: ZIEL, tag: 0, status: "" },
    { name: "Bernd", maId: "ma-bernd", baustelle: ZIEL, tag: 0, status: "" },
    { name: "Cem", maId: "ma-cem", baustelle: ZIEL, tag: 0, status: "" },
  ];
  const fg = (o) => ({ id: "fg-1", datum: TAG, baustelle: ZIEL, status: "Bestätigt",
    fahrer: { maId: "ma-anna", name: "Anna" },
    mitfahrer: [{ maId: "ma-bernd", name: "Bernd" }, { maId: "ma-cem", name: "Cem" }], ...o });

  it("un depassement de capacite n ouvre PAS un cas « Fahrt nach Planänderung »", () => {
    // 2 Mitfahrer pour 1 place : `fgAktualitaet` emet `passagier_offen`.
    const r = fahrtNachPlanaenderungListe({ week, einsaetze, fahrgemeinschaften: [fg({ plaetze: 1 })] });
    expect(r, "aucun nom a dire, donc aucun cas").toEqual([]);
  });

  it("mais un passager vraiment retire du plan en ouvre un, nomme", () => {
    const ohneCem = einsaetze.filter((e) => e.name !== "Cem");
    const r = fahrtNachPlanaenderungListe({ week, einsaetze: ohneCem, fahrgemeinschaften: [fg({ plaetze: 4 })] });
    expect(r).toHaveLength(1);
    expect(r[0].weg).toEqual(["Cem"]);
    expect(r[0].grund).toMatch(/Cem/);
  });

  it("et un conducteur retire du plan aussi", () => {
    const ohneAnna = einsaetze.filter((e) => e.name !== "Anna");
    const r = fahrtNachPlanaenderungListe({ week, einsaetze: ohneAnna, fahrgemeinschaften: [fg({ plaetze: 4 })] });
    expect(r).toHaveLength(1);
    expect(r[0].stand).toBe("fahrer_weg");
    expect(r[0].weg).toEqual(["Anna"]);
  });
});
