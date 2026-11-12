// ============================================================
//  16.10.2026 · ORDRE DE LE PROPRIÉTAIRE — « quand un même matériel est dans un même
//  chantier sur une semaine, le Materialmanager ne doit pas hochzählen :
//  10 Sh2 Scheibe à Frankfurt de lundi à vendredi, c'est 10, pas 50 —
//  ce sont les mêmes 10 qui restent au chantier bis vendredi ».
//
//  Ce banc garde la LOI, pas une forme : le besoin d'une Baustelle est le
//  PLUS GROS JOUR (la règle VORHALTUNG que planBedarf tient déjà), jamais la
//  somme de la semaine. Deux Kästen du même chantier le MÊME jour, eux,
//  s'additionnent : deux équipes, deux lots de matériel.
// ============================================================
import { describe, it, expect } from "vitest";
import { materialVorschlaege } from "../logic.js";

const ART = { id: "std-sh2-scheibe", name: "SH2 Scheibe", kategorie: "signalmittel", bestand: 60, einheit: "Stück" };
const TAGE = [{ uhrzeit: "07-15" }, { uhrzeit: "07-15" }, { uhrzeit: "07-15" }, { uhrzeit: "07-15" }, { uhrzeit: "07-15" }];
const woche = (mat) => [{ monday: "2026-10-19", tag: "19.10-25.10.26", blocks: [{ titles: ["Frankfurt"], days: TAGE, mat }] }];

describe("le radar du matériel PLIE la semaine, il n'additionne pas (ordre de le propriétaire, 16.10.2026)", () => {
  it("① le même matériel cinq jours sur le même chantier demande UN séjour : 10, pas 50", () => {
    const mat = [0, 1, 2, 3, 4].map((tag) => ({ tag, artikelId: ART.id, name: ART.name, menge: 10 }));
    const v = materialVorschlaege([ART], [], woche(mat), { now: new Date("2026-10-18") })
      .find((x) => x.typ === "ausgeben_geplant" && x.baustelle === "Frankfurt");
    expect(v, "le radar doit proposer la sortie").toBeTruthy();
    expect(v.menge, "10 Scheiben restent au chantier toute la semaine — pas 50").toBe(10);
  });

  it("② le plus gros jour gagne : 10, 10, 18, 10, 10 demandent 18", () => {
    const mat = [10, 10, 18, 10, 10].map((menge, tag) => ({ tag, artikelId: ART.id, name: ART.name, menge }));
    const v = materialVorschlaege([ART], [], woche(mat), { now: new Date("2026-10-18") })
      .find((x) => x.typ === "ausgeben_geplant" && x.baustelle === "Frankfurt");
    expect(v.menge).toBe(18);
  });

  it("③ deux Kästen du même chantier le MÊME jour s'additionnent : deux équipes, deux lots", () => {
    const wk = [{ monday: "2026-10-19", tag: "19.10-25.10.26", blocks: [
      { titles: ["Frankfurt"], days: TAGE, mat: [{ tag: 0, artikelId: ART.id, name: ART.name, menge: 10 }] },
      { titles: ["Frankfurt"], days: TAGE, mat: [{ tag: 0, artikelId: ART.id, name: ART.name, menge: 10 }] },
    ] }];
    const v = materialVorschlaege([ART], [], wk, { now: new Date("2026-10-18") })
      .find((x) => x.typ === "ausgeben_geplant" && x.baustelle === "Frankfurt");
    expect(v.menge, "le même jour, deux Kästen = deux lots").toBe(20);
  });

  //  16.10.2026, 2e ordre du jour — « le einsatzleiter doit pouvoir dire que
  //  c'est le même matériel qui laufen sur le reste du chantier OU PAS » :
  //  la ligne du Kasten porte `regel`, et « taeglich » rend la somme.
  it("⑤ une ligne marquée « taeglich » fait compter la semaine par jour : 10 × 5 = 50", () => {
    const mat = [0, 1, 2, 3, 4].map((tag) => ({ tag, artikelId: ART.id, name: ART.name, menge: 10, regel: "taeglich" }));
    const v = materialVorschlaege([ART], [], woche(mat), { now: new Date("2026-10-18") })
      .find((x) => x.typ === "ausgeben_geplant" && x.baustelle === "Frankfurt");
    expect(v.menge, "jeden Tag neu : la semaine se compte par jour").toBe(50);
    expect((v.fakten || []).map(String)).toContain(String(["Regel", "Täglich — jeden Tag neu"]));
  });

  it("⑥ la main de l'Einsatzleiter survit au stockage : pack → unpack garde « taeglich », et l'absence reste l'absence", async () => {
    const { packWeek, unpackWeek } = await import("../../../lib/woche.js");
    const w = { tag: "19.10-25.10.26", monday: new Date("2026-10-19"), blocks: [{ titles: ["Frankfurt"], days: TAGE,
      pers: [], mat: [
        { tag: 0, artikelId: ART.id, name: ART.name, menge: 10, einheit: "Stück", status: "", standort: "", regel: "taeglich" },
        { tag: 1, artikelId: ART.id, name: ART.name, menge: 10, einheit: "Stück", status: "", standort: "" },
      ] }] };
    const zurueck = unpackWeek(JSON.parse(JSON.stringify(packWeek(w))));
    expect(zurueck.blocks[0].mat[0].regel, "« taeglich » enregistré se relit").toBe("taeglich");
    expect("regel" in zurueck.blocks[0].mat[1], "l'absence n'invente pas un champ — elle EST la Vorhaltung du concept").toBe(false);
  });

  it("④ ce qui est déjà dehors se déduit du plus gros jour, pas de la somme", () => {
    const mat = [0, 1, 2, 3, 4].map((tag) => ({ tag, artikelId: ART.id, name: ART.name, menge: 10 }));
    const bew = [{ id: "b1", artikelId: ART.id, typ: "ausgabe", baustelle: "Frankfurt", menge: 6, empfaenger: "Team", wer: "Lager", ts: "2026-10-19T06:00:00Z" }];
    const v = materialVorschlaege([ART], bew, woche(mat), { now: new Date("2026-10-18") })
      .find((x) => x.typ === "ausgeben_geplant" && x.baustelle === "Frankfurt");
    expect(v.menge, "10 au plus gros jour, 6 dehors : il manque 4").toBe(4);
  });
});
