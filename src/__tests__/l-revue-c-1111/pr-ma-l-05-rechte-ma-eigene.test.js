// l-revue-c 11.11 — PR-ma-l-05 (M2.p-ma-l) : la session « Mitarbeiter » lisait les droits de TOUS les rôles
// (role_permissions ×2 pages, 121 Ko sur 184 Ko de la connexion). Interrupteur `rechte_ma_eigene` (AUS) :
// AN, elle ne lit que les lignes de son rôle, en une requête. AUS : comme avant. Les autres sessions : comme avant.
// Rouge avant : `rechteMaEigeneSetzen` n'existait pas, la lecture n'avait pas de filtre.
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const flush = async () => { for (let i = 0; i < 10; i++) await Promise.resolve(); };
function faux(session) {
  const f = { anfragen: [], authCb: null, rtCb: null, sitzung: session };
  const kette = (t) => { const a = { t, rollen: null }; const q = {
    in: (spalte, werte) => { if (spalte === "rolle") a.rollen = [...werte]; return q; },
    order: () => q,
    range: async (ab) => { if (t === "role_permissions") f.anfragen.push({ ...a, ab }); await flush();
      const alle = [{ rolle: "mitarbeiter", permission: "ansicht.ma" }, { rolle: "qualitaetsmanagement", permission: "x.y" }];
      return { data: t === "role_permissions" && ab === 0 ? alle.filter((z) => !a.rollen || a.rollen.includes(z.rolle)) : [], error: null }; } };
    return q; };
  f.supabase = {
    from: (t) => ({ select: () => kette(t) }),
    auth: { onAuthStateChange: (cb) => { f.authCb = cb; }, getSession: async () => ({ data: { session: f.sitzung } }) },
    channel: () => ({ on: (_e, _o, cb) => { f.rtCb = cb; return { subscribe: () => ({}) }; } }),
  };
  return f;
}
const SPEICHER = new Map();
beforeEach(() => { SPEICHER.clear(); globalThis.localStorage = { getItem: (k) => (SPEICHER.has(k) ? SPEICHER.get(k) : null), setItem: (k, v) => SPEICHER.set(k, String(v)), removeItem: (k) => SPEICHER.delete(k) }; });
afterEach(() => { vi.useRealTimers(); delete globalThis.localStorage; });

async function start(welt, email, an) {
  vi.resetModules(); vi.useFakeTimers();
  const { ANMELDE_WELT_KEY } = await import("../../lib/geraete-schluessel.js");
  SPEICHER.set(ANMELDE_WELT_KEY, JSON.stringify({ email, welt }));
  const R = await import("../../lib/rechte.js");
  const sp = await import("../../lib/rechteSpeicher.js");
  R.rechteMaEigeneSetzen(an);
  const f = faux({ user: { id: "u-" + welt, email } });
  R.starteRechte(f.supabase);
  f.authCb("INITIAL_SESSION", f.sitzung);
  await vi.advanceTimersByTimeAsync(10);
  sp.liveRollen("ansicht.ma");   // la première question (vue salarié endormie)
  await vi.advanceTimersByTimeAsync(10);
  return { f, sp, R };
}

describe("PR-ma-l-05 · rechte_ma_eigene", () => {
  it("AN · session Mitarbeiter : UNE requête, filtrée sur son rôle ; ses droits sont lus", async () => {
    const { f, sp } = await start("mitarbeiter", "ma@example.test", true);
    expect(f.anfragen.length).toBe(1);
    expect(f.anfragen[0].rollen).toEqual(["mitarbeiter"]);
    expect(sp.liveRollen("ansicht.ma")).toEqual(["mitarbeiter"]);
  });
  it("AN · session Disposition : toute la table, comme avant", async () => {
    const { f } = await start("disposition", "dispo@example.test", true);
    expect(f.anfragen.every((a) => a.rollen === null)).toBe(true);
    expect(f.anfragen.length).toBe(2);
  });
  it("AUS (défaut) · session Mitarbeiter : toute la table, comme avant", async () => {
    vi.resetModules();
    const R0 = await import("../../lib/rechte.js");
    expect(R0.rechteLaden.length).toBeGreaterThanOrEqual(1);
    const { f } = await start("mitarbeiter", "ma@example.test", false);
    expect(f.anfragen.every((a) => a.rollen === null)).toBe(true);
    expect(f.anfragen.length).toBe(2);
  });
  it("une table partielle gardée dans l'appareil ne sert jamais une session qui lit tout", async () => {
    const { R, sp } = await start("mitarbeiter", "ma@example.test", true);
    expect(R.rechteStandMerken("k1", R.MA_ROLLEN)).toBe(true);
    sp.setRechteZeilen([]);
    expect(R.rechteStandNehmen("k1")).toBe(false);
    expect(R.rechteStandNehmen("k1", R.MA_ROLLEN)).toBe(true);
  });
});
