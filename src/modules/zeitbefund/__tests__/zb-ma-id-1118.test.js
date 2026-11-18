// ============================================================
//  LOHN 18.11.2026 · ticket ma_id — l'APP pose person.maId sur une entrée de state:zeitbefunde (lohn:zb_ma_id_1118, AUS).
//  Écriture réelle (zeitbefundRepository.qualifizieren → zusatzSchreiben), monde démo en mémoire. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

vi.mock("../../notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository, sende: async (n) => n, zurueckziehen: async () => {} } };
});

const { MEM, setDemo, setGlobalDemo, sGet } = await import("../../../lib/storage.js");
const { setVerlaufAkteur } = await import("../../../lib/verlauf.js");
const { setSchreibRechteAktuell } = await import("../../../lib/roles.js");
const { emptyBlock, packWeek } = await import("../../../lib/woche.js");
const { zeitbefundRepository } = await import("../repository.js");
const { zeitbefundId } = await import("../logic.js");
const { zbMaIdSetzen, zbMaIdAusZelle } = await import("../zbMaId.js");

const TAG = "09.11-15.11.26";
const ORT = { weekTag: TAG, bi: 0, d: 1, pi: 0 };
const NAME = "Testperson Fiktiv", ANDERER = "Andere Fiktiv";
const FALL = (person = { name: NAME }) => ({ sid: "S-M", tag: "2026-11-10", person, ort: ORT });
const el = (person) => zeitbefundRepository.qualifizieren({ ...FALL(person), status: "abwesend", grund: "krank", akteur: "Einsatzleitung (erfunden)", rolle: "einsatzleiter" });
function woche(zelle) {
  const b0 = emptyBlock();
  b0.pers = [{ perDay: Array(7).fill(null).map((_, d) => (d === 1 ? { funktion: "100 SI", gemeldet: "", abgerechnet: "", auto: "", ...zelle } : { funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) }];
  return packWeek({ tag: TAG, monday: new Date(2026, 10, 9).toISOString(), blocks: [b0] });
}
const eintrag = async (person = { name: NAME }) => ((await sGet("state:zeitbefunde", {})) || {})[zeitbefundId(FALL(person))];

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  setVerlaufAkteur({ name: "Einsatzleitung (erfunden)", drole: "einsatzleiter" });
  setSchreibRechteAktuell(null);
});
afterEach(() => { zbMaIdSetzen(null); setVerlaufAkteur(null); setSchreibRechteAktuell(null); });

describe("ticket ma_id · l'app remplit person.maId (lohn:zb_ma_id_1118)", () => {
  it("AUS (aujourd'hui) : l'entrée s'écrit sans maId, même si la cellule en porte un", async () => {
    zbMaIdSetzen(false);
    MEM["plan:week:" + TAG] = woche({ gemeldet: NAME, maId: "ma-erfunden-1" });
    await el();
    expect((await eintrag()).person).toEqual({ name: NAME, maId: null });
  });
  it("EIN : le maId de la personne EFFECTIVE de la cellule, si c'est le même nom", async () => {
    zbMaIdSetzen(true);
    MEM["plan:week:" + TAG] = woche({ gemeldet: NAME, maId: "ma-erfunden-1" });
    await el();
    expect((await eintrag()).person).toEqual({ name: NAME, maId: "ma-erfunden-1" });
  });
  it("EIN : abgerechnet prime — son abMaId, s'il porte le nom de l'entrée", async () => {
    zbMaIdSetzen(true);
    MEM["plan:week:" + TAG] = woche({ gemeldet: ANDERER, maId: "ma-erfunden-2", abgerechnet: NAME, abMaId: "ma-erfunden-1" });
    await el();
    expect((await eintrag()).person.maId).toBe("ma-erfunden-1");
  });
  it("EIN : le doute n'invente rien — autre nom, cellule sans maId, semaine absente → maId null", async () => {
    zbMaIdSetzen(true);
    for (const zelle of [{ gemeldet: ANDERER, maId: "ma-erfunden-2" }, { gemeldet: NAME }, { gemeldet: ANDERER, maId: "ma-erfunden-2", abgerechnet: "", abMaId: "" }]) {
      for (const k of Object.keys(MEM)) delete MEM[k];
      MEM["plan:week:" + TAG] = woche(zelle);
      await el();
      expect((await eintrag()).person.maId, JSON.stringify(zelle)).toBeNull();
    }
    for (const k of Object.keys(MEM)) delete MEM[k];
    await el();
    expect((await eintrag()).person.maId).toBeNull();
  });
  it("EIN : un maId déjà posé n'est jamais remplacé", async () => {
    zbMaIdSetzen(true);
    MEM["plan:week:" + TAG] = woche({ gemeldet: NAME, maId: "ma-erfunden-1" });
    await el({ name: NAME, maId: "ma-schon-da" });
    expect((await eintrag({ name: NAME, maId: "ma-schon-da" })).person.maId).toBe("ma-schon-da");
  });
  it("règle pure : sans ort, sans personne, ou déjà porteur → rien", () => {
    expect(zbMaIdAusZelle({ person: { name: NAME } }, null)).toBe("");
    expect(zbMaIdAusZelle({ ort: ORT }, null)).toBe("");
    expect(zbMaIdAusZelle({ person: { name: NAME, maId: "x" }, ort: ORT }, null)).toBe("");
  });
});
