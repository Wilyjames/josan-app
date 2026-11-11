// AUDIT-1111 Flotte — Fahrgemeinschaft G-03 (voir docs/AUDIT-1111/flotte.md). Cas inventés. Rouge sur la prod 32i.
import { it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { darfSchreiben } from "../../lib/roles.js";
import { fahrgemeinschaftenRepository, fahrerAusgefallen } from "../../modules/fahrgemeinschaft/repository.js";
import { _resetDemo } from "../../modules/notifications/repository.js";
beforeEach(() => { setDemo(true); setGlobalDemo(false); Object.keys(MEM).forEach((k) => delete MEM[k]); _resetDemo(); setVerlaufAkteur(null); });
afterEach(() => setVerlaufAkteur(null));
it("Teamleiter (droit Durchführung) constate « nicht durchgeführt » : l'équipage perd son conducteur", async () => {
  const fg = await fahrgemeinschaftenRepository.bestaetigen({ datum: "2026-11-20", baustelle: "Bau X", uhrzeit: "07:00", plaetze: 4,
    fahrer: { maId: "ma-a", name: "Anton" }, mitfahrer: [{ maId: "ma-b", name: "Bruno" }] }, "EL");
  setVerlaufAkteur({ name: "TL", drole: "teamleiter" });
  console.log("RECHT", darfSchreiben("durchfuehrung", "teamleiter"), darfSchreiben("fahrgemeinschaft", "teamleiter"));
  const r = await fahrerAusgefallen("ma-a", "2026-11-20", { grund: "nicht gekommen", akteur: "TL", hintergrund: true }).then((x) => x, (e) => ({ fehler: e.message }));
  setVerlaufAkteur(null);
  const [jetzt] = await fahrgemeinschaftenRepository.liste();
  console.log("TL", JSON.stringify({ r, fahrerFehlt: !!jetzt.fahrerFehlt, maId: jetzt.fahrer.maId }));
  expect(jetzt.fahrerFehlt).toBe(true);
});
