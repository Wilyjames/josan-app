// ============================================================
//  L-REFUS (11.11.2026) — rechte.js:60 (role_permissions) et :63
//  (rechte_katalog) : 33 refus 42501 en prod. Les deux tables n'ont aucun
//  GRANT anon : toute lecture partie sans session est vouée au refus.
//  Chemins de starteRechte qui partaient sans session (ROUGE AVANT) :
//   ① la relecture temps réel (entprellt) dont la minuterie part APRÈS la
//     déconnexion ;
//   ② une session annoncée par l'événement mais déjà morte au moment de la
//     lecture (jeton de rafraîchissement refusé, deuxième onglet) ;
//   ③ rechteKatalogLesen (pour Module je Profil / Rechte-Matrix) sans session.
//  Contre-preuve : avec session, la lecture part comme avant.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";

function faux() {
  const etat = { session: { user: { id: "u-1" } }, appels: [], auth: null, rt: null };
  const kette = (t) => { const api = { select: () => api, order: () => api, range: () => api,
    then: (res, rej) => { etat.appels.push(t); return Promise.resolve({ data: [{ rolle: "master", permission: "x.y", recht: "x.y" }], error: null }).then(res, rej); } }; return api; };
  etat.supabase = {
    from: (t) => kette(t),
    auth: {
      onAuthStateChange: (cb) => { etat.auth = cb; return { data: { subscription: {} } }; },
      getSession: async () => ({ data: { session: etat.session } }),
    },
    channel: () => ({ on(_a, _b, cb) { etat.rt = cb; return this; }, subscribe() { return this; } }),
  };
  return etat;
}
const ruhe = async (n = 12) => { for (let i = 0; i < n; i++) await new Promise((r) => setTimeout(r, 0)); };

let R;
beforeEach(async () => { vi.resetModules(); vi.spyOn(console, "warn").mockImplementation(() => {}); R = await import("../../lib/rechte.js"); });

describe("L-REFUS · rechte.js : aucune lecture de role_permissions / rechte_katalog sans session", () => {
  it("① temps réel → déconnexion → la minuterie ne lit pas", async () => {
    const f = faux();
    R.starteRechte(f.supabase, { entprellen: 5 });
    await ruhe();
    expect(f.appels.length).toBeGreaterThan(0);          // connecté : lu au démarrage
    f.appels.length = 0;
    f.rt();                                               // un changement des droits arrive…
    f.session = null; f.auth("SIGNED_OUT", null);         // …et la session tombe avant la relecture
    await new Promise((r) => setTimeout(r, 20)); await ruhe();
    expect(f.appels).toEqual([]);
  });
  it("② événement avec session, mais session déjà morte à la lecture → aucune requête", async () => {
    const f = faux(); f.session = null;
    R.starteRechte(f.supabase, { entprellen: 5 });
    f.auth("SIGNED_IN", { user: { id: "u-2" } });
    await ruhe();
    expect(f.appels).toEqual([]);
  });
  it("③ rechteKatalogLesen sans session → aucune requête ; avec → une", async () => {
    const f = faux(); f.session = null;
    expect(typeof R.rechteKatalogLesen).toBe("function");
    expect(await R.rechteKatalogLesen(f.supabase, "recht, unentziehbar")).toEqual({ data: null, error: null });
    expect(f.appels).toEqual([]);
    f.session = { user: { id: "u-1" } };
    const r = await R.rechteKatalogLesen(f.supabase, "recht, unentziehbar");
    expect(Array.isArray(r.data)).toBe(true);
    expect(f.appels).toEqual(["rechte_katalog"]);
  });
  it("contre-preuve : connecté, role_permissions ET rechte_katalog partent au démarrage", async () => {
    const f = faux();
    R.starteRechte(f.supabase, { entprellen: 5 });
    await ruhe();
    expect(f.appels).toContain("role_permissions");
    expect(f.appels).toContain("rechte_katalog");
  });
});
