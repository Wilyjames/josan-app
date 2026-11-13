// ============================================================
//  12.11.2026 — M2.reste-partiel · rechte_rt seulement AVEC une session
//  (RAPPORT-m2-realtime-anon-1112.md, m2/realtime-anon-1112 @6cfd9abbfb).
//
//  Aujourd'hui, starteRechte (src/lib/rechte.js) ouvre le canal temps réel
//  « rechte_rt » au chargement de la page, AVANT toute connexion : chaque page
//  anonyme (écran de connexion, robot, aperçu de lien) ouvre un websocket
//  (≈ 4 000 en prod, 10.11 → 12.11). Il n'y reçoit rien (anon sans GRANT), mais
//  le socket reste ouvert.
//
//  Interrupteur `rechte_rt_sitzung` (VITE_RECHTE_RT_SITZUNG=an, AUS par défaut ;
//  banc : rechteRtSitzungSetzen) :
//   · AN : aucun abonnement realtime avant la connexion ; à la connexion, le
//     MÊME canal qu'aujourd'hui (un seul) ; à la déconnexion, il est retiré.
//   · AUS : exactement comme aujourd'hui (témoin).
//  ROUGE AVANT : ①②③④⑥ (l'interrupteur n'existe pas, le canal part sans session).
//  Doubles en mémoire : AUCUN réseau, AUCUN navigateur.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";

function faux({ session = null } = {}) {
  const etat = { session, appels: [], auth: null, kanaele: [], entfernt: [] };
  const kette = (t) => { const api = { select: () => api, order: () => api, range: () => api, in: () => api,
    then: (res, rej) => { etat.appels.push(t); return Promise.resolve({ data: [{ rolle: "administrator", permission: "x.y", recht: "x.y" }], error: null }).then(res, rej); } }; return api; };
  etat.supabase = {
    from: (t) => kette(t),
    auth: {
      onAuthStateChange: (cb) => { etat.auth = cb; return { data: { subscription: {} } }; },
      getSession: async () => ({ data: { session: etat.session } }),
    },
    channel: (name) => {
      const k = { name, abos: [], subscribed: 0, rt: null,
        on(typ, filter, cb) { this.abos.push({ typ, ...filter }); this.rt = cb; return this; },
        subscribe() { this.subscribed++; return this; } };
      etat.kanaele.push(k);
      return k;
    },
    removeChannel: (k) => { etat.entfernt.push(k); return Promise.resolve("ok"); },
  };
  return etat;
}
const ruhe = async (n = 12) => { for (let i = 0; i < n; i++) await new Promise((r) => setTimeout(r, 0)); };
const S = { user: { id: "u-rt-1" } };
const offen = (f) => f.kanaele.filter((k) => !f.entfernt.includes(k));

let R;
beforeEach(async () => { vi.resetModules(); vi.spyOn(console, "warn").mockImplementation(() => {}); R = await import("../../lib/rechte.js"); });
const an = () => { expect(typeof R.rechteRtSitzungSetzen, "rechte.js : rechteRtSitzungSetzen").toBe("function"); R.rechteRtSitzungSetzen(true); };

describe("rechte_rt seulement avec une session — interrupteur AN", () => {
  it("① page sans session : AUCUN canal, aucune lecture", async () => {
    an();
    const f = faux();
    R.starteRechte(f.supabase, { entprellen: 5 });
    await ruhe();
    expect(f.kanaele.length, "aucun abonnement realtime avant la connexion").toBe(0);
    expect(f.appels).toEqual([]);
  });

  it("② connexion : le MÊME canal qu'aujourd'hui (rechte_rt, postgres_changes role_permissions), un seul, même après un rafraîchissement du jeton", async () => {
    an();
    const f = faux();
    R.starteRechte(f.supabase, { entprellen: 5 });
    await ruhe();
    f.session = S; f.auth("SIGNED_IN", S); await ruhe();
    f.auth("TOKEN_REFRESHED", S); await ruhe();
    expect(f.kanaele.length).toBe(1);
    expect(f.kanaele[0].name).toBe("rechte_rt");
    expect(f.kanaele[0].abos).toEqual([{ typ: "postgres_changes", event: "*", schema: "public", table: "role_permissions" }]);
    expect(f.kanaele[0].subscribed).toBe(1);
    expect(f.appels).toContain("role_permissions");
  });

  it("③ session déjà là au chargement (getSession) : un canal, comme aujourd'hui", async () => {
    an();
    const f = faux({ session: S });
    R.starteRechte(f.supabase, { entprellen: 5 });
    await ruhe();
    f.auth("INITIAL_SESSION", S); await ruhe();
    expect(f.kanaele.length).toBe(1);
    expect(offen(f).length).toBe(1);
  });

  it("④ déconnexion : le canal est retiré ; nouvelle connexion : un canal neuf, un seul ouvert", async () => {
    an();
    const f = faux({ session: S });
    R.starteRechte(f.supabase, { entprellen: 5 });
    await ruhe();
    f.session = null; f.auth("SIGNED_OUT", null); await ruhe();
    expect(f.entfernt).toEqual([f.kanaele[0]]);
    expect(offen(f).length, "plus aucun canal ouvert après la déconnexion").toBe(0);
    f.session = { user: { id: "u-rt-2" } }; f.auth("SIGNED_IN", f.session); await ruhe();
    expect(f.kanaele.length).toBe(2);
    expect(offen(f).length).toBe(1);
  });

  it("⑤ connecté : un changement des droits relit la table, comme aujourd'hui", async () => {
    an();
    const f = faux({ session: S });
    R.starteRechte(f.supabase, { entprellen: 5 });
    await ruhe();
    f.appels.length = 0;
    offen(f)[0].rt();
    await new Promise((r) => setTimeout(r, 20)); await ruhe();
    expect(f.appels).toContain("role_permissions");
  });

  it("⑥ starteRechte appelé deux fois sans session, puis connexion : un seul canal", async () => {
    an();
    const f = faux();
    R.starteRechte(f.supabase, { entprellen: 5 });
    R.starteRechte(f.supabase, { entprellen: 5 });
    f.session = S; f.auth("SIGNED_IN", S); await ruhe();
    expect(f.kanaele.length).toBe(1);
  });
});

describe("interrupteur AUS (défaut) : comme aujourd'hui", () => {
  it("⑦ témoin : sans session, le canal part au démarrage ; la déconnexion ne le retire pas", async () => {
    if (typeof R.rechteRtSitzungSetzen === "function") R.rechteRtSitzungSetzen(false);
    const f = faux();
    R.starteRechte(f.supabase, { entprellen: 5 });
    expect(f.kanaele.length, "ouvert tout de suite, sans session (le défaut d'aujourd'hui)").toBe(1);
    expect(f.kanaele[0].name).toBe("rechte_rt");
    expect(f.kanaele[0].subscribed).toBe(1);
    f.session = S; f.auth("SIGNED_IN", S); await ruhe();
    f.session = null; f.auth("SIGNED_OUT", null); await ruhe();
    expect(f.kanaele.length).toBe(1);
    expect(f.entfernt).toEqual([]);
    R.starteRechte(f.supabase, { entprellen: 5 });
    expect(f.kanaele.length, "un second appel ne rouvre rien").toBe(1);
  });
});
