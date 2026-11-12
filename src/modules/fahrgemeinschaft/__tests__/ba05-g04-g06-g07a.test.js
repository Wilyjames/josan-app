// BA-05 · AUDIT-1111 Flotte G-04, G-06, G-07a (docs/AUDIT-1111/flotte.md). Cas inventés.
import { it, expect, beforeEach, vi } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { fahrgemeinschaftenRepository as R } from "../repository.js";
import { fgAnalyse } from "../logic.js";
import { _resetDemo } from "../../notifications/repository.js";
beforeEach(() => { setDemo(true); setGlobalDemo(false); Object.keys(MEM).forEach((k) => delete MEM[k]); _resetDemo(); });
const V = () => ({ datum: "2026-11-20", baustelle: "Bau X", uhrzeit: "07:00", plaetze: 4,
  fahrer: { maId: "ma-a", name: "Anton" }, mitfahrer: [{ maId: "ma-b", name: "Bruno" }] });

it("G-04 : une Umweg-Grenze de 30 km laisse passer un détour de 20 km (la limite en minutes ne coupe pas dessous)", () => {
  const D = { "A|Z": 50, "A|B": 20, "B|Z": 50 };
  const dist = (a, b) => (a === b ? 0 : D[a + "|" + b] ?? D[b + "|" + a] ?? null);
  const e = (regeln) => fgAnalyse({ datum: "2026-11-16", baustelle: "Bau X", baustellenAdr: "Z",
    eintraege: [{ name: "Anton", von: "07:00" }, { name: "Bruno", von: "07:00" }],
    mitarbeiter: [{ id: "ma-a", name: "Anton", start: "A" }, { id: "ma-b", name: "Bruno", start: "B" }],
    fuehrerscheine: { "ma-a": { nummer: "X1", privatAuto: true } }, regeln, dist });
  expect(e({ umwegMaxKm: 30 }).vorschlaege).toHaveLength(1);
  expect(e({ umwegMaxKm: 15 }).vorschlaege, "la limite km tient toujours").toHaveLength(0);
});
it("G-06 : une Absage sur une FG « Beendet » est refusée, nommée, et la FG reste Beendet", async () => {
  const fg = await R.bestaetigen(V(), "EL");
  await R.statusSetzen(fg.id, "Beendet", "EL", "Schicht storniert");
  await expect(R.mitfahrtAbsagen(fg.id, { maId: "ma-b", name: "Bruno" }, "krank", "Bruno")).rejects.toThrow(/bereits beendet/);
  expect((await R.liste())[0].status).toBe("Beendet");
});
it("G-07a : l'heure de la Zusage s'écrit à l'heure de Berlin", async () => {
  vi.useFakeTimers({ toFake: ["Date"] });
  try {
    vi.setSystemTime(new Date("2026-11-19T23:30:00+01:00"));
    const fg = await R.bestaetigen(V(), "EL");
    await R.empfangBestaetigen(fg.id, { maId: "ma-b", name: "Bruno" }, "Bruno");
    vi.setSystemTime(new Date("2026-11-20T06:00:00+01:00"));
    await R.empfangZurueckziehen(fg.id, { maId: "ma-b", name: "Bruno" }, "doch nicht", "Bruno");
    expect(JSON.stringify(MEM)).toMatch(/zugesagt am 2026-11-19 23:30/);
  } finally { vi.useRealTimers(); }
});
