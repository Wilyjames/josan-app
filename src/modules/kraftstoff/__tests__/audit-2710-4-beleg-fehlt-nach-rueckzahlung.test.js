// ============================================================
//  27.10.2026 · AUDIT KRAFTSTOFF, DÉFAUT 4 — LA CHASSE AU BELEG CONTINUAIT
//  APRÈS QUE L'ARGENT A ÉTÉ RÉCLAMÉ.
//
//  Le scénario : 50 € versés, pas de Beleg, la Schicht est stornée. Le
//  Leitstand réclame la Rückzahlung (puis la solde « zurückgezahlt »), ou
//  le Tank-Manager pose l'argent manquant. Le plein n'a plus à être
//  justifié — et pourtant `belegFehlt` restait vrai (seul le Belegverlust
//  l'éteignait) : le Mitarbeiter recevait encore « Tankbeleg seit zwei
//  Wochen offen », dispo:kraftstoff aussi, le badge le comptait, et la
//  cloche `beleg-fehlt:` posée par la relance restait debout.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sSet } from "../../../lib/storage.js";
import { kraftstoffRepository, FUELREQ_KEY } from "../repository.js";
import { notificationsRepository } from "../../notifications/repository.js";
import { belegFehlt, belegeFehlenZahl, tankbelegMahnungen } from "../logic.js";

beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); });

const VOR_20_TAGEN = new Date(Date.now() - 20 * 86400000).toISOString();
async function versandOhneBeleg() {
  await sSet(FUELREQ_KEY, {
    anfragen: [{ id: "a1", maId: "m1", name: "Lili", status: "angenommen", betragFreigegeben: 50,
      schichtInfo: { baustelle: "Speyer Bf" } }],
    transaktionen: [{ id: "t1", anfrageId: "a1", maId: "m1", betrag: 50, gesendetAm: VOR_20_TAGEN }],
    belege: [{ id: "b1", transaktionId: "t1", status: "fehlt", betragGesendet: 50, verbuchtDifferenz: 0, createdAt: VOR_20_TAGEN }],
    bewegungen: [], konten: {}, chats: [], rueckzahlungen: [], lohnabzuege: [],
  });
  await kraftstoffRepository.erinnern({ belegId: "b1" });
}
const glocke = async () => (await notificationsRepository.meldungenVomTyp()).filter((n) => n && n.id === "beleg-fehlt:b1");
const karte = async () => (await kraftstoffRepository.leitstand()).anfragen.find((a) => a.id === "a1");

describe("Défaut 4 · belegFehlt après Rückzahlung ou fehlendes Geld", () => {
  it("témoin : sans réclamation, le Beleg manque, la relance et la cloche existent", async () => {
    await versandOhneBeleg();
    const a = await karte();
    expect(belegFehlt(a)).toBe(true);
    expect(tankbelegMahnungen([a]).meldungen.length).toBeGreaterThan(0);
    expect(await glocke()).toHaveLength(1);
  });

  it("Rückzahlung angefordert : plus de badge, plus de relance, la cloche beleg-fehlt part", async () => {
    await versandOhneBeleg();
    await kraftstoffRepository.rueckzahlungAnfordern({ anfrageId: "a1", maId: "m1", maName: "Lili", betrag: 50, grund: "Schicht storniert" });
    const a = await karte();
    expect(belegFehlt(a)).toBe(false);
    expect(belegeFehlenZahl([a])).toBe(0);
    expect(tankbelegMahnungen([a]).meldungen).toEqual([]);
    expect(await glocke()).toHaveLength(0);
  });

  it("Rückzahlung soldée « zurückgezahlt » : toujours rien à justifier", async () => {
    await versandOhneBeleg();
    const r = await kraftstoffRepository.rueckzahlungAnfordern({ anfrageId: "a1", maId: "m1", maName: "Lili", betrag: 50, grund: "Schicht storniert" });
    await kraftstoffRepository.rueckzahlungErledigen({ id: r.id, art: "zurückgezahlt" });
    expect(belegFehlt(await karte())).toBe(false);
    const u = await kraftstoffRepository.uebersicht("m1");
    expect(belegFehlt(u.anfragen.find((x) => x.id === "a1")), "chez le Mitarbeiter aussi").toBe(false);
  });

  it("fehlendes Geld gebucht : la chasse s'arrête et la cloche part", async () => {
    await versandOhneBeleg();
    await kraftstoffRepository.vorschussFehlend({ transaktionId: "t1", grund: "nie zurückgezahlt" }, "KM", "kraftstoff");
    expect(belegFehlt(await karte())).toBe(false);
    expect(await glocke()).toHaveLength(0);
  });
});
