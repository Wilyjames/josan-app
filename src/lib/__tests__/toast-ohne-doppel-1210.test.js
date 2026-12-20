// M3 · 10.12.2026 — ui:toast_ohne_doppel_1210 : un même message (texte + type) ne s'empile plus.
import { describe, it, expect } from "vitest";
import { toastHinzu, TOAST_OHNE_DOPPEL_SCHALTER } from "../toastOhneDoppel.js";

const M = "Der Plan ist noch nicht gespeichert — es wurde nichts gesendet.";
describe("ui:toast_ohne_doppel_1210", () => {
  it("le nom de la clé", () => { expect(TOAST_OHNE_DOPPEL_SCHALTER).toBe("ui:toast_ohne_doppel_1210"); });
  it("AUS : la pile d'avant (14 clics = 14 toasts)", () => {
    let t = [];
    for (let i = 0; i < 14; i++) t = toastHinzu(t, { id: i, msg: M, type: "err" }, false);
    expect(t).toHaveLength(14);
  });
  it("AN : 14 clics = 1 toast, le premier reste", () => {
    let t = [];
    for (let i = 0; i < 14; i++) t = toastHinzu(t, { id: i, msg: M, type: "err" }, true);
    expect(t).toHaveLength(1);
    expect(t[0].id).toBe(0);
  });
  it("AN : un autre texte ou un autre type s'ajoute", () => {
    let t = toastHinzu([], { id: 1, msg: M, type: "err" }, true);
    t = toastHinzu(t, { id: 2, msg: M, type: "warn" }, true);
    t = toastHinzu(t, { id: 3, msg: "Gespeichert", type: "ok" }, true);
    expect(t.map((x) => x.id)).toEqual([1, 2, 3]);
  });
  it("AN : après expiration du premier, le même message revient", () => {
    let t = toastHinzu([], { id: 1, msg: M, type: "err" }, true);
    t = t.filter((x) => x.id !== 1);
    t = toastHinzu(t, { id: 2, msg: M, type: "err" }, true);
    expect(t.map((x) => x.id)).toEqual([2]);
  });
  it("un nœud (non-texte) n'est jamais fusionné", () => {
    const n = { type: "span" };
    let t = toastHinzu([], { id: 1, msg: n, type: "ok" }, true);
    t = toastHinzu(t, { id: 2, msg: n, type: "ok" }, true);
    expect(t).toHaveLength(2);
  });
});
