// ============================================================
//  M2 · 12.11.2026 — « permission denied for table notifications » (prod,
//  2026-11-12T10:09:06.841Z, session Android ouverte à 10:09).
//  La garde sans session (src/lib/ohneSitzungWache.js, PERF-0311 ③) ne retient
//  que /rest/v1/app_state et /rest/v1/rpc/ : une lecture ou une mise à jour de
//  la cloche (/rest/v1/notifications, glockeZeilen.js:100, repository.js:1271/
//  1301/1312/1345) partie SANS jeton d'utilisateur (démarrage, session pas
//  encore posée ou refresh tombé) sort quand même → rôle anon → 42501
//  « permission denied for table notifications » (banc PGlite voisin ①).
//  ① sans jeton d'utilisateur, /rest/v1/notifications ne part pas : 401 local
//    PGRST301 (lu comme session morte), comme app_state ;
//  ② avec jeton d'utilisateur : la requête part, inchangée ;
//  ③ les autres chemins (auth, app_config) : inchangés.
//  ROUGE avant le PATCH (① : la requête part).
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { ohneSitzungFetch } from "../../lib/ohneSitzungWache.js";

const jwt = (p) => "eyJhbGciOiJIUzI1NiJ9." + Buffer.from(JSON.stringify(p)).toString("base64url") + ".sig";
const ANON = () => new Headers({ Authorization: "Bearer sb_publishable_xyz", apikey: "sb_publishable_xyz" });
const KONTO = () => new Headers({ Authorization: "Bearer " + jwt({ sub: "konto-erfunden-1", role: "authenticated" }) });
const P = "https://p.supabase.co/rest/v1/";

describe("garde sans session · /rest/v1/notifications", () => {
  it("① sans jeton d'utilisateur : la cloche ne part pas (401 local PGRST301), en lecture comme en mise à jour", async () => {
    const echt = vi.fn(async () => new Response("[]", { status: 200 }));
    const f = ohneSitzungFetch(() => echt);
    const r1 = await f(P + "notifications?select=id,quelle_id&empfaenger_id=eq.x&order=created_at.desc", { headers: ANON() });
    const r2 = await f(P + "notifications?quelle_id=eq.q1", { method: "PATCH", headers: ANON() });
    const r3 = await f(P + "notifications?select=id", { headers: new Headers({ Authorization: "Bearer " + jwt({ role: "anon" }) }) });
    expect(echt).not.toHaveBeenCalled();
    expect([r1.status, r2.status, r3.status]).toEqual([401, 401, 401]);
    expect((await r1.json()).code).toBe("PGRST301");
  });

  it("② avec jeton d'utilisateur : la requête part, inchangée", async () => {
    const echt = vi.fn(async () => new Response("[]", { status: 200 }));
    const f = ohneSitzungFetch(() => echt);
    const r = await f(P + "notifications?select=id", { headers: KONTO() });
    expect(r.status).toBe(200);
    expect(echt).toHaveBeenCalledTimes(1);
  });

  it("③ les autres chemins ne sont pas touchés (auth, app_config) ; notifications_archiv est retenue (garde large, 12.11 A.chef-lib : RÉÉCRITURE DÉCLARÉE, avant 3 appels sortants)", async () => {
    const echt = vi.fn(async () => new Response("[]", { status: 200 }));
    const f = ohneSitzungFetch(() => echt);
    await f("https://p.supabase.co/auth/v1/token?grant_type=refresh_token", { headers: ANON() });
    await f(P + "app_config?select=key", { headers: ANON() });
    await f(P + "notifications_archiv?select=id", { headers: ANON() });
    expect(echt).toHaveBeenCalledTimes(2);   // avant (garde étroite) : 3 — notifications_archiv partait ; elle n'a aucun grant anon
  });
});
