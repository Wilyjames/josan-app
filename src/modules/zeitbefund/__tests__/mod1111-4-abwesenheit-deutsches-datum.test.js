// ============================================================
//  AUDIT DU DOMAINE zeitbefund · 11.11.2026 — ④ « 21.09.2026 » EST UNE DATE.
//
//  La boîte « Abwesenheit über einen Zeitraum » prend une ligne libre. Dans une
//  app allemande, on y tape « 21.09.2026 ».
//  MESURÉ AVANT (rouge sur ee22ef58b5) : la porte comparait les deux dates
//  comme des textes ISO —
//      « Anna; Urlaub; 21.09.2026; 05.10.2026 »
//        → « Das Ende liegt vor dem Anfang — den Zeitraum prüfen »   (faux)
//      « Anna; Urlaub; 21.09.2026; 25.09.2026 »
//        → « kein gültiges Datum … : 21.09.2026 »
//  La première réponse accuse une période juste d'être à l'envers.
//  MONDE INVENTÉ.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

vi.mock("../../notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async (n) => n, zurueckziehen: async () => {} } };
});

const { MEM, setDemo, setGlobalDemo, sGet } = await import("../../../lib/storage.js");
const { setVerlaufAkteur } = await import("../../../lib/verlauf.js");
const { setSchreibRechteAktuell } = await import("../../../lib/roles.js");
const { zeitbefundRepository, ABWESENHEIT_VERDREHT } = await import("../repository.js");
const { tagIsoAus } = await import("../zeitTag.js");

const NAME = "Testperson Fiktiv";
const eintragen = (von, bis, art = "Urlaub") => zeitbefundRepository.abwesenheitEintragen({
  person: { name: NAME }, art, von, bis, akteur: "Einsatzleitung (erfunden)", rolle: "einsatzleiter" });

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  setVerlaufAkteur({ name: "Einsatzleitung (erfunden)", drole: "einsatzleiter" });
  setSchreibRechteAktuell(null);
});
afterEach(() => { setVerlaufAkteur(null); setSchreibRechteAktuell(null); });

describe("audit zeitbefund ④ · die Tür der Abwesenheit liest ein deutsches Datum", () => {
  it("21.09.2026 – 05.10.2026 wird eingetragen, ISO im Speicher (vorher : « Das Ende liegt vor dem Anfang »)", async () => {
    const e = await eintragen("21.09.2026", "05.10.2026");
    // rev-zeitbefund (fusion) · P015-F4 TRANCHÉ : l'Einsatzleitung n'a pas le droit `urlaubkonto` — son Urlaub part « eingereicht » (aucun Urlaub « genehmigt » sans décompte).
    expect(e).toMatchObject({ von: "2026-09-21", bis: "2026-10-05", typ: "urlaub", status: "eingereicht" });
    const liste = await sGet("state:antraege", []);
    expect(liste).toHaveLength(1);
    expect(liste[0]).toMatchObject({ von: "2026-09-21", bis: "2026-10-05" });
    // die Herkunft liegt auf jedem Tag des Zeitraums — 15 Tage
    const z = await sGet("state:zeitbefunde", {});
    expect(Object.keys(z).filter((k) => k.startsWith("t:"))).toHaveLength(15);
    expect(z["t:2026-10-05|p:testperson fiktiv"].quellen.abwesenheit.kanal).toBe("einsatzleiter");
  });

  it("kurze Schreibweise « 3.11.26 » und ISO gehen gleich durch", async () => {
    expect(await eintragen("3.11.26", "4.11.26", "krank")).toMatchObject({ von: "2026-11-03", bis: "2026-11-04", typ: "krank" });
    expect(await eintragen("2026-12-01", "2026-12-02")).toMatchObject({ von: "2026-12-01", bis: "2026-12-02" });
  });

  it("wirklich verdreht bleibt verweigert — in beiden Schreibweisen", async () => {
    await expect(eintragen("05.10.2026", "21.09.2026")).rejects.toThrow(ABWESENHEIT_VERDREHT);
    await expect(eintragen("2026-10-05", "2026-09-21")).rejects.toThrow(ABWESENHEIT_VERDREHT);
    expect(await sGet("state:antraege", [])).toEqual([]);
  });

  it("ein Tag, den es nicht gibt, und Unlesbares : « kein gültiges Datum » mit der Eingabe, nie « verdreht »", async () => {
    await expect(eintragen("31.02.2026", "02.03.2026")).rejects.toThrow(/kein gültiges Datum.*2026-02-31/);
    await expect(eintragen("morgen", "bald")).rejects.toThrow(/kein gültiges Datum/);
    await expect(eintragen("morgen", "bald")).rejects.not.toThrow(ABWESENHEIT_VERDREHT);
    expect(await sGet("state:antraege", [])).toEqual([]);
  });

  it("ein Doppel in deutscher Schreibweise trifft dieselbe Überschneidungsregel (S36)", async () => {
    await eintragen("2026-09-21", "2026-09-25");
    await expect(eintragen("23.09.2026", "24.09.2026")).rejects.toThrow();
    expect(await sGet("state:antraege", [])).toHaveLength(1);
  });
});

describe("audit zeitbefund ④ · tagIsoAus", () => {
  it("deutsch → ISO ; ISO und Zeitstempel bleiben ; leer bleibt leer", () => {
    expect(tagIsoAus("21.09.2026")).toBe("2026-09-21");
    expect(tagIsoAus(" 1.2.2027 ")).toBe("2027-02-01");
    expect(tagIsoAus("2026-09-21")).toBe("2026-09-21");
    expect(tagIsoAus("2026-09-21T08:00:00.000Z")).toBe("2026-09-21");
    expect(tagIsoAus("")).toBe("");
    expect(tagIsoAus(null)).toBe("");
  });
});
