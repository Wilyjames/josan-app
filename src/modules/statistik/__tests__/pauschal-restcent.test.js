// ============================================================
//  11.08 · DÉFAUT n°76 — LE RÉSIDU D'ARRONDI TOMBAIT SUR LA DERNIÈRE LIGNE,
//  MÊME QUAND ELLE N'AVAIT AUCUNE PART.
//
//  Mesuré à l'écran, Rentabilität je Baustelle, période « Jahr 2026 » :
//
//      FINALTEST-BAU-002 · 003 · 004 · 006 · 001   3348,28 €
//      FINALTEST-BAU-007                            −0,02 €   ←
//      FINALTEST-BAU-005                             0,00 €
//
//  BAU-007 n'a aucun jour comptant — sa seule Schicht est stornierte. Il
//  recevait pourtant une charge, et cette charge était NÉGATIVE :
//
//      5 × 3348,28 = 16 741,40     pool = 16 741,38     résidu = −0,02
//
//  L'ancien code écrivait « si dernière ligne → pool − déjà réparti ». Deux
//  fautes en une : un chantier sans part recevait quelque chose, et ce
//  quelque chose pouvait être négatif — une charge négative améliore un
//  résultat sans que rien ne l'explique.
//
//  Le résidu est réel : la somme des parts doit valoir le pool au centime.
//  Mais il appartient à celui qui PORTE la charge, jamais à un spectateur.
// ============================================================
import { describe, it, expect } from "vitest";
import { rentabilitaetJeBaustelle } from "../logic.js";

/** Un Einsatz comptant, minimal — ce que la rentabilité regarde. */
// `_tage` compte des clés `baustelle|wi|tag` : deux Einsätze du MÊME jour ne
// font qu'un jour. On dérive donc `tag` de la date, sinon deux journées
// distinctes se confondraient en une — et le banc mesurerait autre chose que
// ce qu'il annonce.
const einsatz = (baustelle, iso, id) => ({
  id, baustelle, kunde: "", anr: "", date: new Date(iso + "T12:00:00"),
  wi: 0, tag: +iso.slice(8, 10), wirk: { zaehlt: true },
});
/** …et un qui NE compte pas (storniert) : présent, sans jour comptant. */
const storniert = (baustelle, iso, id) => ({
  ...einsatz(baustelle, iso, id), wirk: { zaehlt: false },
});

const lauf = (einsaetze, kostenPositionen) => rentabilitaetJeBaustelle({
  einsaetze, lohnBy: {}, fuelBy: {}, erloes: {},
  kostenPositionen, decisions: {}, besondereKosten: 0,
  periode: "jahr", ankerIso: new Date("2026-06-15T12:00:00"),
});

// Le mode de l'écran mesuré : « Schlüssel: pro Kopf & Tag ». C'est celui où
// « aucun jour comptant » veut dire « aucune part » — donc celui où un
// résidu déversé sur un spectateur se voit.
const pauschal = (betrag, id) => ({ id, kategorie: "psa_kleidung", betrag,
  datum: "2026-08-05", bezeichnung: "PSA", wirkung: "pauschal_tage" });

