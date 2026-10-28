// ============================================================
//  R3.4 · 28.10.2026 (perf login, Staging 3.4 Stufe 1, Deploy) —
//  `role_permissions` : LES PAGES PARTENT ENSEMBLE.
//  Staging : deux lectures l'une après l'autre (2676–3022, 3028–3513 ms) — la
//  table dépasse 1000 lignes (max-rows de PostgREST) et la 2e page attendait
//  la 1re : un aller-retour de plus avant le menu.
//   ① 1833 lignes : 2 pages, la 2e part AVANT que la 1re ne réponde
//     (ROUGE SANS LE CORRECTIF : la 2e attendait) ; toutes les lignes lues ;
//   ② 2500 lignes : 3 pages, rien ne manque ; 400 lignes : tout de même 2
//     requêtes (la 2e vide), rien de doublé ;
//   ③ une page en erreur : l'erreur remonte (la table n'est pas posée à moitié).
// ============================================================
import { describe, it, expect, vi } from "vitest";

function faux(n, { kaputt = false } = {}) {
  const zeilen = Array.from({ length: n }, (_, i) => ({ rolle: "administrator", permission: "p." + String(i).padStart(5, "0") }));
  const log = { gestartet: [], offen: 0, maxOffen: 0 };
  const supabase = { from: () => ({ select: () => ({ order: () => ({ order: () => ({ range: async (a, b) => {
    log.gestartet.push(a); log.offen++; log.maxOffen = Math.max(log.maxOffen, log.offen);
    await new Promise((r) => setTimeout(r, 5)); log.offen--;
    if (kaputt && a > 0) return { data: null, error: { message: "kaputt" } };
    return { data: zeilen.slice(a, b + 1), error: null };
  } }) }) }) }) };
  return { supabase, log };
}

describe("R3.4 · role_permissions : pages en parallèle", () => {
  it("① 1833 lignes : 2 pages, ensemble", async () => {
    vi.resetModules();
    const { rechteLaden } = await import("../rechte.js");
    const { liveRollen } = await import("../rechteSpeicher.js");
    const f = faux(1833);
    await rechteLaden(f.supabase);
    expect(f.log.gestartet).toEqual([0, 1000]);
    expect(f.log.maxOffen, "la 2e page part sans attendre la 1re").toBe(2);
    expect(liveRollen("p.01832")).toEqual(["master"]);
    expect(liveRollen("p.00000")).toEqual(["master"]);
  });

  it("② 2500 et 400 lignes", async () => {
    vi.resetModules();
    const { rechteLaden } = await import("../rechte.js");
    const { liveRollen } = await import("../rechteSpeicher.js");
    const g = faux(2500);
    await rechteLaden(g.supabase);
    expect(g.log.gestartet).toEqual([0, 1000, 2000, 3000]);
    expect(liveRollen("p.02499")).toEqual(["master"]);
    const k = faux(400);
    await rechteLaden(k.supabase);
    expect(k.log.gestartet).toEqual([0, 1000]);
    expect(liveRollen("p.00399")).toEqual(["master"]);
    expect(liveRollen("p.00400")).toBeNull();
  });

  it("③ une page en erreur : l'erreur remonte", async () => {
    vi.resetModules();
    const { rechteLaden } = await import("../rechte.js");
    await expect(rechteLaden(faux(1833, { kaputt: true }).supabase)).rejects.toMatchObject({ message: "kaputt" });
  });
});
