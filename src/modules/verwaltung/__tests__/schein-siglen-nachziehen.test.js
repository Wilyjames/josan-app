// ============================================================
//  07.10.2026 — LE NOM DU PRÜFUNGSSCHEIN SUIT LE SIGLE DE SA FONCTION.
//  le propriétaire : « BE ( Bahnerder ) doit etre BAE et ATWS -B doit etre ATWS -BED ».
//
//  UNIT (`scheinSiglenNachziehen`, pur) :
//   ① le type intact à l'ancien nom standard prend le nouveau ; son id, ses
//     fonctions et son Pflicht ne bougent pas ;
//   ② un type renommé par la Verwaltung, supprimé, ou d'une autre catégorie
//     ne se touche pas ; TÉMOIN : un type au nouveau nom déjà vivant empêche
//     le renommage (jamais deux types du même nom) ;
//   ③ idempotent.
//  KETTE (`standardTypenSicherstellen`, MEM) : un registre déjà semé en v4 —
//  donc que le semis ne rejoue pas — reçoit les nouveaux noms, garde ses
//  pièces rattachées, laisse une ligne au Verlauf, et ne sème AUCUN doublon.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { verwaltungRepository, VERWALTUNG_KEY, scheinSiglenNachziehen, pruefungsscheinNameVon }
  from "../repository.js";
import { AKTION_LABEL } from "../../verlauf/aktionen.js";

const ALT_250 = "Prüfungsschein 250 BE Bahnerder";
const ALT_400 = "Prüfungsschein 400 ATWS B ATWS-Bediener";
const typ = (id, name, extra = {}) => ({ id, name, kategorie: "pruefung", pflicht: true,
  voraussetzungFuerFunktionen: [id === "t250" ? "250" : "400"], warnungTage: [30, 7], ...extra });

describe("UNIT · scheinSiglenNachziehen", () => {
  it("① le type intact prend le nouveau nom, et rien d'autre ne bouge", () => {
    const { dokumentTypen, umbenannt } = scheinSiglenNachziehen([typ("t250", ALT_250), typ("t400", ALT_400)]);
    expect(pruefungsscheinNameVon("250")).toBe("Prüfungsschein 250 BAE Bahnerder");
    expect(dokumentTypen.map((t) => t.name)).toEqual([pruefungsscheinNameVon("250"), pruefungsscheinNameVon("400")]);
    expect(dokumentTypen[0]).toMatchObject({ id: "t250", pflicht: true, voraussetzungFuerFunktionen: ["250"] });
    expect(umbenannt.map((u) => u.vorher)).toEqual([ALT_250, ALT_400]);
  });
  it("② renommé, supprimé ou d'une autre catégorie : intouché ; TÉMOIN : le nouveau nom déjà vivant bloque", () => {
    const liste = [
      typ("t250", "Bahnerder-Schein (eigener Name)"),
      typ("t400", ALT_400, { deletedAt: "2026-10-01T00:00:00Z" }),
      { id: "x", name: ALT_250, kategorie: "schein" },
    ];
    expect(scheinSiglenNachziehen(liste).umbenannt).toEqual([]);
    const zwilling = [typ("t250", ALT_250), { ...typ("t250b", pruefungsscheinNameVon("250")) }];
    const r = scheinSiglenNachziehen(zwilling);
    expect(r.umbenannt).toEqual([]);
    expect(r.dokumentTypen.map((t) => t.name)).toEqual([ALT_250, pruefungsscheinNameVon("250")]);
  });
  it("③ idempotent", () => {
    const eins = scheinSiglenNachziehen([typ("t250", ALT_250)]).dokumentTypen;
    expect(scheinSiglenNachziehen(eins).umbenannt).toEqual([]);
  });
});

describe("KETTE · standardTypenSicherstellen sur un registre déjà semé", () => {
  beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); });
  it("les noms suivent, les pièces restent rattachées, le Verlauf le dit, aucun doublon", async () => {
    await sSet(VERWALTUNG_KEY, {
      dokumentTypen: [typ("t250", ALT_250), typ("t400", ALT_400)],
      maDokumente: [{ id: "d1", typId: "t250", mitarbeiterId: "m1", ablaufAm: "2027-01-01" }],
      dokumentTypenStandardVersion: 4,
    });
    const r = await verwaltungRepository.standardTypenSicherstellen();
    expect(r.umbenannt).toBe(2);
    const S = await sGet(VERWALTUNG_KEY, null);
    expect(S.dokumentTypen.map((t) => t.name)).toEqual([pruefungsscheinNameVon("250"), pruefungsscheinNameVon("400")]);
    expect(S.maDokumente[0].typId, "la pièce suit son type par l'id").toBe("t250");
    expect(S.dokumentTypen.filter((t) => t.name === pruefungsscheinNameVon("250"))).toHaveLength(1);
    const zweiter = await verwaltungRepository.standardTypenSicherstellen();
    expect(zweiter, "rejoué : rien, et la forme d'avant").toEqual({ angelegt: 0 });
    expect(AKTION_LABEL.dokumenttypen_sigle_nachgezogen).toBe("Prüfungsscheine an neue Funktionskürzel angepasst");
  });
});
