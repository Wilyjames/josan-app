// AUDIT-KOSTEN K12 — bewegungBuchen reçoit une clef d'envoi (clientRequestId) : le même
// geste rejoué après 10 s rend la sortie déjà posée, au lieu d'en poser une 2e.
// Sans clef, deux sorties identiques à 11 s d'écart restent deux gestes réels.
import { describe, it, expect, beforeEach, vi, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo, setGlobalDemo, sSet, sGet } from "../../lib/storage.js";
import { materialRepository as M } from "../../modules/material/repository.js";
import { kostenAusMaterial } from "../../modules/statistik/sammler.js";

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); setGlobalDemo(false);
  await sSet("state:material", { inventar: [{ id: "a1", name: "Leitkegel", einheit: "Stück", bestand: 15, preis: 14 }], bewegungen: [] });
});
afterEach(() => vi.restoreAllMocks());
const geste = { artikelId: "a1", typ: "ausgabe", baustelle: "BS-A", menge: 10, wer: "Lager", empfaenger: "Test Fahrer" };
const sorties = async () => { const S = await sGet("state:material", {}); return { n: S.bewegungen.filter((b) => b.typ === "ausgabe").length, kosten: kostenAusMaterial(S).reduce((s, p) => s + p.betrag, 0) }; };
const plus11s = () => { const t = Date.now(); vi.spyOn(Date, "now").mockReturnValue(t + 11000); };

describe("K12 clef d'envoi de la sortie Material", () => {
  it("même clef rejouée à +11 s : une seule sortie, la même rendue, même si le stock ne suffirait plus", async () => {
    const a = await M.bewegungBuchen({ ...geste, clientRequestId: "ruf-1" });
    plus11s();
    const b = await M.bewegungBuchen({ ...geste, clientRequestId: "ruf-1" });
    expect(b.id).toBe(a.id);
    expect(await sorties()).toEqual({ n: 1, kosten: 140 });
  });
  it("clefs différentes : deux gestes réels, deux sorties (le stock juge le second)", async () => {
    await M.bewegungBuchen({ ...geste, menge: 5, clientRequestId: "ruf-1" });
    plus11s();
    await M.bewegungBuchen({ ...geste, menge: 5, clientRequestId: "ruf-2" });
    expect((await sorties()).n).toBe(2);
  });
  it("l'écran de sortie envoie sa clef et la garde pour un renvoi du même geste", () => {
    const src = readFileSync(new URL("../../modules/material/components/MaterialAktionSheet.jsx", import.meta.url), "utf8");
    expect(src).toMatch(/clientRequestId:\s*rufRef\.current\.id/);
    expect(src).toMatch(/rufRef\.current\.sig !== sig/);
  });
});
