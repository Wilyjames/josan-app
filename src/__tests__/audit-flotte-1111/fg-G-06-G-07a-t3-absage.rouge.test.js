// AUDIT-1111 Flotte — Fahrgemeinschaft G-06-G-07a (voir docs/AUDIT-1111/flotte.md). Cas inventés. Rouge sur la prod 32i.
import { it, expect, beforeEach, vi } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../lib/storage.js";
import { fahrgemeinschaftenRepository, fgProblemRepository } from "../../modules/fahrgemeinschaft/repository.js";
import { _resetDemo } from "../../modules/notifications/repository.js";
const V = () => ({ datum: "2026-11-20", baustelle: "Bau X", uhrzeit: "07:00", plaetze: 4,
  fahrer: { maId: "ma-a", name: "Anton" }, mitfahrer: [{ maId: "ma-b", name: "Bruno" }] });
beforeEach(() => { setDemo(true); setGlobalDemo(false); Object.keys(MEM).forEach((k) => delete MEM[k]); _resetDemo(); });
it("une FG BEENDET (dissoute) ne redevient pas « Problem » par l'Absage d'un passager (vue périmée)", async () => {
  const fg = await fahrgemeinschaftenRepository.bestaetigen(V(), "EL");
  await fahrgemeinschaftenRepository.statusSetzen(fg.id, "Beendet", "EL", "Schicht storniert");
  const r = await fahrgemeinschaftenRepository.mitfahrtAbsagen(fg.id, { maId: "ma-b", name: "Bruno" }, "krank", "Bruno").catch((e) => ({ fehler: e.message }));
  const [jetzt] = await fahrgemeinschaftenRepository.liste();
  const offen = (await fgProblemRepository.liste()).filter((p) => p.status === "offen");
  console.log("ABSAGE", JSON.stringify({ r: r.fehler || r.status, status: jetzt.status, offeneFaelle: offen.length }));
  expect(jetzt.status).toBe("Beendet");
});
it("Verlauf de empfangZurueckziehen : l'heure de la Zusage est-elle celle de Berlin ?", async () => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-11-19T23:30:00+01:00"));   // jeudi 23:30 à Berlin
  const fg = await fahrgemeinschaftenRepository.bestaetigen(V(), "EL");
  await fahrgemeinschaftenRepository.empfangBestaetigen(fg.id, { maId: "ma-b", name: "Bruno" }, "Bruno");
  vi.setSystemTime(new Date("2026-11-20T06:00:00+01:00"));
  const { logEreignis } = await import("../../lib/verlauf.js");
  await fahrgemeinschaftenRepository.empfangZurueckziehen(fg.id, { maId: "ma-b", name: "Bruno" }, "doch nicht", "Bruno");
  const { sGet } = await import("../../lib/storage.js");
  const alle = JSON.stringify(MEM);
  const m = alle.match(/zugesagt am [^"\\]*/);
  console.log("VORHER", m && m[0]);
  vi.useRealTimers();
  expect(m && m[0]).toBe("zugesagt am 2026-11-19 23:30");
});
