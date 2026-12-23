// S2-HANDELN (23.12.2026) — le client de la scène : chaque rpc part au VRAI Postgres du banc (window.__rpc, PGlite), jamais au réseau.
const id = new URLSearchParams(location.search).get("sub");
const session = { user: { id }, access_token: "bank" };
export const supabase = {
  rpc: async (name, args = {}) => { const r = await window.__rpc(name, args); return r.fehler ? { data: null, error: r.fehler } : { data: r.data, error: null }; },
  auth: { getSession: async () => ({ data: { session } }), getUser: async () => ({ data: { user: session.user } }), onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) },
  channel: () => { const c = { on: () => c, subscribe: () => c, unsubscribe() {} }; return c; }, removeChannel: () => {},
  from: () => { const c = new Proxy(function () {}, { get: (_, k) => (k === "then" ? (ok) => ok({ data: [], error: null }) : () => c), apply: () => c }); return c; },
};
