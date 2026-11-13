// ============================================================
//  FAUTE-KRAFTSTOFF-02 · l'interrupteur read_from["kraftstoff:beleg_nur_eigene"] (M1.ba-01, 12.11.2026).
//  AUS (défaut) : belegEinreichen fait EXACTEMENT ce qu'il faisait sur a/train35-1112 @3980e182c8.
//  AN : la transaction d'un autre Mitarbeiter est refusée, et rien n'est écrit.
//  Sur SA transaction, le Mitarbeiter obtient le même résultat sous AUS et sous AN.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { kraftstoffRepository, FUELREQ_KEY, belegNurEigeneAn, BELEG_NUR_EIGENE_SCHALTER, BELEG_NUR_EIGENE_TEXT } from "../repository.js";

beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); });

const TAG = "05.10-11.10";
async function versandAnM1() {
  await sSet(FUELREQ_KEY, {
    anfragen: [{ id: "a1", maId: "m1", name: "Probe Eins", status: "eingereicht", betragVorschlag: 50,
      schichtId: `${TAG}_0_2_0`, schichtInfo: { baustelle: "Probe Bf", datum: "07.10.26" } }],
    transaktionen: [], belege: [], bewegungen: [], konten: {}, chats: [], rueckzahlungen: [], lohnabzuege: [],
  });
  return (await kraftstoffRepository.annehmen({ anfrageId: "a1", betragFreigegeben: 50, notiz: "ok", bearbeiter: "KM" })).transaktionId;
}
// ce qui compte, sans les ids ni les heures
const bild = (S) => ({
  bew: (S.bewegungen || []).map((b) => [b.maId, b.betrag, b.grund]),
  belege: (S.belege || []).map((b) => [b.status, b.belegBetrag, b.dateiId]),
  anfragen: (S.anfragen || []).map((a) => [a.id, a.status]),
});
async function lauf(maId, nurEigene) {
  const txId = await versandAnM1();
  const args = { maId, transaktionId: txId, dateiId: "d-1", belegBetrag: 30 };
  if (nurEigene !== undefined) args.nurEigene = nurEigene;
  let fehler = null; try { await kraftstoffRepository.belegEinreichen(args); } catch (e) { fehler = e.message; }
  return { fehler, ...bild(await sGet(FUELREQ_KEY, {})) };
}

describe("FAUTE-KRAFTSTOFF-02 · interrupteur kraftstoff:beleg_nur_eigene", () => {
  it("① le nom, et AUS par défaut (seul « an » allume)", () => {
    expect(BELEG_NUR_EIGENE_SCHALTER).toBe("kraftstoff:beleg_nur_eigene");
    expect(belegNurEigeneAn(undefined)).toBe(false);
    expect(belegNurEigeneAn({})).toBe(false);
    expect(belegNurEigeneAn({ "kraftstoff:beleg_nur_eigene": "ein" })).toBe(false);
    expect(belegNurEigeneAn({ "kraftstoff:beleg_nur_eigene": "an" })).toBe(true);
  });
  it("② AUS (carte read_from vide, aucun argument) : comportement d'avant, à l'identique — le dépôt sur la tx d'un autre passe, écart au maId de l'appelant", async () => {
    const r = await lauf("m2");
    expect(r.fehler).toBe(null);
    expect(r.bew).toEqual([["m2", -20, "tankbeleg_differenz"]]);
    expect(r.belege.filter((b) => b[0] === "eingereicht")).toHaveLength(1);
    expect(r.anfragen).toEqual([["a1", "beleg_erhalten"]]);
  });
  it("③ AUS explicite (nurEigene: false) = AUS par défaut", async () => {
    const a = await lauf("m2");
    Object.keys(MEM).forEach((k) => delete MEM[k]);
    const b = await lauf("m2", false);
    expect(b).toEqual(a);
  });
  it("④ AN : la tx d'un autre est refusée avec un message clair, et RIEN n'est écrit", async () => {
    const r = await lauf("m2", true);
    expect(r.fehler).toBe(BELEG_NUR_EIGENE_TEXT);
    expect(r.bew).toEqual([]);
    expect(r.belege.filter((b) => b[0] === "eingereicht")).toEqual([]);
    expect(r.anfragen[0][1]).not.toBe("beleg_erhalten");
  });
  it("⑤ SA transaction : AUS et AN donnent le même résultat", async () => {
    const aus = await lauf("m1");
    Object.keys(MEM).forEach((k) => delete MEM[k]);
    const an = await lauf("m1", true);
    expect(aus.fehler).toBe(null);
    expect(an).toEqual(aus);
    expect(aus.bew).toEqual([["m1", -20, "tankbeleg_differenz"]]);
  });
});
