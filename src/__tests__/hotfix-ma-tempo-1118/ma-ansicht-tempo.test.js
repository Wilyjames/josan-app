// ============================================================
//  HOTFIX 18.11.2026 — LENTEUR DE LA MA-ANSICHT (prod f42bf423ec).
//  ① josan_rueckmeldung_lesen refusé (403/42501) : retenu, plus redemandé à
//    chaque retour sur Heute ; un échec réseau ne pose aucun loquet.
//  ② schulungen : un id Stammdaten (non-uuid) ne part plus au serveur (400).
//  ③ useGeschlosseneMonate : les mois partent EN PARALLÈLE, même réponse.
//  Monde inventé.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import { readFileSync } from "node:fs";

vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), readFromKarte: () => ({ "josan.lernen": "ein" }) }));

import { lernenLesen, lernenRuheVergessen, LERNEN_RUHE_MS } from "../../modules/assistent/lernenRepository.js";

describe("① lernenLesen — un refus n'est pas redemandé à chaque montage", () => {
  beforeEach(() => lernenRuheVergessen());
  it("403 : un seul appel, puis null sans aller au serveur pendant LERNEN_RUHE_MS", async () => {
    let t = 1_000_000; const rpc = vi.fn(async () => { const e = new Error("permission denied"); e.code = "42501"; throw e; });
    expect(await lernenLesen("mitarbeiter", { rpc, jetzt: () => t })).toBe(null);
    for (let i = 0; i < 5; i++) expect(await lernenLesen("mitarbeiter", { rpc, jetzt: () => t })).toBe(null);
    expect(rpc).toHaveBeenCalledTimes(1);
    t += LERNEN_RUHE_MS + 1; await lernenLesen("mitarbeiter", { rpc, jetzt: () => t });
    expect(rpc).toHaveBeenCalledTimes(2);
  });
  it("échec réseau : aucun loquet, on redemande", async () => {
    const rpc = vi.fn(async () => { throw new Error("Failed to fetch"); });
    await lernenLesen("mitarbeiter", { rpc }); await lernenLesen("mitarbeiter", { rpc });
    expect(rpc).toHaveBeenCalledTimes(2);
  });
  it("réponse lisible : rendue telle quelle, à chaque appel", async () => {
    const rpc = vi.fn(async () => [{ familie: "a", nein: 1 }]);
    expect(await lernenLesen("mitarbeiter", { rpc })).toEqual([{ familie: "a", nein: 1 }]);
    await lernenLesen("mitarbeiter", { rpc }); expect(rpc).toHaveBeenCalledTimes(2);
  });
});

const S = (f) => readFileSync(new URL(`../../${f}`, import.meta.url), "utf8");

describe("② schulungen — pas de filtre uuid avec un id Stammdaten", () => {
  it("la garde précède la requête et rend le magasin (comme après le 400)", () => {
    const src = S("lib/eigene-unterweisungen.js");
    expect(src).toMatch(/if \(nurEigene && !UUID_FORM\.test\(String\(maId \|\| ""\)\)\) return r;/);
    expect(src.indexOf("!UUID_FORM.test")).toBeLessThan(src.indexOf('.from("schulungen")'));
    const re = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    expect(re.test("pn1accl")).toBe(false); expect(re.test("0b3c9a52-2f7e-4d1a-9a55-1f2e3d4c5b6a")).toBe(true);
  });
});

describe("③ useGeschlosseneMonate — en parallèle", () => {
  it("plus de await dans une boucle for ; Promise.all sur les mois", () => {
    const src = S("modules/ln/lnMonatSperre.js");
    const hook = src.slice(src.indexOf("export function useGeschlosseneMonate"));
    expect(hook).toContain("Promise.all(monate.map(");
    expect(hook.slice(0, hook.indexOf("return zu;"))).not.toMatch(/for \(const m of[^\n]*\)\s*\{\s*\n\s*try \{ stand\[m\] = !!\(await/);
  });
});
