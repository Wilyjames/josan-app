// VITESSE 3 · 18.12.2026 — gleicheLesung.js : une lecture en vol partagée sous AN ; AUS = la fonction d'origine.
import { describe, it, expect } from "vitest";
import { gleicheLesungFetch, leseSchluessel } from "../../lib/gleicheLesung.js";

const U = "https://faux.supabase.co/rest/v1/";
function netz() {
  const rufe = []; const offen = [];
  const f = (u, o) => { rufe.push([String(u), o && o.method]); return new Promise((ok) => offen.push(() => ok(new Response(JSON.stringify({ n: rufe.length }), { status: 200 })))); };
  return { f, rufe, alle: () => { while (offen.length) offen.shift()(); } };
}

describe("gleicheLesung (perf:start_schlank_1218)", () => {
  it("AUS : chaque appel part au réseau, la fonction d'origine telle quelle", async () => {
    const n = netz(); const g = gleicheLesungFetch(n.f, { an: () => false });
    const a = g(U + "role_permissions?select=*", { method: "GET" }); const b = g(U + "role_permissions?select=*", { method: "GET" });
    expect(n.rufe.length).toBe(2); n.alle(); await Promise.all([a, b]);
  });

  it("AN : deux GET identiques en vol → un seul appel, deux réponses lisibles", async () => {
    const n = netz(); const g = gleicheLesungFetch(n.f, { an: () => true });
    const a = g(U + "role_permissions?select=*", { method: "GET", headers: { Accept: "application/json" } });
    const b = g(U + "role_permissions?select=*", { method: "GET", headers: { Accept: "application/json" } });
    expect(n.rufe.length).toBe(1); n.alle();
    const [ra, rb] = await Promise.all([a, b]);
    expect(await ra.json()).toEqual({ n: 1 }); expect(await rb.json()).toEqual({ n: 1 });
    expect(g._inFlug.size).toBe(0);   // rien n'est gardé après la réponse
  });

  it("AN : après la réponse, la même lecture repart au réseau (pas de cache)", async () => {
    const n = netz(); const g = gleicheLesungFetch(n.f, { an: () => true });
    const a = g(U + "plan_wochen?select=tag", { method: "GET" }); n.alle(); await a;
    const b = g(U + "plan_wochen?select=tag", { method: "GET" }); expect(n.rufe.length).toBe(2); n.alle(); await b;
  });

  it("AN : une écriture vide la table — la lecture suivante repart au réseau", async () => {
    const n = netz(); const g = gleicheLesungFetch(n.f, { an: () => true });
    const a = g(U + "app_state?key=eq.state%3Adokumente", { method: "GET" });
    const w = g(U + "app_state", { method: "POST", body: "{}" });
    const b = g(U + "app_state?key=eq.state%3Adokumente", { method: "GET" });
    expect(n.rufe.length).toBe(3); n.alle(); await Promise.all([a, w, b]);
  });

  it("ce qui est une lecture : GET/HEAD, RPC « _lesen » ; jamais une RPC qui écrit, ni des en-têtes différents", () => {
    expect(leseSchluessel(U + "rpc/plan_wochen_lesen", { method: "POST", body: '{"p_tags":["a"]}' })).toBeTruthy();
    expect(leseSchluessel(U + "rpc/zwilling_fakten_melden", { method: "POST", body: "{}" })).toBeNull();
    expect(leseSchluessel(U + "rpc/dokument_setzen", { method: "POST", body: "{}" })).toBeNull();
    expect(leseSchluessel(U + "x", { method: "PATCH" })).toBeNull();
    expect(leseSchluessel(U + "x", { method: "GET", headers: { Prefer: "count=exact" } })).not.toBe(leseSchluessel(U + "x", { method: "GET" }));
    expect(leseSchluessel(U + "rpc/plan_wochen_lesen", { method: "POST", body: '{"p_tags":["a"]}' })).not.toBe(leseSchluessel(U + "rpc/plan_wochen_lesen", { method: "POST", body: '{"p_tags":["b"]}' }));
  });

  it("une lecture annulable (signal) garde sa propre requête", async () => {
    const n = netz(); const g = gleicheLesungFetch(n.f, { an: () => true }); const c = new AbortController();
    const a = g(U + "x", { method: "GET", signal: c.signal }); const b = g(U + "x", { method: "GET", signal: c.signal });
    expect(n.rufe.length).toBe(2); n.alle(); await Promise.all([a, b]);
  });
});
