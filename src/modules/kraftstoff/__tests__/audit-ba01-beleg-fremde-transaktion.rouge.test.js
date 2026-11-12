// ============================================================
//  AUDIT MÉTIER ba-01 (12.11.2026, ordre M1 20:40Z) — FAUTE-KRAFTSTOFF-02, banc ROUGE (constat, rien n'est corrigé).
//  Question : « un profil écrit-il le carburant d'un autre sans droit ? »
//  Geste : un Mitarbeiter (m2) dépose un Tankbeleg sur la transaction d'un AUTRE Mitarbeiter (m1).
//  belegEinreichen prend le maId de l'APPELANT ; il ne compare pas tx.maId (les portes voisines,
//  kraftstoff/repository.js:1425, 1517, 1564, prennent tx.maId).
//  Attendu : refus (« pas ta transaction »), OU l'écart porté au compte de m1, propriétaire de l'argent.
//  Base a/train35-1112 @f02fa3e128. DONNÉES INVENTÉES.
//  12.11.2026 21:10Z, déclaré (ordre M1) : le correctif vit sous read_from["kraftstoff:beleg_nur_eigene"] = "an" ;
//  le geste porte donc l'interrupteur ALLUMÉ (nurEigene: true). Les attentes sont inchangées. AUS : audit-ba01-beleg-nur-eigene-aus.test.js.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { kraftstoffRepository, FUELREQ_KEY } from "../repository.js";

beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); });

const TAG = "05.10-11.10";
async function versandAnM1() {
  await sSet(FUELREQ_KEY, {
    anfragen: [{ id: "a1", maId: "m1", name: "Probe Eins", status: "eingereicht", betragVorschlag: 50,
      schichtId: `${TAG}_0_2_0`, schichtInfo: { baustelle: "Probe Bf", datum: "07.10.26" } }],
    transaktionen: [], belege: [], bewegungen: [], konten: {}, chats: [], rueckzahlungen: [], lohnabzuege: [],
  });
  const r = await kraftstoffRepository.annehmen({ anfrageId: "a1", betragFreigegeben: 50, notiz: "ok", bearbeiter: "KM" });
  return r.transaktionId;
}

describe("FAUTE-KRAFTSTOFF-02 · le Beleg déposé sur la transaction d'un autre", () => {
  it("m2 dépose sur la transaction de m1 : refusé, ou l'écart va au compte de m1 — jamais à m2", async () => {
    const txId = await versandAnM1();
    let refus = null;
    try { await kraftstoffRepository.belegEinreichen({ maId: "m2", transaktionId: txId, dateiId: "d-fremd", belegBetrag: 30, nurEigene: true }); }
    catch (e) { refus = e; }
    const bew = ((await sGet(FUELREQ_KEY, {})).bewegungen || []).filter((b) => b.grund === "tankbeleg_differenz");
    if (refus) { expect(bew).toEqual([]); return; }          // refus = comportement attendu
    expect(bew.map((b) => b.maId), "l'écart de l'argent de m1 se porte au compte de m1").toEqual(["m1"]);
  });
});
