// ============================================================
//  R3.3 · PERF P2 (27.10.2026) — DEUX ÉCRANS QUI TENTAIENT ENCORE UNE
//  ÉCRITURE DE FOND CHEZ LE LECTEUR.
//  Rundgang de la banque (16 rôles, deux passes, rechargement entre les
//  deux) : chaque ouverture de « Rentabilität je Baustelle » (qm, teamleiter,
//  projektmanager) et de « Urlaub » (qm) écrivait `state:eventlog` — une
//  ligne « zugriff_verweigert » :
//    kosten.hinterlegen               (dépôt de l'agrégat de paie, StatistikBereich)
//    verwaltung.uebertragVerfallBuchen (fin du report de congé, VerwaltungBereich)
//  Même règle que W4 (`still`) : sans le droit, le geste de fond ne se tente
//  pas, sans trace ; avec le droit, il part comme avant.
//  ROUGE SANS LE CORRECTIF : la garde pleine écrit la ligne (spur.n = 1).
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";

const spur = { porten: [] };
vi.mock("../../lib/verlauf.js", async (orig) => {
  const echt = await orig();
  return { ...echt, zugriffVerweigert: (x) => { spur.porten.push(x && x.porte); return null; } };
});

const { MEM, setDemo } = await import("../../lib/storage.js");
const { setVerlaufAkteur } = await import("../../lib/verlauf.js");
const { setSchreibRechteAktuell } = await import("../../lib/roles.js");
const { lohnkostenRepository, lohnkostenAblegen } = await import("../../modules/statistik/lohnkosten.js");
const { verwaltungRepository } = await import("../../modules/verwaltung/repository.js");

const als = (drole) => setVerlaufAkteur({ name: "Test " + drole, drole });

beforeEach(() => {
  setDemo(true);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  setSchreibRechteAktuell(null);
  spur.porten = [];
});

describe("R3.3 P2 · Rentabilität und Urlaub öffnen ohne Refus", () => {
  it("① kosten.hinterlegen : le lecteur ne tente rien, sans trace", async () => {
    for (const d of ["qm", "teamleiter", "projektmanager"]) {
      als(d);
      expect(await lohnkostenRepository.hinterlegen("2026-10", { zeilen: [] }), d).toEqual({ gesetzt: false, still: true });
    }
    expect(spur.porten).toEqual([]);
  });

  it("①bis lohnkostenAblegen (Etappe 2) : l'écran garde son mot — le motif — sans ligne au Verlauf", async () => {
    als("qm");
    const r = await lohnkostenAblegen("2026-10", { zeilen: [] });
    expect(r.geschrieben).toBe(false);
    expect(r.fehler).toMatch(/Keine Berechtigung/);
    expect(spur.porten).toEqual([]);
  });

  it("② verwaltung.uebertragVerfallBuchen : idem", async () => {
    als("qm");
    expect(await verwaltungRepository.uebertragVerfallBuchen({ jahr: 2026, betroffene: [], akteur: "System" }))
      .toEqual({ gesetzt: false, still: true });
    expect(spur.porten).toEqual([]);
  });

  it("③ avec le droit, le geste part comme avant", async () => {
    als("master");
    const r = await lohnkostenRepository.hinterlegen("2026-10", { zeilen: [] });
    expect(r && r.still).not.toBe(true);
    const v = await verwaltungRepository.uebertragVerfallBuchen({ jahr: 2026, betroffene: [], akteur: "System" });
    expect(v && v.still).not.toBe(true);
    expect(spur.porten).toEqual([]);
  });
});