describe("n°76 · un chantier sans part ne reçoit rien — surtout pas du négatif", () => {
  it("① le défaut, reproduit : 5 parts arrondies dépassent le pool", () => {
    // 16741,38 € sur 5 → 3348,276 € chacun, arrondi 3348,28 → 16741,40.
    const teil = Math.round(1674138 / 5);
    expect(teil * 5, "les parts arrondies dépassent de 2 centimes").toBe(1674140);
    expect(1674138 - teil * 5).toBe(-2);
  });

  it("② le spectateur reste à ZÉRO, jamais en négatif", () => {
    const r = lauf(
      [einsatz("A", "2026-08-03", "e1"), einsatz("B", "2026-08-04", "e2"),
        einsatz("C", "2026-08-05", "e3"), einsatz("D", "2026-08-06", "e4"),
        einsatz("E", "2026-08-07", "e5"), storniert("Z", "2026-08-08", "e6")],
      [pauschal(16741.38, "k1")]);
    const z = r.zeilen.find((x) => x.baustelle === "Z");
    expect(z, "le chantier storniert est bien dans le tableau").toBeTruthy();
    expect(z.pauschalUmlage, "il n'a aucune part — il ne reçoit rien").toBe(0);
    expect(z.pauschalUmlage).not.toBeLessThan(0);
  });

  it("③ …et AUCUNE ligne n'est négative", () => {
    const r = lauf(
      [einsatz("A", "2026-08-03", "e1"), einsatz("B", "2026-08-04", "e2"),
        einsatz("C", "2026-08-05", "e3"), einsatz("D", "2026-08-06", "e4"),
        einsatz("E", "2026-08-07", "e5"), storniert("Z", "2026-08-08", "e6")],
      [pauschal(16741.38, "k1")]);
    const negatives = r.zeilen.filter((x) => x.pauschalUmlage < 0);
    expect(negatives.map((x) => `${x.baustelle}: ${x.pauschalUmlage}`)).toEqual([]);
  });

  it("④ la somme des parts vaut EXACTEMENT le pool — le résidu ne se perd pas", () => {
    const r = lauf(
      [einsatz("A", "2026-08-03", "e1"), einsatz("B", "2026-08-04", "e2"),
        einsatz("C", "2026-08-05", "e3"), einsatz("D", "2026-08-06", "e4"),
        einsatz("E", "2026-08-07", "e5"), storniert("Z", "2026-08-08", "e6")],
      [pauschal(16741.38, "k1")]);
    const somme = Math.round(r.zeilen.reduce((s, x) => s + x.pauschalUmlage, 0) * 100) / 100;
    expect(somme).toBe(16741.38);
  });

  it("⑤ le résidu va à la PLUS GROSSE part, pas au dernier venu", () => {
    // A a deux jours comptants, les autres un seul : la clé pro_kopf_tag lui
    // donne la plus grosse part, donc le centime en trop.
    const r = lauf(
      [einsatz("A", "2026-08-03", "e1"), einsatz("A", "2026-08-04", "e1b"),
        einsatz("B", "2026-08-05", "e2"), einsatz("C", "2026-08-06", "e3")],
      [{ id: "k1", kategorie: "psa_kleidung", betrag: 100.01, datum: "2026-08-05",
        bezeichnung: "PSA", wirkung: "pauschal_tage" }]);
    const parts = Object.fromEntries(r.zeilen.map((x) => [x.baustelle, x.pauschalUmlage]));
    const somme = Math.round(r.zeilen.reduce((s, x) => s + x.pauschalUmlage, 0) * 100) / 100;
    expect(somme).toBe(100.01);
    expect(parts.A, "la plus grosse part porte le résidu").toBeGreaterThanOrEqual(parts.B);
  });

  // ============================================================
  //  ⑥ — LA DÉCISION QUE CE BANC RÉCLAMAIT, PRISE LE 12.08 (DÉFAUT n°86).
  //
  //  Ce banc fixait l'inverse : « le coût existe et doit atterrir quelque
  //  part ; on ne le fait pas disparaître sous prétexte que le mois est vide.
  //  Ce banc fixe la règle pour qu'un changement futur soit une DÉCISION, pas
  //  un effet de bord. » La décision est venue de la mesure.
  //
  //  Vue Tag du 12.08.26, en production : aucun Einsatz ce jour-là, une seule
  //  ligne au tableau — FINALTEST-BAU-007, dont l'unique Schicht est
  //  stornierte. Elle portait **3 570,24 €** de frais généraux, seule, et
  //  l'écran voisin la déclarait déficitaire de ce montant.
  //
  //  Les deux préoccupations sont vraies et ne s'opposent pas : le montant ne
  //  disparaît pas — il est annoncé NON RÉPARTI, sur le bandeau, en toutes
  //  lettres. Il cesse seulement d'être imputé à un chantier qui n'a pas
  //  travaillé. C'est la règle déjà écrite deux fois dans le moteur : « un
  //  chantier à part nulle reste à zéro, toujours » (n°76).
  // ============================================================
  it("⑥ un chantier qui ne porte RIEN ne reçoit rien — et le pool se dit non réparti", () => {
    const r = lauf([storniert("Z", "2026-08-08", "e6")], [pauschal(500, "k1")]);
    const z = r.zeilen.find((x) => x.baustelle === "Z");
    expect(z.pauschalUmlage, "sa seule Schicht est stornierte").toBe(0);
    expect(r.pauschal.gesamt, "le montant ne disparaît pas…").toBe(500);
    expect(r.pauschal.verteilt, "…il n'est simplement imputé à personne").toBe(0);
  });

  it("⑦ dès qu'UNE ligne porte une Schicht, elle prend la part — pas les spectateurs", () => {
    const r = lauf(
      [einsatz("A", "2026-08-05", "e1"), storniert("Z", "2026-08-08", "e6")],
      [pauschal(500, "k1")]);
    const parts = Object.fromEntries(r.zeilen.map((x) => [x.baustelle, x.pauschalUmlage]));
    expect(parts.A).toBe(500);
    expect(parts.Z, "présent au tableau, mais il ne porte rien").toBe(0);
    expect(r.pauschal.verteilt).toBe(500);
  });
});
