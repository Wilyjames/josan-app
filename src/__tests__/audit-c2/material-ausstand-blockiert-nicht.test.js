// ============================================================
//  AUDIT A2 (30.11.2026) · soupçon 6b — material/rueckgabeTuer.js#ausstehendeSenden :
//  une erreur du serveur hors ENDGUELTIG (par ex. P0001 propre à UNE Rückgabe) faisait `break` —
//  la première Rückgabe de la liste bloquait toutes les suivantes, à chaque passage, pour toujours.
//  Elle est maintenant SAUTÉE (elle reste dans la liste, rien n'est perdu) et la boucle continue.
//  Un réseau absent ({ netz }) ou une porte absente ({ fehlt }) arrête toujours le tour.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const LS = new Map();
beforeEach(() => {
  LS.clear();
  vi.stubGlobal("localStorage", { getItem: (k) => (LS.has(k) ? LS.get(k) : null), setItem: (k, v) => LS.set(k, String(v)), removeItem: (k) => LS.delete(k) });
});
afterEach(() => { vi.unstubAllGlobals(); });

const T = await import("../../modules/material/rueckgabeTuer.js");
const rg = (id) => ({ id, ausgabeId: "a-" + id, posten: [{ artikel: "Funkgerät", menge: 1 }] });
const fehler = (code) => Object.assign(new Error("Rückgabe " + code), { code });

describe("Material · Ausstand : une Rückgabe en erreur ne bloque plus les suivantes", () => {
  it("erreur non endgültig sur la 1re → sautée, la 2e et la 3e partent ; la 1re reste à renvoyer", async () => {
    for (const id of ["r1", "r2", "r3"]) expect(T.ausstehendMerken(rg(id))).toBe(true);
    const senden = vi.fn(async ({ rueckgabe }) => { if (rueckgabe.id === "r1") throw fehler("P0001"); return { gesendet: true }; });
    const r = await T.ausstehendeSenden({ senden });
    expect(senden.mock.calls.map((c) => c[0].rueckgabe.id)).toEqual(["r1", "r2", "r3"]);
    expect(r).toEqual({ gesendet: 2, offen: 1, abgelehnt: 0 });
    expect(T.ausstehendeRueckgaben().map((x) => x.id)).toEqual(["r1"]);
  });

  it("le réseau qui tombe ({ netz }) arrête toujours le tour : rien n'est tenté après", async () => {
    for (const id of ["r1", "r2"]) T.ausstehendMerken(rg(id));
    const senden = vi.fn(async () => ({ netz: true }));
    const r = await T.ausstehendeSenden({ senden });
    expect(senden).toHaveBeenCalledTimes(1);
    expect(r).toEqual({ gesendet: 0, offen: 2, abgelehnt: 0 });
  });

  it("un refus endgültig reste noté abgelehnt, et la suite part", async () => {
    for (const id of ["r1", "r2"]) T.ausstehendMerken(rg(id));
    const senden = vi.fn(async ({ rueckgabe }) => { if (rueckgabe.id === "r1") throw fehler("42501"); return { gesendet: true }; });
    const r = await T.ausstehendeSenden({ senden });
    expect(r).toEqual({ gesendet: 1, offen: 0, abgelehnt: 1 });
  });
});
