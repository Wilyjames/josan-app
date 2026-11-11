// AUDIT-1111 Flotte — Fahrgemeinschaft G-01 (voir docs/AUDIT-1111/flotte.md). Cas inventés. Rouge sur la prod 32i.
import { it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../lib/storage.js";
import { fahrgemeinschaftenRepository, fahrgemeinschaftRepository } from "../../modules/fahrgemeinschaft/repository.js";
import { doppelFahrer, fgAlsFahrten } from "../../modules/fahrgemeinschaft/logic.js";
import { _resetDemo } from "../../modules/notifications/repository.js";
beforeEach(() => { setDemo(true); setGlobalDemo(false); Object.keys(MEM).forEach((k) => delete MEM[k]); _resetDemo(); });
it("Bruno, passager d'une FG confirmée le 20.11, ne monte pas dans une Fahrt manuelle du même jour", async () => {
  await fahrgemeinschaftenRepository.bestaetigen({ datum: "2026-11-20", baustelle: "Bau X", uhrzeit: "07:00", plaetze: 4,
    fahrer: { maId: "ma-a", name: "Anton" }, mitfahrer: [{ maId: "ma-b", name: "Bruno" }] }, "EL");
  const f = await fahrgemeinschaftRepository.anlegen({ datum: "2026-11-20", baustelle: "Bau Y",
    fahrerId: "ma-c", fahrerName: "Carlo", fahrzeugId: "privat", plaetze: 3 }, "EL");
  const r = await fahrgemeinschaftRepository.einsteigen(f.id, { maId: "ma-b", name: "Bruno" }, "EL").then(() => "eingestiegen", (e) => e.message);
  const alle = await fahrgemeinschaftRepository.liste();
  const fgs = await fahrgemeinschaftenRepository.liste();
  console.log("ZWEI", JSON.stringify({ r, doppel: doppelFahrer([...alle, ...fgAlsFahrten(fgs, "2026-11-20")], "2026-11-20").map((d) => d.name), doppelEcran: doppelFahrer(alle, "2026-11-20").length }));
  expect(r).not.toBe("eingestiegen");
});
