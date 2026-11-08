// ============================================================
//  AUDIT-DROITS m-2 (mineur, lot admin-a3, 07.11.2026) — notify `zurueckziehen` : le critère
//  de la borne est celui de la RPC glocke_zurueckziehen (app_state_ma_sitzung : aucun droit),
//  pas `role` seul. Un profil Dispo SANS aucune ligne role_permissions ne retire que sa propre
//  copie ou ce qu'il a émis. Ce banc JOUE la fonction (TS → JS, faux Supabase, méthode de a1).
//  Données inventées.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { transformWithOxc } from "vite";

const SRC = readFileSync(new URL("../../../supabase/functions/notify/index.ts", import.meta.url), "utf8").replace(/\r\n/g, "\n");
async function fonction() {
  const js = (await transformWithOxc(SRC, "index.ts", { lang: "ts" })).code
    .replace(/^import .*$/m, "").replace(/Deno\.serve\(.*\);?\s*$/m, "")
    .replace(/export (const|function|async function|let) /g, "$1 ");
  return (w) => new Function("createClient", "Deno", js + "\nreturn { behandeln };")(w.createClient, w.Deno).behandeln;
}
const LEER = "11111111-1111-4111-8111-111111111111";   // Dispo, drole sans aucun droit
const LOHN = "22222222-2222-4222-8222-222222222222";   // Dispo avec des droits
const MA = "33333333-3333-4333-8333-333333333333";

function welt({ rpcFehler = false } = {}) {
  const profiles = [
    { id: LEER, role: "disposition", aktiv: true, mitarbeiter_id: null },
    { id: LOHN, role: "disposition", aktiv: true, mitarbeiter_id: null },
    { id: MA, role: "mitarbeiter", aktiv: true, mitarbeiter_id: "anna-a" },
  ];
  const rollen = { [LEER]: ["leer"], [LOHN]: ["lohn"], [MA]: ["mitarbeiter"] };
  const role_permissions = [{ rolle: "lohn", permission: "lohn.read" }];
  const spur = [];
  const q = (tabelle) => {
    const st = { op: "select", f: [], head: false };
    const exec = async () => {
      spur.push([tabelle, st.op, JSON.stringify(st.f)]);
      if (tabelle === "profiles") return { data: profiles.filter((r) => st.f.every(([k, , v]) => r[k] === v)), error: null };
      if (tabelle === "role_permissions") {
        const inn = st.f.find(([k, op]) => k === "rolle" && op === "in");
        return { data: role_permissions.filter((r) => !inn || inn[2].includes(r.rolle)), error: null };
      }
      if (tabelle === "notifications" && st.head) return { count: 0, error: null };
      return { data: [{ id: 1 }], error: null };
    };
    const o = {
      select(_c, opt) { if (opt?.head) st.head = true; return o; },
      update(p) { st.op = "update"; st.p = p; return o; },
      eq(k, v) { st.f.push([k, "eq", v]); return o; }, gt(k, v) { st.f.push([k, "gt", v]); return o; },
      in(k, v) { st.f.push([k, "in", v]); return o; }, is(k, v) { st.f.push([k, "is", v]); return o; },
      or(v) { st.f.push(["*", "or", v]); return o; }, limit() { return o; },
      async maybeSingle() { const r = await exec(); return { data: (r.data || [])[0] || null, error: null }; },
      then(a, b) { return exec().then(a, b); },
    };
    return o;
  };
  const jwts = { "JWT-LEER": LEER, "JWT-LOHN": LOHN, "JWT-MA": MA };
  return {
    spur,
    createClient: () => ({
      auth: { getUser: async (j) => (jwts[j] ? { data: { user: { id: jwts[j] } }, error: null } : { data: { user: null }, error: {} }) },
      from: (t) => q(t),
      rpc: async (n, a) => (n === "rollen_von"
        ? (rpcFehler ? { data: null, error: { message: "aus" } } : { data: rollen[a.p_uid] ?? null, error: null })
        : { data: null, error: { message: "?" } }),
    }),
    Deno: { env: { get: (k) => ({ SUPABASE_URL: "http://sb.invalid", SUPABASE_SERVICE_ROLE_KEY: "S", SUPABASE_ANON_KEY: "A" })[k] } },
  };
}
const zurueck = async (w, jwt) => {
  const r = await (await fonction())(w)(new Request("http://fn.invalid/notify", { method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${jwt}` },
    body: JSON.stringify({ aktion: "zurueckziehen", ids: ["lohn-abgelehnt:k1"] }) }));
  const update = w.spur.find((s) => s[0] === "notifications" && s[1] === "update");
  return { status: r.status, borne: !!update && update[2].includes('"or"'), update };
};

describe("m-2 · notify zurueckziehen juge par « aucun droit », comme la RPC", () => {
  it("(ROUGE avant) un profil Dispo SANS droit est borné à sa copie / ses émissions", async () => {
    const r = await zurueck(welt(), "JWT-LEER");
    expect(r.status).toBe(200);
    expect(r.borne, "le profil Dispo sans droit retire la cloche de toute la maison").toBe(true);
    expect(r.update[2]).toContain(LEER);
  });
  it("témoin : un profil Dispo AVEC des droits garde la portée large", async () => {
    const r = await zurueck(welt(), "JWT-LOHN");
    expect([r.status, r.borne]).toEqual([200, false]);
  });
  it("témoin : un Mitarbeiter reste borné", async () => {
    const r = await zurueck(welt(), "JWT-MA");
    expect([r.status, r.borne]).toEqual([200, true]);
  });
  it("une erreur de la question des rôles compte comme « sans droit » (borné)", async () => {
    const r = await zurueck(welt({ rpcFehler: true }), "JWT-LOHN");
    expect([r.status, r.borne]).toEqual([200, true]);
  });
});
