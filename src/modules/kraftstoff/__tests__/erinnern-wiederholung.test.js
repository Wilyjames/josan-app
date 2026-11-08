// ============================================================
//  05.11.2026 · LAUF 4 Gate Sweep — LA RELANCE NE MONTE QU'UNE FOIS.
//
//  `erinnern` monte `erinnerungsStufe` d'un cran : c'est le compteur des
//  relances qu'on produit le jour où la somme part en retenue sur salaire.
//  Un double clic, ou la même demande rejouée (file hors ligne, réponse
//  perdue), ne doit pas compter deux relances : une relance réelle = un cran.
//  Garde : même clef d'envoi (clientRequestId) → rien de ré-appliqué.
//  (05.11.2026, revue du coordinateur : la règle « pas de second cran le même
//  jour à Berlin » est RETIRÉE — elle avalait une relance volontaire réelle ;
//  voir erinnern-ruf-schluessel.test.js. L'écran frappe une clef par clic.)
// ============================================================
import { describe, it, expect, beforeEach, vi, afterEach } from "vitest";
import { MEM, setDemo, sSet, sGet } from "../../../lib/storage.js";
import { kraftstoffRepository, FUELREQ_KEY } from "../repository.js";

beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); });
afterEach(() => { vi.useRealTimers(); });

async function fehlenderBeleg() {
  await sSet(FUELREQ_KEY, {
    anfragen: [{ id: "a1", maId: "m1", name: "Lili", status: "angenommen", betragFreigegeben: 50 }],
    transaktionen: [{ id: "t1", anfrageId: "a1", maId: "m1", betrag: 50, gesendetAm: "2026-11-20T08:00:00.000Z" }],
    belege: [{ id: "b1", transaktionId: "t1", status: "fehlt", betragGesendet: 50, verbuchtDifferenz: 0,
      createdAt: "2026-11-20T08:00:00.000Z" }],
    bewegungen: [], konten: {}, chats: [], rueckzahlungen: [], lohnabzuege: [],
  });
}
const stufe = async () => (await sGet(FUELREQ_KEY, null)).belege.find((b) => b.id === "b1").erinnerungsStufe;

describe("erinnern — garde de répétition (le cran mène à la retenue sur salaire)", () => {
  it("un double clic (même clef d'envoi) ne monte qu'UN cran", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-11-26T09:00:00.000Z"));
    await fehlenderBeleg();
    const r1 = await kraftstoffRepository.erinnern({ belegId: "b1", clientRequestId: "klick-1" });
    vi.setSystemTime(new Date("2026-11-26T09:00:01.000Z"));
    const r2 = await kraftstoffRepository.erinnern({ belegId: "b1", clientRequestId: "klick-1" });
    expect(r1.stufe).toBe(2);
    expect(r2.stufe).toBe(2);
    expect(await stufe()).toBe(2);
  });

  it("la même demande rejouée (même clientRequestId) le lendemain ne remonte pas", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-11-26T09:00:00.000Z"));
    await fehlenderBeleg();
    await kraftstoffRepository.erinnern({ belegId: "b1", clientRequestId: "ruf-1" });
    vi.setSystemTime(new Date("2026-11-27T09:00:00.000Z"));
    const r = await kraftstoffRepository.erinnern({ belegId: "b1", clientRequestId: "ruf-1" });
    expect(r.stufe).toBe(2);
    expect(await stufe()).toBe(2);
  });

  it("une VRAIE relance le lendemain monte encore d'un cran", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-11-26T09:00:00.000Z"));
    await fehlenderBeleg();
    await kraftstoffRepository.erinnern({ belegId: "b1" });
    vi.setSystemTime(new Date("2026-11-27T09:00:00.000Z"));
    const r = await kraftstoffRepository.erinnern({ belegId: "b1", clientRequestId: "ruf-2" });
    expect(r.stufe).toBe(3);
    expect(await stufe()).toBe(3);
  });
});
