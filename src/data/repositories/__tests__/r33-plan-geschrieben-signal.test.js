// ============================================================
//  R3.3 · PERF P2 (27.10.2026) — LES DOCUMENTS DU PLAN SUIVENT L'ÉCRITURE,
//  AUSSI (décision de coordination b) : le chargement reste le filet
//  (Wortlaut 516, n'écrit qu'un écart réel) ; le signal
//  `planGeschriebenAbonnieren` fait en plus partir planFolger chez l'hôte :
//   ① une semaine écrite (writeWeek, writeWeekZusammengefuehrt) : un signal,
//     avec son tag, APRÈS l'écriture ;
//   ② lire, relire, enregistrer sans changement, être refusé : aucun signal ;
//   ③ un abonné qui lève ne casse pas l'écriture ; se désabonner, c'est fini ;
//   ④ l'hôte s'y abonne (App.jsx).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { readFileSync } from "node:fs";

vi.mock("../../../lib/verlauf.js", async (orig) => ({ ...(await orig()), logEreignis: async () => null }));

const { MEM, setDemo } = await import("../../../lib/storage.js");
const { setVerlaufAkteur } = await import("../../../lib/verlauf.js");
const { setSchreibRechteAktuell } = await import("../../../lib/roles.js");
const { packWeek, emptyBlock } = await import("../../../lib/woche.js");
const { planungRepository, planGeschriebenAbonnieren } = await import("../planung.js");

const TAG = "26.10-01.11.26";
const woche = (kunde) => { const b = emptyBlock(); b.titles[0] = "Nordstrecke"; b.days[0] = { ...b.days[0], uhrzeit: "07:00 - 15:00", kunde };
  return { tag: TAG, monday: new Date(2026, 9, 26).toISOString(), blocks: [b] }; };

let signale, ab;
beforeEach(() => {
  setDemo(true);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  setSchreibRechteAktuell(null);
  setVerlaufAkteur({ name: "Test master", drole: "master" });
  if (ab) ab();
  signale = [];
  ab = planGeschriebenAbonnieren((tag) => signale.push({ tag, imMagazin: !!MEM["plan:week:" + TAG] }));
});

describe("R3.3 P2 · planGeschriebenAbonnieren", () => {
  it("① writeWeek : un signal, après l'écriture", async () => {
    await planungRepository.writeWeek(TAG, woche("Kunde A"));
    expect(signale).toEqual([{ tag: TAG, imMagazin: true }]);
  });

  it("① writeWeekZusammengefuehrt : un signal par écriture réelle", async () => {
    await planungRepository.readWeek(TAG);
    const r = await planungRepository.writeWeekZusammengefuehrt(TAG, woche("Kunde B"));
    expect(r.gespeichert).toBe(true);
    expect(signale.map((s) => s.tag)).toEqual([TAG]);
  });

  it("② lire, enregistrer sans changement, être refusé : aucun signal", async () => {
    MEM["plan:week:" + TAG] = packWeek(woche("Kunde C"));
    const gelesen = await planungRepository.readWeek(TAG);
    await planungRepository.listWeeks();
    const r = await planungRepository.writeWeekZusammengefuehrt(TAG, gelesen);
    expect(r.unveraendert).toBe(true);
    setVerlaufAkteur({ name: "Test statistiker", drole: "statistiker" });
    await expect(planungRepository.writeWeek(TAG, woche("Kunde D"))).rejects.toThrow();
    expect(signale).toEqual([]);
  });

  it("③ un abonné qui lève ne casse rien ; se désabonner arrête le signal", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const weg = planGeschriebenAbonnieren(() => { throw new Error("kaputt"); });
    await planungRepository.writeWeek(TAG, woche("Kunde E"));
    expect(signale).toHaveLength(1);
    weg(); ab(); ab = null;
    await planungRepository.writeWeek(TAG, woche("Kunde F"));
    expect(signale).toHaveLength(1);
    warn.mockRestore();
  });

  it("④ l'hôte dérive aussi sur ce signal (en plus du chargement, Wortlaut 516)", () => {
    const app = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
    expect(app).toContain("useEffect(()=>planGeschriebenAbonnieren(()=>{planGeschrieben.current=true;setPlanFolgerAnstoss(x=>x+1);}),[]);");   // K4 · DOK-BOOT 30.10.2026 : le signal marque aussi « plan » (planFolger.js, anlass)
  });
});
