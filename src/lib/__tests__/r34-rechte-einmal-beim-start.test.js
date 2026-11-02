// ============================================================
//  R3.4 · 28.10.2026 (perf boot) — `role_permissions` UNE fois au démarrage.
//  Boot-bank (RTT 250) : 60 Ko lus deux fois de suite, sur le chemin du menu
//  (l'événement de session initial ET `getSession`).
//   ① démarrage avec session : UNE lecture (ROUGE SANS LE CORRECTIF : deux) ;
//   ② rafraîchissement du jeton (même compte) : aucune ;
//   ③ un changement des droits (temps réel) relit, même pendant une lecture ;
//   ④ autre compte : relu ; déconnexion : vidé.
// ============================================================
import { describe, it, expect, vi } from "vitest";

const flush = async () => { for (let i = 0; i < 10; i++) await Promise.resolve(); await new Promise((r) => setTimeout(r, 0)); };

function faux(session = { user: { id: "u1" } }) {
  const f = { lesungen: 0, authCb: null, rtCb: null, sitzung: session };
  f.supabase = {
    from: () => ({ select: () => ({ order: () => ({ order: () => ({ range: async (ab) => { if (ab === 0) f.lesungen++; /* R3.4 · 28.10.2026 (perf login) : les pages partent par deux — une lecture = la page 0 */ await flush(); return { data: [{ rolle: "disposition", permission: "x.y" }], error: null }; } }) }) }) }),
    auth: {
      onAuthStateChange: (cb) => { f.authCb = cb; },
      getSession: async () => ({ data: { session: f.sitzung } }),
    },
    channel: () => ({ on: (_e, _o, cb) => { f.rtCb = cb; return { subscribe: () => ({}) }; } }),
  };
  return f;
}

describe("R3.4 · les droits lus une fois au démarrage", () => {
  it("① + ② + ③ + ④", async () => {
    vi.resetModules();
    const { starteRechte } = await import("../rechte.js");
    const f = faux();
    starteRechte(f.supabase, { entprellen: 0 });   // K3-FIX-W1M-RECHTE · 30.10.2026 : le temps réel se lit entprellt (20-M7, banc w1m-rechte-live ③) ; ici sans délai, la règle « une lecture au démarrage » reste la même
    f.authCb("INITIAL_SESSION", f.sitzung);    // l'événement initial…
    await flush(); await flush();
    expect(f.lesungen, "une seule lecture au démarrage").toBe(1);
    f.authCb("TOKEN_REFRESHED", f.sitzung);
    await flush();
    expect(f.lesungen).toBe(1);
    f.rtCb();                                   // un droit changé ailleurs
    await flush(); await flush();
    expect(f.lesungen).toBe(2);
    f.authCb("SIGNED_IN", { user: { id: "u2" } });
    await flush(); await flush();
    expect(f.lesungen).toBe(3);
    f.authCb("SIGNED_OUT", null);
    f.authCb("SIGNED_IN", { user: { id: "u2" } });
    await flush(); await flush();
    expect(f.lesungen).toBe(4);
  });
});
