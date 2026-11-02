// ============================================================
//  27.10.2026 — ENTSCHEID DES INHABERS (3), Kraftstoff : `freigegebenFuer`
//  wird DURCHGESETZT. Ein für X freigegebener Beleg ist nur für X verwendbar
//  (Client + serverseitig, wo es einen Schreibpfad gibt).
//
//  Gemessen vorher : `annehmen` schrieb die Liste der angehakten Schichten,
//  und niemand las sie — der Tankbeleg ließ sich jeder Baustelle zuordnen,
//  und die Anfrage wog auf jedem Kasten, dessen Name passte.
//
//  Der einzige Schreibpfad der Zuordnung ist `state:tankbelegzuordnung`
//  (zwei Warteschlangen : Kraftstoff und LN-Management) ; serverseitig hält
//  der Auslöser der Migration 20261027100000 dieselbe Regel (PGlite-Bank
//  daneben).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { kraftstoffRepository, FUELREQ_KEY } from "../repository.js";
import { freigabeZieleAusserhalb, freigabeZielFehler, kraftstoffProBaustelle } from "../logic.js";
import { _resetDemo } from "../../notifications/repository.js";
import { lnManagementRepository } from "../../ln/managementRepository.js";

const W = "26.10-01.11.26";
const ANNA = { id: "ma-anna", name: "Anna Muster" };
const ZUORDNUNG = "state:tankbelegzuordnung";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
});

/** Une demande servant deux chantiers (Kasten 0 et 1), libérée pour le seul Kasten 0. */
async function zweiBaustellenNurEine() {
  const a = await kraftstoffRepository.einreichen({ maId: ANNA.id, name: ANNA.name,
    zielAdresse: "Speyer", betragVorschlag: 50, schichtId: `${W}_0_1`,
    baustellen: [{ schichtId: `${W}_0_1`, baustelle: "Dom" }, { schichtId: `${W}_1_1`, baustelle: "Bahnhof" }] });
  await kraftstoffRepository.annehmen({ anfrageId: a.id, betragFreigegeben: 50, notiz: "ok",
    bearbeiter: "Kraftstoff", freigegebenFuer: [`${W}_0_1`] });
  const u = await kraftstoffRepository.uebersicht(ANNA.id);
  const tx = u.anfragen.find((x) => x.id === a.id).transaktion;
  return { anfrageId: a.id, tx };
}

describe("Inhaber 27.10 (3) — der Beleg ist nur für die freigegebenen Baustellen verwendbar", () => {
  it("die Regel : ohne Liste nichts eingeschränkt, mit Liste nur deren Kästen", () => {
    expect(freigabeZieleAusserhalb({}, [{ baustelleKey: `${W}|1` }])).toEqual([]);
    const a = { freigegebenFuer: [`${W}_0_1`] };
    expect(freigabeZieleAusserhalb(a, [{ baustelleKey: `${W}|0` }])).toEqual([]);
    expect(freigabeZieleAusserhalb(a, [{ baustelleKey: `${W}|1` }])).toHaveLength(1);
    expect(freigabeZieleAusserhalb(a, [{ baustelleKey: `${W}|10` }]), "Kasten 10 ist nicht Kasten 1").toHaveLength(1);
  });

  it("beim Einreichen landet der Beleg nur auf der freigegebenen Baustelle", async () => {
    const { tx } = await zweiBaustellenNurEine();
    const r = await kraftstoffRepository.belegEinreichen({ maId: ANNA.id, transaktionId: tx.id,
      dateiId: "f-1", belegBetrag: 50,
      baustellen: [{ schichtId: `${W}_0_1`, baustelle: "Dom" }, { schichtId: `${W}_1_1`, baustelle: "Bahnhof" }] });
    const z = (await sGet(ZUORDNUNG, {}))[r.beleg.id];
    expect(z.ziele.map((x) => x.baustelleKey)).toEqual([`${W}|0`]);
  });

  it("die Zuordnung zu einer anderen Baustelle wird abgelehnt, die Karte bleibt", async () => {
    const { tx } = await zweiBaustellenNurEine();
    const r = await kraftstoffRepository.belegEinreichen({ maId: ANNA.id, transaktionId: tx.id,
      dateiId: "f-1", belegBetrag: 50, baustellen: [{ schichtId: `${W}_0_1`, baustelle: "Dom" }] });
    const fuelreq = await sGet(FUELREQ_KEY, null);
    expect(freigabeZielFehler(fuelreq, r.beleg.id, { baustelleKey: `${W}|1`, baustelle: "Bahnhof" }))
      .toMatch(/nur für die freigegebenen Baustellen.*Bahnhof/);
    expect(freigabeZielFehler(fuelreq, r.beleg.id, { baustelleKey: `${W}|0`, baustelle: "Dom" })).toBeNull();
    const vorher = await sGet(ZUORDNUNG, {});
    await expect(lnManagementRepository.tankbelegZuordnen({ belegId: r.beleg.id,
      baustelleKey: `${W}|1`, baustelle: "Bahnhof", note: "", akteur: "Kraftstoff" }))
      .rejects.toThrow(/nur für die freigegebenen Baustellen/);
    expect(await sGet(ZUORDNUNG, {})).toEqual(vorher);
  });

  it("die Anfrage wiegt nicht auf dem Kasten, für den sie nicht freigegeben ist", async () => {
    await zweiBaustellenNurEine();
    const fuelreq = await sGet(FUELREQ_KEY, null);
    await sSet(ZUORDNUNG, {});
    const dom = kraftstoffProBaustelle(fuelreq, { namen: ["Speyer"], weekTag: W, bi: 0 });
    const bahnhof = kraftstoffProBaustelle(fuelreq, { namen: ["Speyer"], weekTag: W, bi: 1 });
    expect(dom.betrag).toBe(50);
    expect(bahnhof.betrag, "der Name passt, die Freigabe nicht").toBe(0);
  });
});
