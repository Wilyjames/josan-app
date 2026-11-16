// ============================================================
//  AUDIT FONCTIONS 09.11 ⑤ (B, ordre de A ak5u) — « en démo, aucune requête réseau sortante ».
//  Mesuré au navigateur (?dev=dispo&welt=komm) : REST vers *.supabase.co (papierkorb), WebSocket
//  temps réel (datencenter, app_state_rt), nominatim/photon (lib/geo.js). La garde du 08.11 ne
//  couvrait que le monde palette MA et le fetch.
//  ① le harnais DEV (tout monde) ferme le fetch du client : refus local, rien n'est envoyé ;
//  ② le temps réel n'ouvre aucun WebSocket (supabase.realtime.connect neutralisé) ;
//  ③ geo : ni géocodage ni itinéraire ne partent, l'itinéraire retombe sur la distance à vol d'oiseau ;
//  ④ témoins : sans ?dev (prod, staging), tout part comme avant.
//  Mutants : netzGesperrt → demoWeltOhneNetz seul ⇒ ① ③ ROUGES ; ligne realtime retirée ⇒ ② ROUGE.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import process from "node:process";
import { createClient } from "@supabase/supabase-js";
import { netzGesperrt, demoWeltFetch } from "../../lib/demoWeltNetz.js";
import { setDemo, MEM } from "../../lib/storage.js";
import { geocodeMitGrund, routeKm } from "../../lib/geo.js";

const vorher = globalThis.location;
const echtFetch = globalThis.fetch;
const suche = (s) => { globalThis.location = { search: s }; };
let spion;
beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  spion = vi.fn(async () => new Response("[]", { status: 200, headers: { "Content-Type": "application/json" } }));
  globalThis.fetch = spion;
});
afterEach(() => { globalThis.location = vorher; globalThis.fetch = echtFetch; });

describe("⑤ · le harnais DEV ne joint aucun hôte", () => {
  it("① fetch du client : refus local DEMO_WELT, rien n'est envoyé — dispo, ma, palette", async () => {
    for (const s of ["?dev=dispo&welt=komm", "?dev=ma&mid=dorian-hellmann", "?dev=ma&welt=palette"]) {
      suche(s);
      expect(netzGesperrt(), s).toBe(true);
      const r = await demoWeltFetch(spion)("https://audit-erfunden.supabase.co/rest/v1/papierkorb?select=id");
      expect(r.status, s).toBe(400);
      expect((await r.json()).code).toBe("DEMO_WELT");
    }
    expect(spion).not.toHaveBeenCalled();
  });
  it("② temps réel : aucun WebSocket ne s'ouvre", async () => {
    const src = readFileSync(join(process.cwd(), "src/supabase.js"), "utf8");
    expect(src).toContain("if (netzGesperrt()) supabase.realtime.connect = () => {};");
    let geoeffnet = 0;
    class Sonde { constructor() { geoeffnet += 1; this.readyState = 0; } send() {} close() {} }
    const c = createClient("https://audit-erfunden.supabase.co", "audit-anon", { realtime: { transport: Sonde } });
    c.realtime.connect = () => {};   // le geste de supabase.js, tel quel
    c.channel("app_state_rt").on("postgres_changes", { event: "*", schema: "public", table: "app_state_signal" }, () => {}).subscribe();
    await new Promise((r) => setTimeout(r, 20));
    expect(geoeffnet).toBe(0);
    const t = createClient("https://audit-erfunden.supabase.co", "audit-anon", { realtime: { transport: Sonde } });
    t.channel("temoin").subscribe();   // témoin : sans le geste, la sonde est construite
    await new Promise((r) => setTimeout(r, 20));
    expect(geoeffnet).toBeGreaterThan(0);
    t.realtime.disconnect(); c.removeAllChannels();
  });
  it("③ geo : rien ne part ; l'itinéraire retombe sur la distance à vol d'oiseau", async () => {
    suche("?dev=dispo&welt=komm");
    expect(await geocodeMitGrund("AUDIT Musterstraße 1, 68159 Mannheim")).toMatchObject({ punkt: null, grund: "offline" });
    const km = await routeKm({ lat: 49.48, lon: 8.46 }, { lat: 49.40, lon: 8.69 });
    expect(km).toBeGreaterThan(10);
    expect(spion).not.toHaveBeenCalled();
  });
  it("④ témoins : sans ?dev, le fetch et la carte partent comme avant", async () => {
    suche("");
    expect(netzGesperrt()).toBe(false);
    await demoWeltFetch(spion)("https://audit-erfunden.supabase.co/rest/v1/papierkorb");
    expect(spion).toHaveBeenCalledTimes(1);
    await geocodeMitGrund("AUDIT Beispielweg 9, 68161 Mannheim");
    expect(spion.mock.calls.length).toBeGreaterThan(1);
  });
});
