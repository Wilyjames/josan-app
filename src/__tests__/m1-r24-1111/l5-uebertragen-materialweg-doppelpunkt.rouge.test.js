// ============================================================
//  M1.r24 · lot 5 — ÜBERTRAGEN : UN MATÉRIEL SUPPRIMÉ DONT LE NOM PORTE UN
//  DEUX-POINTS (« Schild: Halt ») NE SE REPORTE PAS — ET C'EST UN AUTRE
//  MATÉRIEL QUI PART.
//
//  `uebertragbares` rend le poste « materialweg:<nom en minuscules> » ;
//  `aenderungUebertragen` et `postenWert` le redécoupent par
//  `String(p).split(":")` et ne gardent que le DEUXIÈME morceau : pour
//  « materialweg:schild: halt », la clef devient « schild ».
//  Wortlaut 549 / 15.10.2026 : « même une Löschung doit être übertragbar ».
// ============================================================
import { describe, it, expect } from "vitest";
import { aenderungUebertragen, uebertragbares, zielStand } from "../../lib/aenderungUebertragen.js";

const kasten = () => ({
  titles: ["BU Teststadt", "BU Teststadt", "", "", "", "", ""],
  days: [{ uhrzeit: "07:00-15:00" }, { uhrzeit: "07:00-15:00" }, {}, {}, {}, {}, {}],
  pers: [],
  // Jour 0 (source) : « Schild » reste, « Schild: Halt » a été supprimé.
  // Jour 1 (cible) : porte encore les deux.
  mat: [
    { tag: 0, artikelId: "", name: "Schild", menge: "4", status: "", standort: "" },
    { tag: 1, artikelId: "", name: "Schild", menge: "4", status: "", standort: "" },
    { tag: 1, artikelId: "", name: "Schild: Halt", menge: "2", status: "", standort: "" },
  ],
});

describe("lot 5 · Übertragen d'une suppression de matériel dont le nom porte « : »", () => {
  it("la feuille propose la suppression, la cible la reçoit, et le voisin « Schild » reste", () => {
    const b = kasten();
    const weg = uebertragbares(b, 0).material.filter((m) => m.geloescht);
    expect(weg.map((m) => m.label)).toEqual(["Schild: Halt"]);
    const posten = weg[0].posten;
    const r = aenderungUebertragen(b, 0, 1, { posten: [posten] });
    const namenTag1 = r.block.mat.filter((m) => m.tag === 1).map((m) => m.name);
    expect(namenTag1, "la ligne supprimée à la source part de la cible, « Schild » reste").toEqual(["Schild"]);
    expect(r.bericht.geloescht).toBe(1);
    expect(zielStand(kasten(), 0, 1, posten), "avant le report, le jour cible porte encore la ligne : il diffère").toBe("abweichend");
  });
});
