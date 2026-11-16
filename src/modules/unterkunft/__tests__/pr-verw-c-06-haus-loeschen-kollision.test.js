// PR-verw-c-06 (M2.p-verw-c, haute) — maison supprimée, Zuordnung orpheline après
// collision. Repris du banc rouge m2/p-verw-c-1111 @a785372c31
// (src/__tests__/profils-1111/verw-c-06-07-kollision-zweite-taste.rouge.test.js,
// bloc PR-verw-c-06) ; mesuré avant : haeuser 0, zuordnungen 1, geste « false ».
// Règle : la liste des maisons (la clé qui porte la garde) s'écrit en dernier.
// DONNÉES ERFUNDEN.
import { describe, it, expect, beforeEach, vi } from "vitest";

const kollision = vi.hoisted(() => ({ einmal: null }));
vi.mock("../../../lib/storage.js", async (original) => {
  const m = await original();
  return { ...m, async sSet(key, ...rest) {
    if (kollision.einmal && key === kollision.einmal) { kollision.einmal = null; const k = new Error("Kollision (veraltet): " + key); k.kollision = true; throw k; }
    return m.sSet(key, ...rest); } };
});
const { MEM, setDemo } = await import("../../../lib/storage.js");
const { unterkunftRepository, unterkunftZuordnungRepository, UNTERKUNFT_ZUORDNUNG_KEY, UNTERKUNFT_KEY } = await import("../repository.js");

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; kollision.einmal = null; setDemo(true); });

const aufbau = async () => {
  const u = await unterkunftRepository.anlegen({ name: "Haus Nord", adresse: "Bahnhofstr. 1, 30159 Hannover", plaetze: 4, kostenMonat: 1200, baustelle: "BS-Nord" }, "U");
  await unterkunftZuordnungRepository.anlegen({ unterkunftId: u.id, baustelle: "BS-Nord", von: "2026-06-01", bis: "2026-12-31", geplant: 3, tatsaechlich: 3 }, "U");
  return u;
};
const zaehlen = async (id) => ({
  haeuser: (await unterkunftRepository.liste()).filter((h) => h.id === id).length,
  zuordnungen: (await unterkunftZuordnungRepository.liste()).filter((z) => z.unterkunftId === id).length });

describe("PR-verw-c-06 · maison supprimée, collision sur une des deux clés", () => {
  it("collision sur les Zuordnungen : la Zuordnung de la maison supprimée ne reste pas orpheline", async () => {
    const u = await aufbau();
    kollision.einmal = UNTERKUNFT_ZUORDNUNG_KEY;
    await unterkunftRepository.loeschen(u.id, "U", "Vertrag beendet").catch(() => {});
    expect(kollision.einmal, "témoin : la collision a bien eu lieu").toBe(null);
    const n = await zaehlen(u.id);
    expect(n, "mesuré avant : haeuser 0, zuordnungen 1").toSatisfy((x) => x.haeuser === x.zuordnungen);
  });
  it("collision sur la liste des maisons : jamais une maison partie en laissant sa Zuordnung", async () => {
    const u = await aufbau();
    kollision.einmal = UNTERKUNFT_KEY;
    await unterkunftRepository.loeschen(u.id, "U", "Vertrag beendet").catch(() => {});
    expect(kollision.einmal).toBe(null);
    const n = await zaehlen(u.id);
    expect(n.haeuser === 0 && n.zuordnungen > 0, "orpheline").toBe(false);
  });
  it("témoin sans collision : tout part et le geste rend true", async () => {
    const u = await aufbau();
    expect(await unterkunftRepository.loeschen(u.id, "U", "Vertrag beendet")).toBe(true);
    expect(await zaehlen(u.id)).toEqual({ haeuser: 0, zuordnungen: 0 });
  });
});
