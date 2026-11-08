// ============================================================
//  R33 · Etappe 3 — stellungnahmeAntworten: ein Mitarbeiter antwortet NUR
//  für sich selbst. Vorher prüfte die Porte nur, dass die übergebene
//  mitarbeiterId in der Stellungnahme genannt ist: Tomasz (ma-1) konnte die
//  Antwort von Anna (ma-2) schreiben und die Bitte an Anna verschwand.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { setSchreibRechteAktuell } from "../../../lib/roles.js";
import { STAMMDATEN_KEY } from "../../../lib/lohnsaetze.js";
import { notationRepository, NOTATION_KEY } from "../repository.js";

const EL = { name: "Elena", rolle: "Einsatzleiter", drole: "einsatzleiter" };
const TOMASZ = { name: "Tomasz  Nowak", rolle: "mitarbeiter", drole: "mitarbeiter" };

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setSchreibRechteAktuell(null);
  setVerlaufAkteur(null);
  await sSet(STAMMDATEN_KEY, { mitarbeiter: [
    { id: "ma-1", name: "Tomasz Nowak" }, { id: "ma-2", name: "Anna Muster" }] });
});
afterEach(() => setVerlaufAkteur(null));

async function lege() {
  setVerlaufAkteur(EL);
  const st = await notationRepository.stellungnahmeSpeichern({
    betreff: "Verspätung", baustelle: "BS-1", verursacher: ["ma-1", "ma-2"], beschreibung: "zu spät" });
  setVerlaufAkteur(null);
  return st;
}
const antworten = async (id) => ((await sGet(NOTATION_KEY, null)).stellungnahmen.find((x) => x.id === id).antworten) || {};

describe("R33 E3 · Stellungnahme — Antwort nur für sich selbst", () => {
  it("Mitarbeiter kann NICHT für einen anderen Genannten antworten, nichts geschrieben", async () => {
    const st = await lege();
    setVerlaufAkteur(TOMASZ);
    await expect(notationRepository.stellungnahmeAntworten({ id: st.id, mitarbeiterId: "ma-2",
      text: "Anna war krank.", wer: "Tomasz Nowak" })).rejects.toThrow(/Nur die eigene Antwort/);
    setVerlaufAkteur(null);
    expect(await antworten(st.id)).toEqual({});
  });

  it("Mitarbeiter antwortet für sich selbst (Name in anderer Schreibweise)", async () => {
    const st = await lege();
    setVerlaufAkteur(TOMASZ);
    await notationRepository.stellungnahmeAntworten({ id: st.id, mitarbeiterId: "ma-1",
      text: "Der Bus kam nicht.", wer: "Tomasz Nowak" });
    setVerlaufAkteur(null);
    expect((await antworten(st.id))["ma-1"].text).toBe("Der Bus kam nicht.");
  });

  it("Disposition erfasst weiter Antworten für jeden Genannten", async () => {
    const st = await lege();
    setVerlaufAkteur(EL);
    await notationRepository.stellungnahmeAntworten({ id: st.id, mitarbeiterId: "ma-2",
      text: "Per Telefon: Zug fiel aus.", wer: "Elena" });
    setVerlaufAkteur(null);
    expect((await antworten(st.id))["ma-2"].text).toBe("Per Telefon: Zug fiel aus.");
  });
});
