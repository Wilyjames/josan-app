// ============================================================
//  05.11.2026 · revue du coordinateur, réserve (1) — LE DOUBLE CLIC QUI
//  ARRIVE APRÈS LA RÉPONSE NE DOIT PAS MONTER DEUX CRANS.
//
//  L'écran (LeitstandBelege) oubliait sa clef d'envoi dès la réponse et
//  réactivait le bouton : en DEMO (réponse < 100 ms) le second clic d'un
//  double clic frappait une clef NEUVE — stufe 3 au lieu de 2, Lohnabzug
//  compté double. Le clic est rejoué ici tel que l'écran l'enchaîne
//  (nehmen → lt.erinnern → erfolg), contre le VRAI magasin DEMO, horloge
//  simulée. Le halter vit dans erinnerungRuf.js ; l'écran doit l'utiliser.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo, sSet, sGet } from "../../../lib/storage.js";
import { kraftstoffRepository, FUELREQ_KEY } from "../repository.js";

const halterModul = () => import("../erinnerungRuf.js");

beforeEach(() => {
  setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]);
  vi.useFakeTimers({ toFake: ["Date", "setTimeout", "clearTimeout"] });
  vi.setSystemTime(new Date("2026-11-26T08:00:00.000Z"));
});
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

// Un clic tel que `erinnere` l'enchaîne dans LeitstandBelege.jsx.
async function klick(halter) {
  const ruf = halter.nehmen();
  const r = await kraftstoffRepository.erinnern({ belegId: "b1", clientRequestId: ruf });
  halter.erfolg();
  return r;
}

describe("erinnern — le double clic après la réponse rejoue la même clef", () => {
  it("second clic 300 ms après la réponse : un seul cran, et le magasin dit « schon »", async () => {
    const { erinnerungRufHalter } = await halterModul();
    await fehlenderBeleg();
    const h = erinnerungRufHalter();
    const r1 = await klick(h);
    vi.advanceTimersByTime(300);
    const r2 = await klick(h);
    expect(r1.stufe).toBe(2);
    expect(r2).toMatchObject({ stufe: 2, schon: true });
    expect(await stufe()).toBe(2);
  });

  it("une relance RÉELLE après la garde (3 s) monte bien d'un cran — pas de règle du jour", async () => {
    const { erinnerungRufHalter, ERINNERUNG_RUF_HALTEN_MS } = await halterModul();
    expect(ERINNERUNG_RUF_HALTEN_MS).toBeGreaterThanOrEqual(1000);
    expect(ERINNERUNG_RUF_HALTEN_MS).toBeLessThanOrEqual(2000);
    await fehlenderBeleg();
    const h = erinnerungRufHalter();
    await klick(h);
    vi.advanceTimersByTime(3000);
    const r = await klick(h);
    expect(r.schon).toBeFalsy();
    expect(await stufe()).toBe(3);
  });

  it("des clics avalés ne prolongent pas la garde : la relance suivante n'est pas mangée", async () => {
    const { erinnerungRufHalter } = await halterModul();
    await fehlenderBeleg();
    const h = erinnerungRufHalter();
    await klick(h);
    vi.advanceTimersByTime(1500); await klick(h); // avalé (schon)
    vi.advanceTimersByTime(600); // 2,1 s après le premier succès
    const r = await klick(h);
    expect(r.schon).toBeFalsy();
    expect(await stufe()).toBe(3);
  });

  it("après un échec, le clic suivant rejoue la même clef (réessayer = même envoi)", async () => {
    const { erinnerungRufHalter } = await halterModul();
    const h = erinnerungRufHalter();
    const k1 = h.nehmen(); // l'envoi échoue : pas d'erfolg()
    vi.advanceTimersByTime(10_000);
    expect(h.nehmen()).toBe(k1);
  });

  it("l'écran du Leitstand prend sa clef au halter et la lui rend au succès", () => {
    const src = readFileSync(new URL("../components/LeitstandBelege.jsx", import.meta.url), "utf8");
    expect(src).toMatch(/import\s*\{\s*erinnerungRufHalter\s*\}\s*from\s*"\.\.\/erinnerungRuf\.js"/);
    const i = src.indexOf("const erinnere = async");
    const corps = src.slice(i, src.indexOf("setBusy(false);", i));
    expect(corps).toMatch(/const ruf = rufRef\.current\.nehmen\(\)/);
    expect(corps).toMatch(/clientRequestId:\s*ruf\s*\}\);\s*rufRef\.current\.erfolg\(\)/);
    expect(corps).not.toMatch(/rufRef\.current\s*=\s*null/);
  });
});
