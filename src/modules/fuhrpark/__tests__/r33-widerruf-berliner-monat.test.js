// ============================================================
//  R33 · FUHRPARK — DER WIDERRUF PRÜFTE DEN UTC-MONAT.
//
//  `protokollWiderrufen` las den Monat aus `p.ts.slice(0, 7)` — einem
//  UTC-Zeitstempel. Ein PV, unterschrieben am 01.12. um 00:30 (Berlin), ist
//  « 2026-11-30T23:30Z » : geprüft wurde der November. War der November
//  geschlossen, verweigerte der Widerruf eines Dezember-PV.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo, sSet } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { fuhrparkRepository, FUHRPARK_KEY } from "../repository.js";
import { abschlussRepository } from "../../abschluss/repository.js";

const welt = () => ({
  fahrzeuge: [{ id: "F1", kennzeichen: "B-JS-1", typ: "auto", status: "verfuegbar", tuevBis: "2030-01-01", mitarbeiterId: "M1" }],
  zuordnungen: [], einstellungen: {}, ereignisse: [], kfzKosten: [], versicherungen: [],
  fuehrerscheine: { M1: { nummer: "P-1", klasse: "B", gueltigBis: "2030-12-31" } },
  protokolle: [{ id: "P1", fahrzeugId: "F1", art: "uebernahme", maId: "M1", maName: "Anna", km: 100,
    ts: "2026-11-30T23:30:00.000Z", mitarbeiterIdVorher: null }],
  dokumente: [], fahrzeugAnfragen: [],
});

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur({ name: "Proprietaire", rolle: "master" });
  await sSet(FUHRPARK_KEY, welt());
  vi.useFakeTimers({ toFake: ["Date"] });   // la date seule : la clôture respire entre deux semaines (dokumentation/repository.js, luft), un setTimeout figé ne reviendrait jamais
  vi.setSystemTime(new Date(2027, 1, 3, 9, 0));
  const a = await abschlussRepository.schliessen({ monat: "2026-11", schnappschuss: {},
    akteur: "Proprietaire", rolle: "master", notiz: "banc r33" });
  expect(a.status).toBe("geschlossen");
});
afterEach(() => vi.useRealTimers());

describe("R33 — der Widerruf prüft den Berliner Monat", () => {
  it("ein PV vom 01.12. 00:30 (Berlin) ist ein Dezember-PV : November geschlossen hindert nicht", async () => {
    const r = await fuhrparkRepository.protokollWiderrufen("P1", "Irrtum", "Proprietaire", { rolle: "master" });
    expect(r.widerrufen).toBeTruthy();
  });
});
