// ============================================================
//  JOSAN-P1-029 / P1-030 — LE MATÉRIEL DU PROJET (06.08.2026).
//
//  ① n°116 : « STORNIERT = STORNIERT PARTOUT », et n°40 : « tout ce qui s'y
//     rattache disparaît de TOUTE l'app — matériel compris ».
//     Les Einsätze d'un jour annulé étaient bien écartés de l'Ist
//     (`e.wirk.zaehlt`). Le MATÉRIEL de ce même jour, lui, entrait — et en
//     ressortait en candidat Nachtrag FACTURABLE. L'app proposait de facturer
//     au client le matériel d'un chantier qui n'a pas eu lieu.
//
//  ② n°109(b) : « chaque ligne de matériel porte son UNITÉ à côté de la
//     Menge ». L'Ist agrégeait par NOM seul : 400 Meter de câble + 2 Rolle
//     donnaient « 402 », sous une étiquette « Stück » codée en dur — dans un
//     PDF envoyé au client. Additionner des mètres et des rouleaux ne donne
//     rien qui existe.
//
//  Limite assumée et dite : `sollMaterial` reste `[{name, menge}]`, SANS
//  unité. La comparaison au Soll se fait donc par nom. Changer la forme du
//  Soll est une décision de modèle de données, pas une correction technique.
// ============================================================
import { describe, it, expect } from "vitest";
import { projektIst, nachtragKandidaten } from "../modules/projekte/logic.js";

const PROJEKT = {
  id: "p1", name: "InfraGo KL", kunde: "InfraGo", projektNr: "P-100",
  anrs: ["A-1"], zeitraum: { von: "2026-08-01", bis: "2026-08-31" },
  sollMaterial: [{ name: "Kabel", menge: 300 }],
};

/** Une semaine d'un seul jour, avec son statut et son matériel. */
function woche(status, mat) {
  const days = Array.from({ length: 7 }, () => ({ uhrzeit: "", kunde: "", anr: "", status: "" }));
  days[0] = { uhrzeit: "07:00-15:00", kunde: "InfraGo", anr: "A-1", status };
  const titles = Array.from({ length: 7 }, (_, i) => (i === 0 ? "Kaiserslautern Hbf" : ""));
  const perDay = Array.from({ length: 7 }, (_, i) => (i === 0
    ? { gemeldet: "Daniel Hebinger", abgerechnet: "", funktion: "100 SI" }
    : { gemeldet: "", abgerechnet: "", funktion: "" }));
  return [{ tag: "KW32", monday: new Date("2026-08-03T00:00:00").toISOString(),
    blocks: [{ titles, days, pers: [{ perDay }], mat }] }];
}

describe("① le matériel d'un jour STORNIERT ne compte pas", () => {
  it("un jour normal : le matériel entre dans l'Ist", () => {
    const ist = projektIst({ weeks: woche("", [{ name: "Kabel", menge: 400, einheit: "Meter", tag: 0 }]), projekt: PROJEKT });
    expect(Object.values(ist.material).reduce((s, x) => s + x, 0)).toBe(400);
  });

  it("un jour STORNIERT : rien n'entre — ni les heures, ni le matériel", () => {
    const ist = projektIst({ weeks: woche("Storniert", [{ name: "Kabel", menge: 400, einheit: "Meter", tag: 0 }]), projekt: PROJEKT });
    expect(ist.schichten, "les heures étaient déjà écartées").toBe(0);
    expect(ist.material, "le matériel ne l'était PAS — il ressortait en Nachtrag facturable")
      .toEqual({});
  });

  it("et il ne produit donc aucun candidat Nachtrag", () => {
    const weeks = woche("Storniert", [{ name: "Kabel", menge: 400, einheit: "Meter", tag: 0 }]);
    const ist = projektIst({ weeks, projekt: PROJEKT });
    const k = nachtragKandidaten({ projekt: PROJEKT, ist });
    expect(k.filter((x) => x.typ === "material"),
      "on proposait de facturer le matériel d'un chantier annulé").toEqual([]);
  });
});

describe("② deux unités du même article ne s'additionnent pas", () => {
  const weeks = woche("", [
    { name: "Kabel", menge: 400, einheit: "Meter", tag: 0 },
    { name: "Kabel", menge: 2, einheit: "Rolle", tag: 0 },
  ]);

  it("l'Ist garde les deux grandeurs séparées", () => {
    const ist = projektIst({ weeks, projekt: PROJEKT });
    const valeurs = Object.values(ist.material).sort((a, b) => a - b);
    expect(valeurs, "c'était { Kabel: 402 } — quatre cent deux quoi ?").toEqual([2, 400]);
    expect(Object.keys(ist.material)).toHaveLength(2);
  });

  it("le candidat Nachtrag porte l'UNITÉ réelle, pas « Stück » en dur", () => {
    const ist = projektIst({ weeks, projekt: PROJEKT });
    const mats = nachtragKandidaten({ projekt: PROJEKT, ist }).filter((x) => x.typ === "material");
    const einheiten = mats.map((m) => m.einheit).sort();
    expect(einheiten).toContain("Meter");
    expect(einheiten).not.toContain("Stück");
    expect(mats.some((m) => /400 Meter/.test(m.betreff)),
      "le texte envoyé au client doit dire l'unité").toBe(true);
  });

  it("sans unité saisie, le comportement d'avant est conservé", () => {
    const w = woche("", [{ name: "Bake", menge: 6, tag: 0 }]);
    const ist = projektIst({ weeks: w, projekt: PROJEKT });
    expect(ist.material).toEqual({ Bake: 6 });
    const k = nachtragKandidaten({ projekt: PROJEKT, ist }).filter((x) => x.typ === "material");
    expect(k[0] && k[0].einheit, "faute d'unité connue, « Stück » reste le défaut").toBe("Stück");
  });
});
