// ============================================================
//  13.11.2026 — M2.s-droits37 · rechte_rt AN avec la VRAIE bibliothèque temps réel
//  (@supabase/realtime-js, celle que supabase-js appelle pour channel() et removeChannel()).
//  Preuve demandée (VERDICTS-LOTS, A.chef-lib l.24) : « re-connexion pendant removeChannel ».
//  Les doubles du banc voisin (rechte-rt-sitzung) créent toujours un canal neuf. La vraie
//  bibliothèque, elle, RENVOIE le canal existant tant qu'un canal du même nom est dans sa
//  liste (RealtimeClient.channel), et removeChannel() n'enlève le canal qu'APRÈS la réponse
//  du serveur à unsubscribe() (ou jamais, si elle ne vient pas).
//  Seul l'auth et la lecture de table sont des doubles. Le socket vise 127.0.0.1:9 (refusé,
//  local) : AUCUN réseau, AUCUN navigateur.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { RealtimeClient } from "@supabase/realtime-js";

const ruhe = async (n = 12) => { for (let i = 0; i < n; i++) await new Promise((r) => setTimeout(r, 0)); };
const S1 = { user: { id: "u-rt-1" } }, S2 = { user: { id: "u-rt-2" } };

function welt(timeout) {
  const rt = new RealtimeClient("ws://127.0.0.1:9/realtime/v1", { params: { apikey: "banc" }, timeout });
  const etat = { rt, auth: null, session: S1, warn: [] };
  const kette = () => { const api = { select: () => api, order: () => api, range: () => api, in: () => api,
    then: (res, rej) => Promise.resolve({ data: [], error: null }).then(res, rej) }; return api; };
  etat.supabase = {
    from: () => kette(),
    auth: { onAuthStateChange: (cb) => { etat.auth = cb; return { data: { subscription: {} } }; },
            getSession: async () => ({ data: { session: etat.session } }) },
    channel: (n) => rt.channel(n),                 // comme SupabaseClient.channel
    removeChannel: (k) => rt.removeChannel(k),     // comme SupabaseClient.removeChannel
  };
  return etat;
}
const rechteKanaele = (w) => w.rt.getChannels().filter((c) => c.topic === "realtime:rechte_rt");
const hatAbo = (c) => (c?.bindings?.postgres_changes || []).some((b) => b.filter?.table === "role_permissions");

let R, W;
beforeEach(async () => {
  vi.resetModules();
  vi.spyOn(console, "warn").mockImplementation((...a) => { W?.warn.push(a.map(String).join(" ")); });
  R = await import("../../lib/rechte.js");
  R.rechteRtSitzungSetzen(true);
});
afterEach(async () => { try { W?.rt.disconnect(); } catch { /* */ } W = null; vi.restoreAllMocks(); });

describe("rechte_rt AN · vraie bibliothèque temps réel", () => {
  it("① connexion : un canal rechte_rt, abonné à role_permissions", async () => {
    W = welt(60);
    R.starteRechte(W.supabase, { entprellen: 5 }); await ruhe();
    expect(rechteKanaele(W).length).toBe(1);
    expect(hatAbo(rechteKanaele(W)[0])).toBe(true);
  });
  it("② déconnexion puis RE-CONNEXION pendant removeChannel : un canal actif, abonné, aucune erreur", async () => {
    W = welt(60);
    R.starteRechte(W.supabase, { entprellen: 5 }); await ruhe();
    const alt = rechteKanaele(W)[0];
    W.session = null; W.auth("SIGNED_OUT", null);
    W.session = S2; W.auth("SIGNED_IN", S2);       // tout de suite : removeChannel n'a pas encore rendu
    await ruhe();
    await new Promise((r) => setTimeout(r, 200));   // > timeout : unsubscribe a rendu
    await ruhe();
    expect(W.warn.filter((x) => x.includes("[rechte]")), "aucune erreur temps réel").toEqual([]);
    const k = rechteKanaele(W);
    expect(k.length, "un seul canal rechte_rt").toBe(1);
    expect(k[0], "un canal NEUF, pas celui qu'on retire").not.toBe(alt);
    expect(["closed", "leaving"], "le canal gardé est actif (subscribe() appelé ; « errored » = socket local refusé, normal sans serveur)").not.toContain(k[0].state);
    expect(k[0].joinedOnce, "subscribe() a été appelé sur le canal gardé").toBe(true);
    expect(hatAbo(k[0]), "le canal gardé écoute role_permissions").toBe(true);
  });
  it("③ déconnexion puis re-connexion APRÈS removeChannel : un canal actif, abonné", async () => {
    W = welt(60);
    R.starteRechte(W.supabase, { entprellen: 5 }); await ruhe();
    W.session = null; W.auth("SIGNED_OUT", null);
    await new Promise((r) => setTimeout(r, 200)); await ruhe();
    W.session = S2; W.auth("SIGNED_IN", S2); await ruhe();
    expect(W.warn.filter((x) => x.includes("[rechte]"))).toEqual([]);
    const k = rechteKanaele(W);
    expect(k.length).toBe(1);
    expect(hatAbo(k[0])).toBe(true);
    expect(["closed", "leaving"]).not.toContain(k[0].state);
    expect(k[0].joinedOnce).toBe(true);
  });
});
