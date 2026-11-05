// ============================================================
//  05.11.2026 · revue du coordinateur — UNE RELANCE RÉELLE = UN CRAN,
//  ET LA CLEF D'IDEMPOTENCE EST LA SEULE CLEF D'ENVOI.
//
//  La première garde (e79347f05) avalait toute seconde relance du même jour
//  à Berlin : la relance volontaire de Bettina Rau à 17:00 après celle de
//  Hakan Öz à 09:00 rendait { stufe: 2, schon: true }, sans Verlauf ni
//  cloche, et le compteur qui prouve la retenue sur salaire perdait un rappel
//  réel. La décision est « ne monte qu'une fois par rappel RÉEL » : un rejeu
//  porte la même clientRequestId, une nouvelle relance en porte une neuve.
//  Et l'écran (LeitstandBelege) doit frapper cette clef à chaque clic.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo, sSet, sGet } from "../../../lib/storage.js";
import { kraftstoffRepository, FUELREQ_KEY } from "../repository.js";
import { EVENTLOG_KEY } from "../../../lib/verlauf.js";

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
// Réserve (2) de la revue : logEreignis écrit dans state:eventlog (EVENTLOG_KEY,
// src/lib/verlauf.js), pas dans « state:verlauf » — lire la mauvaise clef
// rendait 0 === 0 et le test ne prouvait rien.
const verlaufErinnert = () => (Array.isArray(MEM[EVENTLOG_KEY]) ? MEM[EVENTLOG_KEY] : [])
  .filter((e) => e && e.aktion === "tankbeleg_erinnert" && e.ref === "b1").length;
const um = (iso) => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date(iso)); };

describe("erinnern — la clef d'envoi seule décide", () => {
  it("deux relances RÉELLES le même jour (deux clefs) montent deux crans", async () => {
    um("2026-11-26T08:00:00.000Z"); await fehlenderBeleg();
    const r1 = await kraftstoffRepository.erinnern({ belegId: "b1", clientRequestId: "ruf-hakan-0900" });
    um("2026-11-26T16:00:00.000Z");
    const r2 = await kraftstoffRepository.erinnern({ belegId: "b1", clientRequestId: "ruf-bettina-1700" });
    expect(r1.stufe).toBe(2);
    expect(r2.stufe).toBe(3);
    expect(r2.schon).toBeFalsy();
    expect(await stufe()).toBe(3);
  });

  it("la même clef rejouée ne monte qu'un cran et le dit (schon)", async () => {
    um("2026-11-26T08:00:00.000Z"); await fehlenderBeleg();
    await kraftstoffRepository.erinnern({ belegId: "b1", clientRequestId: "ruf-1" });
    const r = await kraftstoffRepository.erinnern({ belegId: "b1", clientRequestId: "ruf-1" });
    expect(r).toMatchObject({ stufe: 2, schon: true });
    expect(await stufe()).toBe(2);
  });

  it("A, B, puis A rejoué : deux crans, pas trois", async () => {
    um("2026-11-26T08:00:00.000Z"); await fehlenderBeleg();
    await kraftstoffRepository.erinnern({ belegId: "b1", clientRequestId: "A" });
    await kraftstoffRepository.erinnern({ belegId: "b1", clientRequestId: "B" });
    const r = await kraftstoffRepository.erinnern({ belegId: "b1", clientRequestId: "A" });
    expect(r.schon).toBe(true);
    expect(await stufe()).toBe(3);
  });

  it("un double clic qui chevauche minuit à Berlin (même clef) ne monte qu'un cran", async () => {
    um("2026-11-26T22:59:59.000Z"); await fehlenderBeleg();
    await kraftstoffRepository.erinnern({ belegId: "b1", clientRequestId: "ruf-minuit" });
    um("2026-11-26T23:00:01.000Z");
    const r = await kraftstoffRepository.erinnern({ belegId: "b1", clientRequestId: "ruf-minuit" });
    expect(r.schon).toBe(true);
    expect(await stufe()).toBe(2);
  });

  it("une relance avalée n'écrit ni Verlauf ni cran", async () => {
    um("2026-11-26T08:00:00.000Z"); await fehlenderBeleg();
    await kraftstoffRepository.erinnern({ belegId: "b1", clientRequestId: "X" });
    const avant = verlaufErinnert();
    expect(avant).toBe(1); // la relance réelle s'y lit : le lecteur voit bien le Verlauf
    const r = await kraftstoffRepository.erinnern({ belegId: "b1", clientRequestId: "X" });
    expect(r.schon).toBe(true);
    expect(verlaufErinnert()).toBe(1);
    expect(await stufe()).toBe(2);
  });

  it("l'écran du Leitstand frappe une clef par relance et ne dit pas « gesendet » quand rien n'est renvoyé", () => {
    const src = readFileSync(new URL("../components/LeitstandBelege.jsx", import.meta.url), "utf8");
    const i = src.indexOf("const erinnere = async");
    const corps = src.slice(i, src.indexOf("setBusy(false);", i));
    expect(corps).toMatch(/lt\.erinnern\(\{\s*belegId:\s*a\.beleg\.id,\s*clientRequestId:/);
    expect(corps).toMatch(/r\s*&&\s*r\.schon/);
  });
});
