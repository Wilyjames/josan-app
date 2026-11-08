// ============================================================
//  05.11.2026 · revue du coordinateur (info) — LE REJEU RENVOIE LA CLOCHE.
//
//  `melde` est best-effort : si l'envoi d'origine pose le cran mais perd la
//  cloche « Tankbeleg fehlt », le rejeu (même clientRequestId) rendait
//  « schon » sans rien renvoyer — le MA ne l'apprenait jamais. L'id de la
//  cloche est fixe (beleg-fehlt:<id>) et une réémission identique ne touche
//  rien : la renvoyer sur la voie « schon » ne coûte rien, et ne monte ni
//  cran ni Verlauf.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo, sSet, sGet } from "../../../lib/storage.js";
import { EVENTLOG_KEY } from "../../../lib/verlauf.js";
import { notificationsRepository } from "../../notifications/repository.js";
import { kraftstoffRepository, FUELREQ_KEY } from "../repository.js";

beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); });
afterEach(() => { vi.restoreAllMocks(); });

async function fehlenderBeleg() {
  await sSet(FUELREQ_KEY, {
    anfragen: [{ id: "a1", maId: "m1", name: "Lili", status: "angenommen", betragFreigegeben: 50 }],
    transaktionen: [{ id: "t1", anfrageId: "a1", maId: "m1", betrag: 50, gesendetAm: "2026-11-20T08:00:00.000Z" }],
    belege: [{ id: "b1", transaktionId: "t1", status: "fehlt", betragGesendet: 50, verbuchtDifferenz: 0,
      createdAt: "2026-11-20T08:00:00.000Z" }],
    bewegungen: [], konten: {}, chats: [], rueckzahlungen: [], lohnabzuege: [],
  });
}
const glocken = (spy) => spy.mock.calls.map(([n]) => n).filter((n) => n && n.id === "beleg-fehlt:b1");
const erinnert = () => (MEM[EVENTLOG_KEY] || []).filter((e) => e && e.aktion === "tankbeleg_erinnert").length;

describe("erinnern — le rejeu rattrape une cloche perdue", () => {
  it("cloche perdue au premier envoi : le rejeu la renvoie, sans second cran ni Verlauf", async () => {
    await fehlenderBeleg();
    const spy = vi.spyOn(notificationsRepository, "sende").mockRejectedValueOnce(new Error("Netz weg"));
    await kraftstoffRepository.erinnern({ belegId: "b1", clientRequestId: "ruf-1" });
    const r = await kraftstoffRepository.erinnern({ belegId: "b1", clientRequestId: "ruf-1" });
    expect(r).toMatchObject({ stufe: 2, schon: true });
    expect(glocken(spy)).toHaveLength(2);
    expect(glocken(spy)[1]).toMatchObject({ an: "ma:m1", typ: "tankbeleg_fehlt" });
    expect((await sGet(FUELREQ_KEY, null)).belege[0].erinnerungsStufe).toBe(2);
    expect(erinnert()).toBe(1);
  });
});
