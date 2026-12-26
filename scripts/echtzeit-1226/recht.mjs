// Was ein Profil im Live-Band lesen darf : dieselbe Rechnung wie quelle.js#rechtVon, aus dem Quelltext geladen (vite-node braucht es nicht).
import { createServer } from "vite";
let q = null;
export async function rechtVon(_seite, profil) {
  if (!q) { const s = await createServer({ configFile: false, server: { middlewareMode: true, hmr: false, ws: false }, appType: "custom", logLevel: "error", optimizeDeps: { noDiscovery: true } }); q = await s.ssrLoadModule("/src/modules/zwillingNeu/live/quelle.js"); }
  return q.rechtVon(profil);
}
