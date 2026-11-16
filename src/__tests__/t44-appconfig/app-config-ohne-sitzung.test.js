// ============================================================
//  T44.7 APPCONFIG-SANS-SESSION (16.11.2026, M6.ASM-41-42) — interrupteur `netz:app_config_wache`.
//  Prod (err24 08:43Z) : des GET /rest/v1/app_config partaient SANS session (clé anon) et revenaient
//  401 « permission denied for table app_config » (42501). La garde fetch (ohneSitzungWache.js)
//  excluait app_config (décision M2 du 12.11, sitzungsPoll).
//  EIN : app_config passe sous la garde — sans jeton d'utilisateur, 401 LOCAL et RIEN ne sort ;
//        avec jeton, la requête part (200).
//  AUS : la règle d'avant, mot pour mot (le banc m2-rest-ohne-sitzung ⓪ reste vrai).
//  L'interrupteur se lit dans la mémoire de l'appareil (v2:schalter_gemerkt), écrite par
//  schalterMerken à chaque carte lue — donc AVANT toute session.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { ohneSitzungFetch, appConfigWacheAn, APPCONFIG_WACHE_SCHALTER } from "../../lib/ohneSitzungWache.js";

const jwt = (p) => "eyJhbGciOiJIUzI1NiJ9." + Buffer.from(JSON.stringify(p)).toString("base64url") + ".sig";
const ANON = () => new Headers({ Authorization: "Bearer sb_publishable_xyz", apikey: "sb_publishable_xyz" });
const ANON_JWT = () => new Headers({ Authorization: "Bearer " + jwt({ role: "anon" }), apikey: "sb_publishable_xyz" });
const KONTO = () => new Headers({ Authorization: "Bearer " + jwt({ sub: "konto-erfunden-1", role: "authenticated" }), apikey: "sb_publishable_xyz" });
const URL_GET = "https://p.supabase.co/rest/v1/app_config?select=key,value&key=in.(read_from,kv_spiegel)";
const URL_EINS = "https://p.supabase.co/rest/v1/app_config?select=value&key=eq.read_from";

function speicher(gemerkt) {
  const m = new Map(); if (gemerkt) m.set("v2:schalter_gemerkt", JSON.stringify(gemerkt));
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), key: () => null, length: 0 };
}
function aufbau() {
  const echt = vi.fn(async () => new Response(JSON.stringify([{ key: "read_from", value: {} }]), { status: 200, headers: { "Content-Type": "application/json" } }));
  return { echt, f: ohneSitzungFetch(() => echt) };
}
afterEach(() => { vi.unstubAllGlobals(); });

describe("T44.7 · app_config sans session : interrupteur netz:app_config_wache", () => {
  describe("EIN (mémoire de l'appareil : an)", () => {
    beforeEach(() => { vi.stubGlobal("localStorage", speicher({ [APPCONFIG_WACHE_SCHALTER]: "an" })); });
    it("① sans session (clé publiée) : 401 local, aucune requête ne sort", async () => {
      const { echt, f } = aufbau();
      for (const u of [URL_GET, URL_EINS]) {
        const r = await f(u, { method: "GET", headers: ANON() });
        expect(r.status).toBe(401);
        expect((await r.json()).code).toBe("PGRST301");
      }
      expect(echt).not.toHaveBeenCalled();
    });
    it("② jeton anon (JWT sans sub) : 401 local aussi", async () => {
      const { echt, f } = aufbau();
      expect((await f(URL_GET, { headers: ANON_JWT() })).status).toBe(401);
      expect(echt).not.toHaveBeenCalled();
    });
    it("③ avec session (JWT avec sub) : la requête part, 200", async () => {
      const { echt, f } = aufbau();
      const r = await f(URL_GET, { headers: KONTO() });
      expect(r.status).toBe(200);
      expect(echt).toHaveBeenCalledTimes(1);
    });
    it("④ l'écriture sans session (PATCH/upsert) est retenue de même", async () => {
      const { echt, f } = aufbau();
      expect((await f("https://p.supabase.co/rest/v1/app_config", { method: "POST", headers: ANON(), body: "{}" })).status).toBe(401);
      expect(echt).not.toHaveBeenCalled();
    });
  });
  describe("AUS (défaut)", () => {
    it("⑤ mémoire vide : app_config sans session part comme avant (le serveur décide)", async () => {
      vi.stubGlobal("localStorage", speicher(null));
      expect(appConfigWacheAn()).toBe(false);
      const { echt, f } = aufbau();
      expect((await f(URL_GET, { headers: ANON() })).status).toBe(200);
      expect(echt).toHaveBeenCalledTimes(1);
    });
    it("⑥ autre valeur que \"an\", stockage illisible ou absent : AUS", async () => {
      vi.stubGlobal("localStorage", speicher({ [APPCONFIG_WACHE_SCHALTER]: "aus" }));
      expect(appConfigWacheAn()).toBe(false);
      vi.stubGlobal("localStorage", { getItem: () => { throw new Error("gesperrt"); } });
      expect(appConfigWacheAn()).toBe(false);
      vi.stubGlobal("localStorage", undefined);
      expect(appConfigWacheAn()).toBe(false);
    });
    it("⑦ les autres tables restent gardées, interrupteur ou pas", async () => {
      vi.stubGlobal("localStorage", speicher(null));
      const { echt, f } = aufbau();
      expect((await f("https://p.supabase.co/rest/v1/app_state?select=*", { headers: ANON() })).status).toBe(401);
      expect(echt).not.toHaveBeenCalled();
    });
  });
  it("⑧ l'interrupteur est mémorisé par l'appareil (backendFlag GEMERKTE_SCHALTER)", async () => {
    const { GEMERKTE_SCHALTER } = await import("../../data/backendFlag.js");
    expect(GEMERKTE_SCHALTER).toContain(APPCONFIG_WACHE_SCHALTER);
  });
});
