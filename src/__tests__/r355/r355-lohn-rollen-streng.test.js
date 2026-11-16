// ============================================================
//  R355 · 28.10.2026 — Ende-zu-Ende lohn (#25 6479394856), Schritt ① ROT :
//  « Keine Berechtigung — rollen ändert nur, wer das Recht dazu hat » (403
//  app_state_eigen_schreiben). `normSd` (lib/lohn.js:835) legt IMMER
//  `rollen = {...ROLLEN_DEF, ...sd.rollen}` in die Stammdaten ; der Server
//  hält `rollen` und `dispoPin` in app:stammdaten « streng » (config.write,
//  20261028020700) : wer sie anders sendet, als er sie hält, bekommt 42501.
//  Ein Profil ohne config.write (lohn, verwaltung …) schreibt sie deshalb gar
//  nicht mit — der Server behält seinen Stand. Kein Recht wird gelockert.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { stammdatenSchreiben, lohnsaetzeVergessen, STAMMDATEN_KEY, LOHNSAETZE_KEY } from "../../lib/lohnsaetze.js";
import { normSd } from "../../lib/lohn.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";

let geschrieben;
const schreiber = async (k, v) => { if (k === STAMMDATEN_KEY) geschrieben = JSON.parse(JSON.stringify(v)); MEM[k] = JSON.parse(JSON.stringify(v)); return true; };
const SD = () => normSd({ mitarbeiter: [{ id: "b1", name: "Bert Brandt" }], dispoPin: "0000" });

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(false); lohnsaetzeVergessen(); geschrieben = null; /* mit Server : nur dort behält er das fehlende Feld */ MEM[LOHNSAETZE_KEY] = { loehne: {} }; });
afterEach(() => { setVerlaufAkteur(null); lohnsaetzeVergessen(); setDemo(true); });
it("Demo (kein Server) : der Blob bleibt ganz — niemand würde das Feld sonst behalten", async () => {
  setDemo(true); setVerlaufAkteur({ name: "Muster", drole: "lohn" });
  await stammdatenSchreiben(SD(), { schreiben: schreiber, drole: "lohn" });
  expect(geschrieben.dispoPin).toBe("0000");
});

describe("geschützte Konfig-Felder (rollen, dispoPin) : nur wer config.write trägt, sendet sie", () => {
  for (const drole of ["lohn", "verwaltung", "einsatzleiter"]) {
    it(`${drole} : rollen und dispoPin gehen nicht mit — der Server behält seinen Stand`, async () => {
      setVerlaufAkteur({ name: "Muster", drole });
      const sd = SD(); expect(sd.rollen).toBeTruthy();
      await stammdatenSchreiben({ ...sd, mitarbeiter: [...sd.mitarbeiter, { id: "o1", name: "Olga" }] }, { schreiben: schreiber, drole });
      expect(geschrieben).toBeTruthy();
      expect(geschrieben).not.toHaveProperty("rollen");
      expect(geschrieben).not.toHaveProperty("dispoPin");
      expect(geschrieben.mitarbeiter.map((m) => m.id)).toEqual(["b1", "o1"]);
    });
  }
  for (const drole of ["master", "chefin"]) {
    it(`${drole} (config.write) : rollen und dispoPin gehen mit wie bisher`, async () => {
      setVerlaufAkteur({ name: "Muster", drole });
      const sd = SD();
      await stammdatenSchreiben(sd, { schreiben: schreiber, drole });
      expect(geschrieben.rollen).toEqual(sd.rollen);
      expect(geschrieben.dispoPin).toBe("0000");
    });
  }
});
