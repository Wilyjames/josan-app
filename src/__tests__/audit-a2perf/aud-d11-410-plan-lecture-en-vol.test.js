// ============================================================
//  AUDIT 04.11.2026 · LOT A2 perf · AUD-D11-410 / AUD-D06-G2-005 — deux
//  lecteurs de fond (`readWeek(tag, { basis: false })`) qui demandent la MÊME
//  semaine au même moment partagent UNE lecture (une RPC plan_woche_lesen, une
//  copie KV) ; chacun reçoit SA copie. Une écriture locale de la semaine ouvre
//  une nouvelle lecture. `basis: true` : inchangé. Mesure : 3 lecteurs
//  simultanés → lectures brutes 3 → 1. DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";

const { MEM, setDemo, sSet } = await import("../../lib/storage.js");
const { planungRepository, _a2PlanImFlugFuerBank } = await import("../../data/repositories/planung.js");
const { emptyBlock } = await import("../../lib/woche.js");

const TAG = "AUDIT-A2-KW";
const woche = (titel) => { const b = emptyBlock(); b.titles = Array(7).fill(titel); return { tag: TAG, monday: "2026-11-23", blocks: [b] }; };

// La lecture BRUTE comptée : ce que `readWeek` demande au magasin (plan:week:<tag>).
let roh = 0;

beforeEach(async () => {
  setDemo(true); _a2PlanImFlugFuerBank();
  for (const k of Object.keys(MEM)) delete MEM[k];
  await planungRepository.writeWeek(TAG, woche("AUDIT-A2-B"));
  roh = 0;
});

async function gezaehlt(f) {

  const vorher = Object.getOwnPropertyDescriptor(MEM, "plan:week:" + TAG);
  let wert = vorher && vorher.value;
  Object.defineProperty(MEM, "plan:week:" + TAG, { configurable: true, enumerable: true,
    get() { roh += 1; return wert; }, set(v) { wert = v; } });
  try { return await f(); } finally { Object.defineProperty(MEM, "plan:week:" + TAG, { configurable: true, enumerable: true, writable: true, value: wert }); }
}

describe("AUD-D11-410 · la lecture de fond d'une semaine se partage en vol", () => {
  it("trois lecteurs simultanés : une seule lecture brute, trois copies distinctes", async () => {
    const [a, b, c] = await gezaehlt(() => Promise.all([1, 2, 3].map(() => planungRepository.readWeek(TAG, { basis: false }))));
    const einzeln = roh;
    expect(a.blocks[0].titles[0]).toBe("AUDIT-A2-B");
    expect(a).not.toBe(b); expect(b).not.toBe(c);
    a.blocks[0].titles[0] = "verändert";
    expect(b.blocks[0].titles[0], "chaque appelant SA copie").toBe("AUDIT-A2-B");
    roh = 0;
    await gezaehlt(() => planungRepository.readWeek(TAG, { basis: false }));
    expect(einzeln, "trois lecteurs = le coût d'un seul").toBe(roh);
  });
  it("une écriture entre deux lectures : la seconde relit (jamais la semaine d'avant)", async () => {
    const erst = planungRepository.readWeek(TAG, { basis: false });
    await planungRepository.writeWeek(TAG, woche("AUDIT-A2-NEU"));
    const zweit = await planungRepository.readWeek(TAG, { basis: false });
    await erst;
    expect(zweit.blocks[0].titles[0]).toBe("AUDIT-A2-NEU");
  });
  it("une écriture directe de plan:week:* ouvre aussi une nouvelle lecture", async () => {
    const erst = planungRepository.readWeek(TAG, { basis: false });
    const { packWeek } = await import("../../lib/woche.js");
    await sSet("plan:week:" + TAG, packWeek(woche("AUDIT-A2-DIREKT")));
    const zweit = await planungRepository.readWeek(TAG, { basis: false });
    await erst;
    expect(zweit.blocks[0].titles[0]).toBe("AUDIT-A2-DIREKT");
  });
  it("une lecture terminée n'est pas rendue à l'appelant suivant", async () => {
    await planungRepository.readWeek(TAG, { basis: false });
    roh = 0;
    await gezaehlt(() => planungRepository.readWeek(TAG, { basis: false }));
    expect(roh).toBeGreaterThan(0);
  });
});
