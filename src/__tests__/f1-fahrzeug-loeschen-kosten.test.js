// AUDIT-KOSTEN F1 — retirer un véhicule (vendu) emporte TOUT son historique de coûts
// (kfzKosten, ereignisse, versicherungen) : la rentabilité des mois passés, clos compris, baisse.
import { describe, it, expect, beforeEach, vi, afterEach } from "vitest";
import { MEM, setDemo, setGlobalDemo, sSet, sGet } from "../lib/storage.js";
import { fuhrparkRepository, FUHRPARK_KEY } from "../modules/fuhrpark/repository.js";
import { abschlussRepository } from "../modules/abschluss/repository.js";
import { kostenAusFuhrpark } from "../modules/statistik/hooks.js";
import { kostenAusEreignissen } from "../modules/statistik/sammler.js";

const RECHT = { rolle: "fuhrpark" };
const summe = async () => { const fp = await sGet(FUHRPARK_KEY, {});
  return [...kostenAusFuhrpark(fp), ...kostenAusEreignissen(fp)].reduce((s, p) => s + p.betrag, 0); };
beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  await sSet(FUHRPARK_KEY, { fahrzeuge: [{ id: "fz-1", kennzeichen: "XX-1", typ: "auto" }],
    zuordnungen: [], protokolle: [], dokumente: [], fahrzeugAnfragen: [], einstellungen: {},
    ereignisse: [{ id: "e1", fahrzeugId: "fz-1", typ: "panne", datum: "2026-01-10", kosten: 800 }],
    kfzKosten: [{ id: "k1", art: "leasing", fahrzeugId: "fz-1", betrag: 400, datum: "2026-01-02" }],
    versicherungen: [] });
  vi.spyOn(abschlussRepository, "istGeschlossen").mockImplementation(async (m) => m === "2026-01");
});
afterEach(() => vi.restoreAllMocks());

describe("F1 Fahrzeug löschen × Kostenhistorie", () => {
  it("vendre/retirer le véhicule en novembre ne doit pas effacer les 1 200 € de janvier (mois clos)", async () => {
    expect(await summe()).toBe(1200);
    try { await fuhrparkRepository.loeschen("fz-1", "Audit", { ...RECHT, grund: "verkauft" }); } catch { /* un refus est acceptable */ }
    expect(await summe(), "ROUGE : les coûts de janvier ont disparu de la Statistik").toBe(1200);
  });
});
