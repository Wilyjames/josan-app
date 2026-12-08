// ============================================================
//  AUDIT 08.12.2026 — G17 (Rückzahlung figée après la clôture) et G1
//  (retenue proposée sur un mois clos), côté Kraftstoff. Demande en
//  novembre, novembre clos, on est en décembre.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo, sGet } from "../../lib/storage.js";
import { kraftstoffRepository, FUELREQ_KEY } from "../../modules/kraftstoff/repository.js";
import { abschlussRepository } from "../../modules/abschluss/repository.js";
import { _resetDemo } from "../../modules/notifications/repository.js";

const MA = { id: "ma-test", name: "Test Fahrer" };
let zu = new Set();

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); _resetDemo();
  zu = new Set();
  vi.spyOn(abschlussRepository, "istGeschlossen").mockImplementation(async (m) => zu.has(String(m).slice(0, 7)));
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-11-16T10:00:00.000Z"));
});
afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); });

async function novemberAnfrage() {
  const a = await kraftstoffRepository.einreichen({ maId: MA.id, name: MA.name, zielAdresse: "Speyer", betragVorschlag: 50 });
  await kraftstoffRepository.annehmen({ anfrageId: a.id, betragFreigegeben: 50, notiz: "ok", bearbeiter: "KF" });
  const tx = (await kraftstoffRepository.uebersicht(MA.id)).anfragen.find((x) => x.id === a.id).transaktion;
  return { a, tx };
}
const dezember = () => { vi.setSystemTime(new Date("2026-12-08T10:00:00.000Z")); zu = new Set(["2026-11"]); };

describe("G17 — Rückzahlung après la clôture du mois de la demande", () => {
  it("la réclamation se pose encore (mois de la réclamation ouvert)", async () => {
    const { a } = await novemberAnfrage(); dezember();
    const rz = await kraftstoffRepository.rueckzahlungAnfordern({ anfrageId: a.id, maId: MA.id, maName: MA.name, betrag: 50, grund: "Schicht storniert", bearbeiter: "KF" });
    expect(rz.status).toBe("offen");
  });
  it("« zurückgezahlt » se solde sans contrôle de mois", async () => {
    const { a } = await novemberAnfrage();
    const rz = await kraftstoffRepository.rueckzahlungAnfordern({ anfrageId: a.id, maId: MA.id, maName: MA.name, betrag: 50, grund: "x", bearbeiter: "KF" });
    dezember();
    const r = await kraftstoffRepository.rueckzahlungErledigen({ id: rz.id, art: "zurückgezahlt", bearbeiter: "KF" });
    expect(r.status).toBe("erledigt");
  });
  it("« mit Lohn aufgerechnet » : la ligne va au premier mois ouvert", async () => {
    const { a } = await novemberAnfrage();
    const rz = await kraftstoffRepository.rueckzahlungAnfordern({ anfrageId: a.id, maId: MA.id, maName: MA.name, betrag: 50, grund: "x", bearbeiter: "KF" });
    dezember(); zu = new Set(["2026-11", "2026-12"]);
    const r = await kraftstoffRepository.rueckzahlungErledigen({ id: rz.id, art: "mit Lohn aufgerechnet", mitLohn: true, bearbeiter: "KF" });
    expect(r.status).toBe("erledigt");
    const l = (((await sGet(FUELREQ_KEY, null)) || {}).lohnabzuege || []).find((x) => x.id === r.lohnabzugId);
    expect(l && l.monat).toBe("2027-01");
  });
  it("« fehlendes Geld » se constate encore après la clôture", async () => {
    const { tx } = await novemberAnfrage(); dezember();
    const b = await kraftstoffRepository.vorschussFehlend({ transaktionId: tx.id, grund: "nie abgerechnet" }, "KF", "kraftstoff");
    expect(b && b.betrag).toBeLessThan(0);
  });
});

describe("G1 — retenue Kraftstoff proposée directement sur le premier mois ouvert", () => {
  it("mois demandé clos : la proposition passe sur le suivant", async () => {
    const { tx } = await novemberAnfrage();
    await kraftstoffRepository.vorschussFehlend({ transaktionId: tx.id, grund: "nie abgerechnet" }, "KF", "kraftstoff");
    dezember();
    const r = await kraftstoffRepository.lohnabzugVorschlagen({ maId: MA.id, maName: MA.name, monat: "2026-11", bearbeiter: "KF" });
    expect(r.monat).toBe("2026-12");
  });
});
