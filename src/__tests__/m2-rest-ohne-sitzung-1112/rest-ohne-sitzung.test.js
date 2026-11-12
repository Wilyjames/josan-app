// ============================================================
//  M2 · 12.11.2026 — la garde sans session couvre TOUT /rest/v1/ (tables ET rpc).
//  anon n'a de grant sur AUCUNE table de public (revoke 20260827120000 et
//  20261031123720) : toute requête /rest/v1/ partie sans jeton d'utilisateur
//  finit en 401/42501 côté serveur. Le seul objet ouvert à anon est
//  konto_vor_anfrage(), le db_pre_request de PostgREST, que le client n'appelle
//  jamais. La garde (src/lib/ohneSitzungWache.js l.19) répond donc 401 local
//  PGRST301 pour tout /rest/v1/ sans jeton d'utilisateur.
//  ① sans jeton d'utilisateur : rien ne part, table par table (GET, PATCH si écrite) ;
//  ② avec jeton d'utilisateur (sub + role authenticated) : tout part ;
//  ③ la connexion n'est jamais bloquée : /auth/v1/, /storage/v1/, /functions/v1/, /realtime/.
//  ROUGE sur @fb10a623dd (les tables hors app_state/notifications/rpc partent).
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { ohneSitzungFetch, istBewacht } from "../../lib/ohneSitzungWache.js";

const jwt = (p) => "eyJhbGciOiJIUzI1NiJ9." + Buffer.from(JSON.stringify(p)).toString("base64url") + ".sig";
const ANON = () => new Headers({ Authorization: "Bearer sb_publishable_xyz", apikey: "sb_publishable_xyz" });
const ANON_JWT = () => new Headers({ Authorization: "Bearer " + jwt({ role: "anon" }), apikey: "sb_publishable_xyz" });
const KONTO = () => new Headers({ Authorization: "Bearer " + jwt({ sub: "konto-erfunden-1", role: "authenticated" }), apikey: "sb_publishable_xyz" });
const H = "https://p.supabase.co";
const P = H + "/rest/v1/";

// [table, écrite par le client ?]
const TABELLEN = [
  ["lohn_stundensaetze", true], ["lohn_funktionszusaetze", true], ["kv_dateien_stand", false],
  ["schulungen", true], ["ma_checkin_status", true], ["konversation_teilnehmer", true],
  ["nachrichten", true], ["role_permissions", true], ["rechte_katalog", false],
  ["papierkorb", true], ["divergenz_marken", true], ["datencenter_zurueckstellungen", true],
  ["profiles", true], ["plan_wochen", true],
  // témoins (déjà gardés sur la base)
  ["app_state", true], ["notifications", true],
];

const anfragen = (t, schreibt) => [
  [P + t + "?select=*", { method: "GET" }],
  ...(schreibt ? [[P + t + "?id=eq.x1", { method: "PATCH", body: "{}" }]] : []),
];

function wache() {
  const echt = vi.fn(async () => new Response("[]", { status: 200 }));
  return { echt, f: ohneSitzungFetch(() => echt) };
}

describe("garde sans session · tout /rest/v1/", () => {
  // Décision M2 (11:03Z, voie a) : app_config reste HORS de la garde fetch — gardée par sitzungsPoll
  // (data/sitzungsPoll.js), règle PERF-0311 ③ inchangée (perf-0311/lesen-und-schreiben exige qu'elle parte).
  it("⓪ app_config : exclue de la garde, part sans jeton (GET et PATCH), comme aujourd'hui", async () => {
    const { echt, f } = wache();
    for (const [u, o] of anfragen("app_config", true)) expect((await f(u, { ...o, headers: ANON() })).status).toBe(200);
    expect(echt).toHaveBeenCalledTimes(2);
    expect((await f(P + "app_config_x?select=*", { headers: ANON() })).status).toBe(401);   // la seule exception est app_config elle-même
  });
  describe("① sans jeton d'utilisateur : la requête ne part pas (401 local PGRST301)", () => {
    for (const [t, schreibt] of TABELLEN) {
      it(t + (schreibt ? " · GET + PATCH" : " · GET"), async () => {
        const { echt, f } = wache();
        const st = [];
        for (const [u, o] of anfragen(t, schreibt)) {
          for (const h of [ANON(), ANON_JWT()]) {
            const r = await f(u, { ...o, headers: h });
            st.push(r.status);
            if (st.length === 1) expect((await r.json()).code).toBe("PGRST301");
          }
        }
        expect(echt).not.toHaveBeenCalled();
        expect(st.every((s) => s === 401)).toBe(true);
      });
    }
    it("rpc/glocke_senden (témoin) · POST", async () => {
      const { echt, f } = wache();
      const r = await f(P + "rpc/glocke_senden", { method: "POST", body: "{}", headers: ANON() });
      expect(r.status).toBe(401);
      expect((await r.json()).code).toBe("PGRST301");
      expect(echt).not.toHaveBeenCalled();
    });
  });

  describe("② avec jeton d'utilisateur : la requête part, inchangée", () => {
    for (const [t, schreibt] of TABELLEN) {
      it(t, async () => {
        const { echt, f } = wache();
        const liste = anfragen(t, schreibt);
        for (const [u, o] of liste) expect((await f(u, { ...o, headers: KONTO() })).status).toBe(200);
        expect(echt).toHaveBeenCalledTimes(liste.length);
      });
    }
    it("rpc/glocke_senden", async () => {
      const { echt, f } = wache();
      expect((await f(P + "rpc/glocke_senden", { method: "POST", body: "{}", headers: KONTO() })).status).toBe(200);
      expect(echt).toHaveBeenCalledTimes(1);
    });
  });

  describe("③ la connexion n'est jamais bloquée, même sans jeton", () => {
    const FREI = [
      [H + "/auth/v1/token?grant_type=password", "POST"],
      [H + "/auth/v1/token?grant_type=refresh_token", "POST"],
      [H + "/auth/v1/user", "GET"],
      [H + "/auth/v1/logout?scope=local", "POST"],
      [H + "/auth/v1/recover", "POST"],
      [H + "/storage/v1/object/dateien/a/b.pdf", "GET"],
      [H + "/storage/v1/object/public/logo/x.png", "GET"],
      [H + "/functions/v1/notify", "POST"],
      [H + "/realtime/v1/websocket?apikey=x", "GET"],
    ];
    for (const [u, m] of FREI) {
      it(m + " " + u.slice(H.length), async () => {
        const { echt, f } = wache();
        for (const h of [ANON(), ANON_JWT()]) expect((await f(u, { method: m, headers: h })).status).toBe(200);
        expect(echt).toHaveBeenCalledTimes(2);
        expect(istBewacht(u)).toBe(false);
      });
    }
  });
});
