// MA-1 · 24.12.2026 — « Alles erledigt » d'une vieille copie dit de quand elle est. DONNÉES INVENTÉES.
import { describe, it, expect, afterEach, beforeEach, vi } from "vitest";
const am = {}; vi.mock("../../lib/storage.js", async (o) => ({ ...(await o()), kopieVom: (k) => am[k] ?? null }));
import { leseFehlerFrei, leseFehlerMelden } from "../../lib/leseFehler.js";
import { kopieStandText, standWann } from "../../lib/kopieStand.js";
import { maKette } from "../../modules/maHeute/maKette.js";
const K = ["state:verwaltung", "state:dokumente"], jetzt = new Date("2026-12-24T08:00:00Z"), ab = (s) => Date.parse(s);
beforeEach(() => { for (const k of K) delete am[k]; }); afterEach(() => K.forEach(leseFehlerFrei));
describe("Stand von …", () => {
  it("heute, gestern, davor ; Mitternacht gilt in Berlin", () => {
    expect(standWann(ab("2026-12-24T06:10:00Z"), jetzt)).toBe("heute 07:10"); expect(standWann(ab("2026-12-23T22:59:00Z"), jetzt)).toBe("gestern 23:59"); expect(standWann(ab("2026-12-23T23:01:00Z"), jetzt)).toBe("heute 00:01");
    expect(standWann(ab("2026-12-22T06:10:00Z"), jetzt)).toBe("Di., 22.12. 07:10");
  });
  it("nur wenn die Lesung fiel und eine Kopie da ist ; die älteste zählt ; ohne Uhrzeit wird keine erfunden", () => {
    am[K[0]] = ab("2026-12-24T06:10:00Z"); am[K[1]] = ab("2026-12-23T17:00:00Z"); expect(kopieStandText(K, jetzt)).toBe("");
    leseFehlerMelden(K[1], new Error("x"), false); expect(kopieStandText(K, jetzt)).toBe(""); leseFehlerMelden(K[0], new Error("x"), true); expect(kopieStandText(K, jetzt)).toBe("Stand von heute 07:10");
    leseFehlerMelden(K[1], new Error("x"), true); expect(kopieStandText(K, jetzt)).toBe("Stand von gestern 18:00"); delete am[K[1]]; expect(kopieStandText(K, jetzt)).toBe("Älterer Stand, gerade nicht neu gelesen");
  });
  it("Zwilling : die Zeile und der Satz « Alles bereit » nennen den Stand", () => {
    const d = { schicht: null, dokumente: { ablauf: [], unterschreiben: 0, aushaenge: 0 } }, z = (x) => maKette({ ...d, dokumente: { ...d.dokumente, ...x } });
    expect(z({}).glieder.at(-1).wert).toBe("Alles erledigt"); expect(z({ standVon: "Stand von heute 07:10" }).glieder.at(-1).wert).toBe("Alles erledigt · Stand von heute 07:10"); expect(z({ standVon: "Stand von heute 07:10" }).titel).toContain("Stand von heute 07:10");
  });
});
