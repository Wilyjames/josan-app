// AUDIT-KOSTEN K12 — materialRepository.bewegungBuchen (material/repository.js:914-960) n'a pas de
// clef d'envoi : la seule garde est « même ligne que la DERNIÈRE, moins de 10 s ». Un envoi rejoué
// après 10 s (réseau lent, renvoi après erreur réseau alors que la 1re écriture a passé) pose une
// 2e sortie → stock et coût chantier doublés.
import { describe, it, expect, beforeEach, vi, afterEach } from "vitest";
import { MEM, setDemo, setGlobalDemo, sSet, sGet } from "../lib/storage.js";
import { materialRepository } from "../modules/material/repository.js";
import { kostenAusMaterial } from "../modules/statistik/sammler.js";

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); setGlobalDemo(false);
  await sSet("state:material", { inventar: [{ id: "a1", name: "Leitkegel", einheit: "Stück", bestand: 50, preis: 14 }], bewegungen: [] });
});
afterEach(() => vi.restoreAllMocks());

describe("K12 sortie rejouée", () => {
  it("le même geste rejoué 11 s plus tard ne crée pas une 2e sortie", async () => {
    const geste = { artikelId: "a1", typ: "ausgabe", baustelle: "BS-A", menge: 10, wer: "Lager", empfaenger: "Test Fahrer" };
    await materialRepository.bewegungBuchen(geste);
    const t = Date.now();
    vi.spyOn(Date, "now").mockReturnValue(t + 11000);
    let fehler = null;
    try { await materialRepository.bewegungBuchen(geste); } catch (e) { fehler = e.message; }
    const S = await sGet("state:material", {});
    const n = (S.bewegungen || []).filter((b) => b.typ === "ausgabe").length;
    const kosten = kostenAusMaterial(S).reduce((s, p) => s + p.betrag, 0);
    expect(n, `ROUGE : ${n} sorties, coût ${kosten} € (2e appel : ${fehler})`).toBe(1);
  });
});
