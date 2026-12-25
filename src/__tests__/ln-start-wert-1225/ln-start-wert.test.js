import { describe, it, expect, vi } from "vitest";
import { readFileSync } from "node:fs";
import { QueryClient } from "@tanstack/react-query";
import { lnStartWertSetzen, LN_ZUSTAND_QK } from "../../lib/lnStartWert1225.js";

const neu = () => new QueryClient({ defaultOptions: { queries: { staleTime: 30_000, retry: false } } });
const WERT = { "a|0|1": { st: "hochgeladen" } };
const lies = (p) => readFileSync(new URL("../../" + p, import.meta.url), "utf8");

describe("state:ln — une seule lecture à l'ouverture", () => {
  it("la valeur d'ouverture sert la requête partagée, sans seconde lecture", async () => {
    const c = neu(), fn = vi.fn(async () => ({}));
    expect(lnStartWertSetzen(c, WERT, true)).toBe(true);
    expect(await c.fetchQuery({ queryKey: ["ln", "state"], queryFn: fn })).toEqual(WERT);
    expect(fn).not.toHaveBeenCalled();
  });
  it("un signal en direct fait relire comme avant", async () => {
    const c = neu(), fn = vi.fn(async () => ({ neu: 1 }));
    lnStartWertSetzen(c, WERT, true);
    await c.invalidateQueries({ queryKey: ["ln"] });
    expect(await c.fetchQuery({ queryKey: ["ln", "state"], queryFn: fn })).toEqual({ neu: 1 });
  });
  it("lecture tombée : rien n'est posé, la requête lit elle-même", async () => {
    const c = neu(), fn = vi.fn(async () => WERT);
    expect(lnStartWertSetzen(c, {}, false)).toBe(false);
    await c.fetchQuery({ queryKey: ["ln", "state"], queryFn: fn });
    expect(fn).toHaveBeenCalledTimes(1);
  });
  it("une valeur déjà là, ou une lecture en route, n'est jamais recouverte", async () => {
    const c = neu(); c.setQueryData(LN_ZUSTAND_QK, { juenger: 1 });
    expect(lnStartWertSetzen(c, WERT, true)).toBe(false);
    expect(c.getQueryData(LN_ZUSTAND_QK)).toEqual({ juenger: 1 });
    const d = neu(); let los; const lauf = d.fetchQuery({ queryKey: LN_ZUSTAND_QK, queryFn: () => new Promise((r) => { los = r; }) });
    await Promise.resolve();
    expect(lnStartWertSetzen(d, WERT, true)).toBe(false);
    los({ gelesen: 1 }); expect(await lauf).toEqual({ gelesen: 1 });
  });
  it("copie : changer l'état de l'app ne change pas la requête", () => {
    const c = neu(), w = structuredClone(WERT); lnStartWertSetzen(c, w, true); w["a|0|1"].st = "x";
    expect(c.getQueryData(LN_ZUSTAND_QK)).toEqual(WERT);
  });
  it("l'app la pose avec la fraîcheur du serveur, et la clef est celle des écrans", () => {
    expect(lies("legacy/App.jsx")).toContain('lnStartWertSetzen(queryClient,vLn,frischGelesen("state:ln"))');
    expect(lies("modules/ln/hooks.js")).toContain('queryKey: ["ln", "state"]');
  });
});
