// Lot 6d : la cloche « Ersatz jetzt entscheiden » se retire seule quand la case n'est plus tenue par la personne absente.
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { erledigteGlocken, glockenRaeumen, raeumenStarten, _bancRaeumenLeeren, RAEUM_MS } from "../glockeWeg.js";

const W = [{ tag: "KW 52", z: { "0:2:1": "weg", "0:3:1": "neu", "0:4:1": "" } }], zelle = (w, o) => w.z[`${o.block}:${o.tag}:${o.pi}`];
const g = (tag, o = {}) => ({ id: `ersatz-eilt:KW 52:0:${tag}:1`, typ: "ersatz_eilt", weg: "weg", ...o });
beforeEach(() => { vi.useFakeTimers(); _bancRaeumenLeeren(); }); afterEach(() => { _bancRaeumenLeeren(); vi.useRealTimers(); });

describe("glockeWeg", () => {
  it("encore absent : reste ; remplacé, case vide ou disparue : retirée", () => {
    expect(erledigteGlocken([g(2), g(3), g(4), g(5)], W, zelle)).toEqual([3, 4, 5].map((t) => g(t).id));
  });
  it("dans le doute, elle reste : semaine pas chargée, personne inconnue, autre cloche, déjà retirée", () => {
    expect(erledigteGlocken([g(3, { id: "ersatz-eilt:KW 53:0:3:1" }), g(3, { weg: "" }), g(3, { typ: "anderes" }), g(3, { id: "x" }), g(3, { zurueckgezogenAm: "2026-12-24" }), null], W, zelle)).toEqual([]);
    expect(erledigteGlocken(null, null, zelle)).toEqual([]);
  });
  it("retirée une seule fois ; après une panne, elle est retentée", async () => {
    const weg = vi.fn().mockRejectedValueOnce(new Error("weg")).mockResolvedValue(1), teile = async () => ({ liste: () => [g(3)], zelle, weg });
    await expect(glockenRaeumen(W, { teile })).rejects.toThrow("weg"); expect(await glockenRaeumen(W, { teile })).toEqual([g(3).id]); expect(await glockenRaeumen(W, { teile })).toEqual([]); expect(weg).toHaveBeenCalledTimes(2);
  });
  it("« Rückgängig », la cloche revient, puis de nouveau remplacé : elle se retire encore", async () => {
    let l = [g(3)], w = W; const weg = vi.fn(async () => {}), teile = async () => ({ liste: () => l, zelle, weg }), los = () => glockenRaeumen(w, { teile });
    expect(await los()).toHaveLength(1); w = [{ tag: "KW 52", z: { "0:3:1": "weg" } }]; expect(await los()).toEqual([]); w = W; expect(await los()).toHaveLength(1);
    l = [g(3, { zurueckgezogenAm: "x" })]; expect(await los()).toEqual([]); l = [g(3)]; expect(await los()).toHaveLength(1); expect(weg).toHaveBeenCalledTimes(3);
  });
  it("la minuterie s'arrête quand la coque ne prête plus son plan", async () => {
    let w = W; const weg = vi.fn(async () => {}), teile = async () => ({ liste: () => [g(3)], zelle, weg }); raeumenStarten(() => w, { teile }); raeumenStarten(() => w, { teile }); expect(vi.getTimerCount()).toBe(1);
    await vi.advanceTimersByTimeAsync(RAEUM_MS); expect(weg).toHaveBeenCalledTimes(1); w = null; await vi.advanceTimersByTimeAsync(RAEUM_MS); expect(vi.getTimerCount()).toBe(0);
  });
});
