// ============================================================
//  EXT-32 · 28.10.2026 — Audit 26.10 P14 : la lecture complète de la cloche
//  (tables) SANS changement visible (Koordinator #20 6479167889, point 5).
//  Avant : des pages de 1 000 l'une APRÈS l'autre, jusqu'à une page VIDE
//  (1 772 lignes en prod : 3 allers-retours en série, le dernier pour rien).
//  Après : la première page demande aussi le COMPTE exact ; les pages restantes
//  partent ENSEMBLE, à la taille effective de la première (un plafond serveur
//  plus bas que 1 000 reste tenu), et la lecture s'arrête au compte.
//  Sans compte rendu : le chemin d'avant (jusqu'à la page vide).
//   ① 1 772 lignes : 2 requêtes, 1 seul aller-retour en série après la 1re, mêmes lignes, même ordre ;
//   ② plafond serveur 400 (< 1 000) : toutes les lignes, aucune tronquée ;
//   ③ serveur sans compte : chemin d'avant, page vide comprise ;
//   ④ une page en erreur : la lecture JETTE (531), comme avant.
//  ROUGE SANS LE FIX : ① compte 3 requêtes en série.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";

const welt = vi.hoisted(() => ({ n: 0, plafond: 1000, mitCount: true, fehlerBei: null, aufrufe: [], imFlug: 0, maxImFlug: 0 }));
const zeilen = () => Array.from({ length: welt.n }, (_, i) => ({ id: "n" + String(i).padStart(5, "0"), quelle_id: "q" + i, typ: "info", created_at: new Date(Date.UTC(2026, 9, 28) - i * 1000).toISOString() }));
function anfrage() {
  const st = { range: null, count: null };
  const a = {
    select(_s, opts) { st.count = opts && opts.count; return a; },
    eq() { return a; }, is() { return a; }, neq() { return a; }, order() { return a; },
    range(von, bis) { st.range = [von, bis]; return a; },
    then(ok, nein) {
      welt.aufrufe.push({ range: st.range, count: st.count }); welt.imFlug++; welt.maxImFlug = Math.max(welt.maxImFlug, welt.imFlug);
      return new Promise((r) => setTimeout(r, 1)).then(() => {
        welt.imFlug--;
        const [von, bis] = st.range;
        if (welt.fehlerBei === von) return { data: null, error: { message: "boom" } };
        const alle = zeilen();
        const data = alle.slice(von, Math.min(bis + 1, von + welt.plafond));
        return { data, error: null, count: st.count === "exact" && welt.mitCount ? alle.length : null };
      }).then(ok, nein);
    },
  };
  return a;
}
vi.mock("../../../supabase.js", () => ({ supabase: { from: () => anfrage() } }));

beforeEach(() => Object.assign(welt, { n: 0, plafond: 1000, mitCount: true, fehlerBei: null, aufrufe: [], imFlug: 0, maxImFlug: 0 }));
const lesen = async () => (await import("../repository.js"))._tablesBackend._zeilenLesen("u1");

describe("EXT-32 P14 — la liste complète, comptée au serveur", () => {
  it("① 1 772 lignes : 2 requêtes, mêmes lignes, même ordre", async () => {
    welt.n = 1772;
    const z = await lesen();
    expect(z.map((x) => x.id)).toEqual(zeilen().map((x) => x.id));
    expect(welt.aufrufe.length, "requêtes").toBe(2);
    expect(welt.aufrufe[0].count).toBe("exact");
  });
  it("② plafond serveur 400 : toutes les lignes, les pages restantes ensemble", async () => {
    welt.n = 1772; welt.plafond = 400;
    const z = await lesen();
    expect(z.map((x) => x.id)).toEqual(zeilen().map((x) => x.id));
    expect(welt.aufrufe.length).toBe(5);
    expect(welt.maxImFlug, "pages en parallèle").toBeGreaterThan(1);
  });
  it("③ sans compte : le chemin d'avant, jusqu'à la page vide", async () => {
    welt.n = 1772; welt.mitCount = false;
    const z = await lesen();
    expect(z).toHaveLength(1772);
    expect(welt.aufrufe.length).toBe(3);
  });
  it("④ une page en erreur jette ; zéro ligne : une requête", async () => {
    welt.n = 2500; welt.fehlerBei = 2000;
    await expect(lesen()).rejects.toThrow(/notifications: boom/);
    Object.assign(welt, { n: 0, fehlerBei: null, aufrufe: [] });
    expect(await lesen()).toEqual([]);
    expect(welt.aufrufe.length).toBe(1);
  });
});
