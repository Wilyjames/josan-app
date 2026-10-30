// ============================================================
//  30.10.2026 · K4-QCM-LUECKEN, Lücke 4 — ENTSCHEIDUNGSBANK n°8 auf dem
//  Weg DB-2 « Dokumente & Befähigungen ».
//
//  Liste der Module des Inhabers, n°8 (27.10.2026) : « ein Führerschein, ein
//  Magazin ». Die eigene Bank (`modul-liste-8-fuehrerschein-ein-magazin`)
//  entfiel im Merge f7aff6eaa : DB-2 gewann — der Fuhrpark pflegt den Schein
//  weiter, aber der ORT ist der typisierte Dokumentenspeicher
//  (`state:verwaltung`, Typ `typ-fuehrerschein`). Diese Bank hält die
//  Entscheidung auf diesem Weg fest :
//   ① ein Schein je Person : die Fuhrpark-Pflege setzt den Schein, den die
//     Verwaltung schon angelegt hat, statt einen zweiten zu bauen ;
//   ② eine Gültigkeit : die Fuhrpark-Karte liest das Datum des Dokuments,
//     die alte Fiche ist nur der Rückfall und wird nicht verändert ;
//   ③ ein gelöschtes Dokument zählt nicht.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sSet, sGet } from "../../../lib/storage.js";
import { fuhrparkRepository } from "../repository.js";
import { fuehrerscheinStatus } from "../logic.js";
import { FS_TYP, FS_TYP_ID, fuehrerscheineSicht, fuehrerscheinEinsetzen } from "../../../lib/befaehigungen.js";

const V = (doks) => ({ dokumentTypen: [{ ...FS_TYP }], maDokumente: doks });
const dok = (id, ma, ablaufAm, extra = {}) => ({ id, mitarbeiterId: ma, typId: FS_TYP_ID, ablaufAm,
  fuehrerschein: { nummer: "F-" + ma, klasse: "B", privatAuto: false }, pruefung: { status: "geprueft", wer: "V", am: "2026-10-01" }, ...extra });
const scheine = (W, ma) => W.maDokumente.filter((d) => d.typId === FS_TYP_ID && d.mitarbeiterId === ma && !d.deletedAt);

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

describe("n°8 (DB-2) — ein Führerschein, ein Magazin", () => {
  it("① die Fuhrpark-Pflege setzt den Schein der Verwaltung, kein zweiter entsteht", () => {
    const W = fuehrerscheinEinsetzen(V([dok("dok-verw-1", "anna", "2027-01-01")]), "anna",
      { nummer: "F-anna", klasse: "BE", gueltigBis: "2032-05-01" }, { heute: "2026-10-30", jetzt: "t", wer: "FP" });
    expect(scheine(W, "anna")).toEqual([expect.objectContaining({ id: "dok-verw-1", ablaufAm: "2032-05-01",
      fuehrerschein: { nummer: "F-anna", klasse: "BE", privatAuto: false } })]);
    expect(W.dokumentTypen.filter((t) => t.id === FS_TYP_ID)).toHaveLength(1);
  });

  it("① über die Tür : zweimal gepflegt, ein Schein im Ort ; die Fiche folgt", async () => {
    await sSet("state:verwaltung", V([dok("dok-verw-2", "bo", "2026-01-01")]));
    await fuhrparkRepository.fuehrerscheinSetzen("bo", { rolle: "fuhrpark", nummer: "F-bo", klasse: "B", gueltigBis: "2030-01-01", geprueftVon: "FP" });
    await fuhrparkRepository.fuehrerscheinSetzen("bo", { rolle: "fuhrpark", nummer: "F-bo2", klasse: "B", gueltigBis: "2031-01-01", geprueftVon: "FP" });
    const S = scheine(await sGet("state:verwaltung", null), "bo");
    expect(S).toHaveLength(1);
    expect(S[0]).toMatchObject({ id: "dok-verw-2", ablaufAm: "2031-01-01" });
    expect((await fuhrparkRepository.uebersicht()).fuehrerscheine.bo).toMatchObject({ nummer: "F-bo2", gueltigBis: "2031-01-01" });
  });

  it("② eine Gültigkeit : das Dokument entscheidet, die alte Fiche bleibt unverändert Rückfall", () => {
    const fp = { cem: { nummer: "F-alt", klasse: "B", gueltigBis: "2019-01-01" }, dan: { nummer: "F-dan", gueltigBis: "2030-01-01" } };
    const r = fuehrerscheineSicht(fp, V([dok("d-cem", "cem", "2033-03-03")]));
    expect(r.cem).toMatchObject({ gueltigBis: "2033-03-03", dokId: "d-cem" });
    expect(fuehrerscheinStatus(r.cem, new Date("2026-10-30T10:00:00Z")).fahrbereit).toBe(true);
    expect(r.dan, "ohne Dokument : die alte Fiche, wie gestern").toEqual(fp.dan);
    expect(fp.cem.gueltigBis, "die Fiche selbst wird nicht verändert").toBe("2019-01-01");
  });

  it("③ ein gelöschtes Dokument zählt nicht", () => {
    const r = fuehrerscheineSicht({}, V([dok("d-weg", "eda", "2099-01-01", { deletedAt: "2026-10-01" })]));
    expect(r.eda).toBeUndefined();
  });
});
