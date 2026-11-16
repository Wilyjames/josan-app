// ============================================================
//  AUDIT DU DOMAINE zeitbefund · 11.11.2026 — ③ LE MOTIF APPARTIENT À
//  L'ABSENCE.
//
//  MESURÉ AVANT (rouge sur ee22ef58b5). La ligne de la Zeiterfassung garde le
//  motif tapé dans son champ et le repasse à chaque choix de la liste. Un homme
//  « abwesend · krank » remis « anwesend » s'écrivait donc
//      { st: "anwesend", grund: "krank" }
//  et le lendemain matin, quand le Sakra le signalait absent, `melden`
//  RECONDUISAIT ce motif (« le motif survit à la Meldung ») : l'absence neuve
//  naissait déjà qualifiée « krank », sans que personne ne l'ait dit — plus de
//  « Abwesend ohne Befund », plus rien à trancher pour l'Einsatzleitung. C'est
//  ce motif-là qui distingue l'homme qu'on plaint de celui qu'on sanctionne.
//
//  CE QUI NE BOUGE PAS (KONF2 ④, 05.09) : le motif d'une ABSENCE déjà
//  qualifiée survit toujours au pointage du Sakra tant que l'homme reste absent.
//  MONDE INVENTÉ.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

vi.mock("../../notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async (n) => n, zurueckziehen: async () => {} } };
});

const { MEM, setDemo, setGlobalDemo, sGet, sSet } = await import("../../../lib/storage.js");
const { setVerlaufAkteur } = await import("../../../lib/verlauf.js");
const { setSchreibRechteAktuell } = await import("../../../lib/roles.js");
const { zeitbefundRepository } = await import("../repository.js");
const { zeitbefundFuerEinsatz, eKey } = await import("../adapter.js");
const { wasFehlt } = await import("../logic.js");

const TAG = "09.11-15.11.26";
const ORT = { weekTag: TAG, bi: 0, d: 1, pi: 0 };
const K = eKey(TAG, 0, 1, 0);
const NAME = "Testperson Fiktiv";
const FALL = { sid: "S-G", tag: "2026-11-10", person: { name: NAME }, ort: ORT };
const el = (status, grund) => zeitbefundRepository.qualifizieren({ ...FALL, status, grund, akteur: "Einsatzleitung (erfunden)", rolle: "einsatzleiter" });
const sakra = (status) => zeitbefundRepository.melden({ ...FALL, status, melderTeam: "OT-PRÜFSTAND", schichtTeam: "OT-PRÜFSTAND",
  heute: "2026-11-10", melder: "Sakra (erfunden)", rolle: "einsatzleiter" });
const zelle = async () => (await sGet("state:anwesen", {}))[K];
const befund = async () => zeitbefundFuerEinsatz({ name: NAME, block: 0, tag: 1, pi: 0, von: "07:00", bis: "15:00", net: 450 },
  { weekTag: TAG, sid: "S-G", tagIso: "2026-11-10", anwesen: await sGet("state:anwesen", {}) });

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  setVerlaufAkteur({ name: "Einsatzleitung (erfunden)", drole: "einsatzleiter" });
  setSchreibRechteAktuell(null);
});
afterEach(() => { setVerlaufAkteur(null); setSchreibRechteAktuell(null); });

describe("audit zeitbefund ③ · « anwesend » trägt keinen Abwesenheitsgrund", () => {
  it("abwesend · krank → anwesend (der Schirm reicht den alten Grund mit) : die Zelle hat keinen Grund mehr", async () => {
    await el("abwesend", "krank");
    expect(await zelle()).toMatchObject({ st: "abwesend", grund: "krank" });
    const r = await el("anwesend", "krank");
    expect(r).toMatchObject({ status: "anwesend", grund: null });
    const z = await zelle();
    expect(z.st).toBe("anwesend");
    expect("grund" in z).toBe(false);
  });

  it("die nächste Meldung des Sakra ist NICHT schon qualifiziert (vorher : « krank » kam zurück)", async () => {
    await el("abwesend", "krank");
    await el("anwesend", "krank");
    const r = await sakra("abwesend");
    expect(r.grund).toBeNull();
    expect((await zelle()).grund).toBeUndefined();
    expect(wasFehlt(await befund())).toContain("abwesenheitsgrund");
  });

  it("Altbestand { anwesend, grund } : auch daraus qualifiziert sich keine neue Abwesenheit", async () => {
    await sSet("state:anwesen", { [K]: { st: "anwesend", grund: "krank", ts: "2026-11-09T06:00:00.000Z", name: NAME } });
    const r = await sakra("abwesend");
    expect(r.grund).toBeNull();
    expect((await zelle()).grund).toBeUndefined();
  });

  it("derselbe Klick « anwesend » auf einer Altzelle mit Grund räumt sie einmal auf, der zweite schreibt nichts", async () => {
    await sSet("state:anwesen", { [K]: { st: "anwesend", grund: "krank", ts: "2026-11-09T06:00:00.000Z", name: NAME } });
    const erster = await el("anwesend", "krank");
    expect(erster.schon).toBeUndefined();
    expect("grund" in (await zelle())).toBe(false);
    const zweiter = await el("anwesend", "krank");
    expect(zweiter.schon).toBe(true);
  });
});

describe("audit zeitbefund ③ · was bleibt (KONF2 ④, Entscheidung 38)", () => {
  it("der Grund einer qualifizierten ABWESENHEIT überlebt die Meldung des Sakra", async () => {
    await el("abwesend", "krank");
    const r = await sakra("abwesend");
    expect(r.grund).toBe("krank");
    expect(await zelle()).toMatchObject({ st: "abwesend", grund: "krank" });
  });
  it("abwesend ohne Grund bleibt verweigert ; abwesend mit Grund wird geschrieben", async () => {
    await expect(el("abwesend", "")).rejects.toThrow("Grund ist Pflicht");
    await el("abwesend", "unentschuldigt");
    expect(await zelle()).toMatchObject({ st: "abwesend", grund: "unentschuldigt" });
  });
  it("meldet der Sakra « anwesend », fällt der Grund wie bisher", async () => {
    await el("abwesend", "krank");
    await sakra("anwesend");
    expect("grund" in (await zelle())).toBe(false);
  });
});
