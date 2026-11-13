// ============================================================
//  AUDIT 3e tour (M1.a3-lib, groupe g1) — LE PERMIS AU LIEU (Fuhrpark).
//
//  FAUTE : deux lectures, deux règles. L'ÉCRIVAIN du Fuhrpark
//  (fuehrerscheinEinsetzen, befaehigungen.js:260, et la fonction serveur
//  befaehigung_fuehrerschein_setzen) écrit la pièce `dok-fs-<maId>` d'abord.
//  Le LECTEUR (fuehrerscheineSicht, befaehigungen.js:176) prend la DERNIÈRE
//  pièce Führerschein du tableau. Dès qu'un homme a une seconde pièce de ce
//  type (saisie sous Personal → Dokumente & Befähigungen, VerwaltungBereich
//  l.1333, autre id), ce que le Fuhrpark enregistre n'est plus ce qu'il relit :
//  la date, la classe, le contrôle saisis sont écrits et restent invisibles,
//  et la sperre de remise juge sur l'autre pièce.
//
//  Monde inventé. ATTENDU : après l'enregistrement, la fiche lue porte la date
//  enregistrée. ROUGE aujourd'hui.
// ============================================================
import { describe, it, expect } from "vitest";
import { fuehrerscheinEinsetzen, fuehrerscheineSicht, FS_TYP_ID, FS_TYP } from "../../../lib/befaehigungen.js";

const V = {
  dokumentTypen: [{ ...FS_TYP }],
  maDokumente: [
    { id: "dok-fs-m1", mitarbeiterId: "m1", typId: FS_TYP_ID, ablaufAm: "2025-03-01",
      fuehrerschein: { nummer: "MUSTER-1", klasse: "B", privatAuto: false }, quelle: { art: "fuhrpark", id: "m1" } },
    { id: "dok-verw-7", mitarbeiterId: "m1", typId: FS_TYP_ID, ablaufAm: "2026-12-01",
      fuehrerschein: { nummer: "MUSTER-1", klasse: "B", privatAuto: false } },
  ],
};

describe("g1 · Führerschein — le Fuhrpark relit ce qu'il vient d'écrire", () => {
  it("la nouvelle date saisie au Fuhrpark est celle que lit la sperre", () => {
    const W = fuehrerscheinEinsetzen(V, "m1", { nummer: "MUSTER-1", klasse: "CE", gueltigBis: "2031-01-01" },
      { heute: "2026-11-13", wer: "Fuhrpark (Muster)" });
    expect(W).toBeTruthy();
    const sicht = fuehrerscheineSicht({}, W);
    expect(sicht.m1.gueltigBis).toBe("2031-01-01");
    expect(sicht.m1.klasse).toBe("CE");
  });
});
