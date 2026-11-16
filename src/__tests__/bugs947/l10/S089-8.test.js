// ============================================================
//  BUGS-947 / L10 · S089-8 — UNE ABSENCE A L'ENVERS PASSAIT LA PORTE, ET
//  PLUS RIEN NE LA VOYAIT.
//
//  Le fait : `abwesenheitDatumFehler` ne jugeait que la FORME des deux jours.
//  « von le 20, bis le 10 » est fait de deux vrais jours : la garde le
//  laissait passer. Et le test de chevauchement (`bis < aVon || von > aBis`)
//  tient alors une periode qui ne touche RIEN — un conge ecrit, que rien ne
//  decompte et qu'aucun conflit ne signale. Les autres modules (ln,
//  unterkunft) refusaient deja `bis < von` ; les chemins des absences
//  etaient les seuls sans ce verrou.
//
//  Fixtures inventees, aucune donnee personnelle.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  abwesenheitDatumFehler, abwesenheitUeberschneidung,
} from "../../../modules/abwesenheit/logic.js";

describe("S089-8 · bis avant von est un refus", () => {
  it("la periode inversee est refusee, et le champ nomme est `bis`", () => {
    const f = abwesenheitDatumFehler({ typ: "urlaub", von: "2026-03-20", bis: "2026-03-10" });
    // audit 10.11 Urlaub m1 — verrou réécrit, aussi strict : le refus porte aussi son MOTIF (BIS_VOR_VON), que l'écran traduit.
    expect(f).toEqual({ feld: "bis", wert: "2026-03-10", grund: "bis_vor_von" });
  });

  it("un seul jour a l'envers suffit, et la veille aussi", () => {
    expect(abwesenheitDatumFehler({ typ: "krank", von: "2026-03-20", bis: "2026-03-19" }))
      .toEqual({ feld: "bis", wert: "2026-03-19", grund: "bis_vor_von" });
  });

  it("le meme jour des deux cotes reste permis", () => {
    expect(abwesenheitDatumFehler({ typ: "urlaub", von: "2026-03-20", bis: "2026-03-20" })).toBeNull();
    expect(abwesenheitDatumFehler({ typ: "urlaub", von: "2026-03-20", bis: "2026-03-21" })).toBeNull();
  });

  it("un `bis` absent ne declenche rien — c'est un jour seul", () => {
    expect(abwesenheitDatumFehler({ typ: "urlaub", von: "2026-03-20" })).toBeNull();
    expect(abwesenheitDatumFehler({ typ: "urlaub", von: "2026-03-20", bis: "" })).toBeNull();
    expect(abwesenheitDatumFehler({ typ: "urlaub", von: "2026-03-20", bis: null })).toBeNull();
  });

  it("la forme passe toujours avant : un jour illisible garde son motif", () => {
    expect(abwesenheitDatumFehler({ typ: "urlaub", von: "61005-02-", bis: "2026-03-10" }))
      .toEqual({ feld: "von", wert: "61005-02-" });
  });

  it("POURQUOI : une periode inversee ne touche aucun conflit", () => {
    const bestehend = [{ id: "A-1", name: "Anna Beispiel", typ: "urlaub", status: "genehmigt",
      von: "2026-03-10", bis: "2026-03-20" }];
    const umgekehrt = { id: "A-2", name: "Anna Beispiel", typ: "krank",
      von: "2026-03-20", bis: "2026-03-10" };
    // Elle recouvre pourtant les onze jours de l'autre, et le garde ne voit rien.
    expect(abwesenheitUeberschneidung(bestehend, umgekehrt)).toBeFalsy();
    // D'ou le refus, en amont, sur la forme meme de la periode.
    expect(abwesenheitDatumFehler(umgekehrt)).toBeTruthy();
  });
});
