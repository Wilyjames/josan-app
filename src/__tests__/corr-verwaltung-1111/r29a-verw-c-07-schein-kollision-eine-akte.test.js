// ============================================================
//  PR-verw-c-07 (M2.p-verw-c, 11.11.2026 ; repris par M1.r29a) — Verwaltung › Personal ›
//  Dokument/Schein neuf, collision sur le registre (state:verwaltung).
//    ① A dépose un Schein : sSet(state:personalakte) passe (id neuf `uid()`).  ② B écrit state:verwaltung : collision.
//    ③ Rejeu (`mitWiederholung`) : la clef `clientRequestId` n'est cherchée que dans `S.maDokumente` → un NOUVEL id.
//    Obtenu : 1 document au registre, 2 entrées dans state:personalakte.dokumente ; l'orpheline garde
//    dateiId, fname et notiz. Attendu : 1 entrée.
//  Correction : l'id d'une création se dérive de `clientRequestId` — le rejeu réécrit la MÊME entrée.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";

const kollision = vi.hoisted(() => ({ einmal: null }));
vi.mock("../../lib/storage.js", async (original) => {
  const m = await original();
  return { ...m, async sSet(key, ...rest) {   // l'autre poste a écrit cette clé : UNE collision, puis le magasin répond
    if (kollision.einmal && key === kollision.einmal) { kollision.einmal = null; const k = new Error("Kollision (veraltet): " + key); k.kollision = true; throw k; }
    return m.sSet(key, ...rest); } };
});
const { MEM, setDemo } = await import("../../lib/storage.js");
const { verwaltungRepository, VERWALTUNG_KEY, PERSONALAKTE_KEY } = await import("../../modules/verwaltung/repository.js");

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; kollision.einmal = null; setDemo(true); });

describe("PR-verw-c-07 · Schein neuf, collision sur le registre", () => {
  it("un seul document = une seule entrée dans la Personalakte", async () => {
    const t = await verwaltungRepository.dokumentTypSpeichern({ name: "SiPo-Schein", kategorie: "schein" });
    kollision.einmal = VERWALTUNG_KEY;
    await verwaltungRepository.dokumentSpeichern({ mitarbeiterId: "m1", typId: t.id, ablaufAm: "2027-12-31", dateiId: "f-1", fname: "schein.pdf", notiz: "vertraulich", clientRequestId: "ruf-1" });
    expect(kollision.einmal, "témoin : la collision a bien eu lieu").toBe(null);
    const register = (await verwaltungRepository.uebersicht()).maDokumente.length;
    const akte = Object.keys(MEM[PERSONALAKTE_KEY].dokumente).length;
    expect({ register, akte }, "mesuré aujourd'hui : register 1, akte 2").toEqual({ register: 1, akte: 1 });
  });
});
