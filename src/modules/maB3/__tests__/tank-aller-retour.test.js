// B3 · Tank (TK-01/02/04/05/06) — bancs ALLER-RETOUR au niveau des dépôts, mode démo/local, sans SQL :
// le MA écrit par kraftstoffRepository, la vue fuel (leitstand) relit le même magasin, et inversement.
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sSet } from "../../../lib/storage.js";
import { kraftstoffRepository, FUELREQ_KEY } from "../../kraftstoff/repository.js";
import { notificationsRepository } from "../../notifications/repository.js";
import { belegFehlt, belegFehltSeitTagen, statusInfo } from "../../kraftstoff/logic.js";
import { tankUebersicht, mahnStufeZu } from "../../kraftstoff/tankHeld.js";

beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); });

const MA = { maId: "m1", maName: "Dorian Hellmann", name: "Dorian Hellmann" };
const demande = (extra = {}) => ({ ...MA, besonderheit: true, besonderheitGrund: "Werkstatt", ...extra });
const leit = async (id) => (await kraftstoffRepository.leitstand()).anfragen.find((a) => a.id === id);
const mien = async (id) => (await kraftstoffRepository.uebersicht("m1")).anfragen.find((a) => a.id === id);
const einreichen = async () => { const r = await kraftstoffRepository.einreichen(demande()); return (r.anfrage || r).id; };
const freigeben = (anfrageId, betrag = 68.4) =>
  kraftstoffRepository.annehmen({ anfrageId, betragFreigegeben: betrag, notiz: "ok", bearbeiter: "Kraftstoff" });
const vorTagen = (n) => new Date(Date.now() - n * 864e5).toISOString();
const altmachen = async (tage) => {   // le versement date de `tage` jours (même magasin, pas de SQL)
  const S = MEM[FUELREQ_KEY] ? JSON.parse(JSON.stringify(MEM[FUELREQ_KEY])) : null;
  const V = S && (S.value || S);
  V.transaktionen.forEach((t) => { t.gesendetAm = vorTagen(tage); t.createdAt = vorTagen(tage); });
  V.belege.forEach((b) => { if (b.status === "fehlt") b.createdAt = vorTagen(tage); });
  await sSet(FUELREQ_KEY, V);
};

describe("TK-01 · le MA envoie, fuel voit « eingereicht », le MA voit « in Prüfung »", () => {
  it("einreichen → leitstand et uebersicht lisent la même demande", async () => {
    const id = await einreichen();
    expect(id).toBeTruthy();
    expect((await leit(id)).status).toBe("eingereicht");
    const u = await kraftstoffRepository.uebersicht("m1");
    expect(tankUebersicht({ anfragen: u.anfragen, saldo: u.saldo }).inPruefung).toBe(1);
  });
});

describe("TK-02 · Freigabe : le MA voit angenommen et 1 Beleg manquant", () => {
  it("annehmen 68,40 € → statut, montant, Beleg manquant côté MA", async () => {
    const id = await einreichen();
    await freigeben(id, 68.4);
    const a = await mien(id);
    expect(statusInfo(a.status).label).toBe("angenommen");
    expect(a.betragFreigegeben).toBe(68.4);
    expect(belegFehlt(a)).toBe(true);
    const u = await kraftstoffRepository.uebersicht("m1");
    expect(tankUebersicht({ anfragen: u.anfragen, saldo: u.saldo }).fehlt).toHaveLength(1);
  });
});

describe("TK-04 · Relances : Beleg absent 7 jours → « seit einer Woche offen »", () => {
  it("le versement a 8 jours : stufe 7 j, dringend, et la vue fuel le voit aussi", async () => {
    const id = await einreichen();
    await freigeben(id);
    await altmachen(8);
    const a = await mien(id);
    expect(belegFehltSeitTagen(a)).toBeGreaterThanOrEqual(8);
    const st = mahnStufeZu(belegFehltSeitTagen(a));
    expect(st.titel).toBe("Tankbeleg seit einer Woche offen");
    expect(st.dringend).toBe(true);
    expect(belegFehlt(await leit(id))).toBe(true);
  });
  it("la relance (erinnern) pose la cloche « beleg-fehlt » pour ce Beleg", async () => {
    const id = await einreichen();
    await freigeben(id);
    await altmachen(8);
    const belegId = (await leit(id)).beleg.id;
    expect(belegId).toBeTruthy();
    await kraftstoffRepository.erinnern({ belegId });
    const glocken = (await notificationsRepository.meldungenVomTyp()).filter((n) => n && n.id === "beleg-fehlt:" + belegId);
    expect(glocken).toHaveLength(1);
  });
});

describe("TK-05 / TK-03 · Beleg einreichen puis nachreichen : fuel voit deux pièces", () => {
  it("belegEinreichen (1 pièce) puis belegErgaenzen (2e) → dateien = 2 des deux côtés", async () => {
    const id = await einreichen();
    await freigeben(id);
    const tx = (await mien(id)).transaktion;
    await kraftstoffRepository.belegEinreichen({ maId: "m1", transaktionId: tx.id, dateiId: "d1", belegBetrag: 68.4 });
    const nach1 = await mien(id);
    expect(belegFehlt(nach1)).toBe(false);
    expect(nach1.beleg.dateien).toEqual(["d1"]);
    await kraftstoffRepository.belegErgaenzen({ transaktionId: tx.id, dateiId: "d2" }, "Dorian Hellmann");
    expect((await mien(id)).beleg.dateien).toEqual(["d1", "d2"]);
    expect((await leit(id)).beleg.dateien).toEqual(["d1", "d2"]);
  });
});

describe("TK-06 · Konto : Beleg sous le montant → différence négative au konto du MA", () => {
  it("68,40 € versés, Beleg 63,40 € → saldo −5 € côté MA", async () => {
    const id = await einreichen();
    await freigeben(id, 68.4);
    const tx = (await mien(id)).transaktion;
    await kraftstoffRepository.belegEinreichen({ maId: "m1", transaktionId: tx.id, dateiId: "d1", belegBetrag: 63.4 });
    const u = await kraftstoffRepository.uebersicht("m1");
    expect(u.saldo).toBeCloseTo(-5, 2);
    expect(tankUebersicht({ anfragen: u.anfragen, saldo: u.saldo }).saldo).toBeCloseTo(-5, 2);
  });
});

describe("TK-07 · message sur une KA : le MA écrit dans le fil de la transaction, fuel le relit", () => {
  it("chatSenden (TransaktionsChat) → le fil est dans uebersicht (MA) et dans leitstand (fuel)", async () => {
    const id = await einreichen();
    await freigeben(id);
    const tx = (await mien(id)).transaktion;
    await kraftstoffRepository.chatSenden({ transaktionId: tx.id, von: "ma", name: "Dorian Hellmann", text: "Beleg kommt heute Abend" });
    const u = await kraftstoffRepository.uebersicht("m1");
    expect(u.chats.map((c) => c.text)).toContain("Beleg kommt heute Abend");
    const l = await kraftstoffRepository.leitstand();
    expect((l.chats || []).map((c) => c.text)).toContain("Beleg kommt heute Abend");
  });
});
