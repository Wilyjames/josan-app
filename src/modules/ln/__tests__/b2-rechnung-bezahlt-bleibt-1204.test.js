// ============================================================
//  M10-B2 (04.12) · CIRCUIT RECHNUNGEN — LE ZAHLUNGSEINGANG SURVIT À UNE
//  ZUORDNUNG RÉÉCRITE DE LA MÊME FACTURE.
//
//  `zeitraumZuordnen` et `bestaetigen` (rechnungRepository.js) remplaçaient
//  l'enregistrement du Kasten EN ENTIER : un lot étendu à un Kasten de plus, ou
//  un Betrag corrigé, effaçait `bezahltAm` posé par « Zahlungseingang »
//  (rechnungBezahlt.js) — la facture se relisait « non payée » (LV-Tracker).
//  Même facture (même Nr.) : la date de paiement reste ; autre facture : elle
//  part avec l'ancienne. Sous rechnung:bezahlt_1130 (AUS en prod) le défaut
//  dort ; il se réveille à l'allumage. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { rechnungRepository, RECHNUNG_ZUORDNUNG_KEY } from "../rechnungRepository.js";
import { bezahltAnwenden, bezahltNachNr } from "../rechnungBezahlt.js";

const K1 = "23.11-29.11.26|0", K2 = "23.11-29.11.26|1";
const bezahlen = async (nr, datum) => sSet(RECHNUNG_ZUORDNUNG_KEY, bezahltAnwenden(await sGet(RECHNUNG_ZUORDNUNG_KEY, {}), { nr, datum, akteur: "LNB Test" }).zuordnung);
const bezahlt = async () => [...bezahltNachNr(await sGet(RECHNUNG_ZUORDNUNG_KEY, {}))];

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); setVerlaufAkteur({ name: "LNB Test", drole: "lnb" }); });
afterEach(() => setVerlaufAkteur(null));

describe("B2 · Rechnung · le Zahlungseingang reste", () => {
  it("lot étendu à un second Kasten (zeitraumZuordnen) : 26001 reste payée le 01.12", async () => {
    await rechnungRepository.zeitraumZuordnen({ keys: [K1], nr: "26001", betrag: 500, von: "2026-11-23", bis: "2026-11-25", akteur: "LNB Test", baustellen: ["B"] });
    await bezahlen("26001", "2026-12-01");
    await rechnungRepository.zeitraumZuordnen({ keys: [K1, K2], nr: "26001", betrag: 500, von: "2026-11-23", bis: "2026-11-25", akteur: "LNB Test", baustellen: ["B", "C"] });
    expect(await bezahlt()).toEqual([["26001", "2026-12-01"]]);
  });

  it("Betrag corrigé (bestaetigen 500 → 480) : 26001 reste payée", async () => {
    await rechnungRepository.bestaetigen({ key: K1, nr: "26001", betrag: 500, akteur: "LNB Test", baustelle: "B" });
    await bezahlen("26001", "2026-12-01");
    await rechnungRepository.bestaetigen({ key: K1, nr: "26001", betrag: 480, akteur: "LNB Test", baustelle: "B" });
    expect(await bezahlt()).toEqual([["26001", "2026-12-01"]]);
  });

  it("témoin · une AUTRE facture sur le Kasten ne reprend pas le paiement de l'ancienne", async () => {
    await rechnungRepository.bestaetigen({ key: K1, nr: "26001", betrag: 500, akteur: "LNB Test", baustelle: "B" });
    await bezahlen("26001", "2026-12-01");
    await rechnungRepository.bestaetigen({ key: K1, nr: "26002", betrag: 500, akteur: "LNB Test", baustelle: "B" });
    expect(await bezahlt()).toEqual([]);
  });
});
