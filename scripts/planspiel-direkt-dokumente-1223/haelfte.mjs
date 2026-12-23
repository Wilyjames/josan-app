// K4 · 23.12.2026 — une copie des modules de l'app en Node, reliée à la base inventée par HTTP local. Importée par le fil principal (la ville)
// et par un fil à part (l'appareil qui dépose) : deux mémoires séparées, comme deux navigateurs.
import path from "node:path";
import { isMainThread, parentPort, workerData } from "node:worker_threads";

export async function haelfte({ name, port, wurzel, tmp, passwort }) {
  process.env.TZ = "Europe/Berlin";
  Object.assign(process.env, { VITE_UMGEBUNG: "staging", VITE_SUPABASE_URL_STAGING: "https://bank.supabase.co", VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank", VITE_SUPABASE_URL_PRODUKTION: "http://127.0.0.1:9", VITE_SUPABASE_KEY_PRODUKTION: "bidon", VITE_SUPABASE_URL: "http://127.0.0.1:9", VITE_SUPABASE_KEY: "bidon" });
  const echt = globalThis.fetch, fremd = new Set(), zahl = { rufe: 0 };
  globalThis.fetch = async (url, init = {}) => {
    const u = typeof url === "string" ? url : url.url || String(url), m = /^https:\/\/bank\.supabase\.co(\/(rest|auth)\/v1\/.*)$/.exec(u);
    if (!m) { fremd.add(u.slice(0, 80)); throw new TypeError("kein Netz"); }
    zahl.rufe++; return echt(`http://127.0.0.1:${port}${m[1]}`, { method: init.method || "GET", headers: init.headers, body: init.body });
  };
  await import("./huelle.mjs");
  const { createServer } = await import("vite");
  const vite = await createServer({ root: wurzel, cacheDir: path.join(tmp, "vite-" + name), logLevel: "error", mode: "development", server: { middlewareMode: true, hmr: false, ws: false, watch: null }, appType: "custom", optimizeDeps: { noDiscovery: true, include: [] } });
  const L = (p) => vite.ssrLoadModule(p), { supabase: sb } = await L("/src/supabase.js");
  const an = async (drole) => { await sb.auth.signOut().catch(() => {}); const r = await sb.auth.signInWithPassword({ email: `p-rolle-${drole}@bank.test`, password: passwort }); if (r.error) throw new Error(r.error.message); };
  return { L, sb, an, fremd, zahl, zu: () => vite.close() };
}

if (!isMainThread && workerData && workerData.k4) {
  process.on("unhandledRejection", () => {});
  const h = await haelfte(workerData.k4), F = Object.getPrototypeOf(async function () {}).constructor;
  parentPort.on("message", async ({ nr, text, x }) => { try { parentPort.postMessage({ nr, r: JSON.parse(JSON.stringify((await new F("L", "an", "sb", "x", text)(h.L, h.an, h.sb, x)) ?? null)) }); } catch (e) { parentPort.postMessage({ nr, fehler: String((e && e.message) || e) }); } });
  parentPort.postMessage({ bereit: true });
}
