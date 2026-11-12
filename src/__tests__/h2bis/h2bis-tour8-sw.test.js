// ============================================================
//  H2-bis · TOUR 8 (06.11.2026) — rejet de 4aeeb0f2c, MA-1 (PREUVE-T7).
//  Hors ligne, les deux gestes spur_zu_gross du bandeau étaient morts : ausstandDatei.js, chargé par
//  import(), formait un chunk à part, ni précaché (KERN, public/sw.js) ni demandé en ligne — et le
//  bandeau ne montre ces gestes QUE hors ligne.
//  Ce banc coupe VRAIMENT le réseau : build de PRODUCTION, `vite preview`, Chromium avec le VRAI /sw.js ;
//  la page est chargée deux fois en ligne (le SW prend la main et met les JS hachés en cache), puis le
//  réseau est coupé. Attendu : le code de ausstandDatei (ses gestes et ses phrases) est servi depuis le
//  cache, et aucun chunk « ausstandDatei-* » ne reste à aller chercher sur le réseau.
//  Lent (~2-4 min, build compris) ; sans Chromium il échoue explicitement.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { existsSync, rmSync, readdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import path from "node:path";
import process from "node:process";

const PFAD = [process.env.CHROME_PATH, "/opt/pw-browsers/chromium"].find((p) => p && existsSync(p));
const OUT = path.join(existsSync("/dev/shm") ? "/dev/shm" : process.cwd(), `h2b8-dist-${process.pid}`);
const SPUR = "Version des Kollegen behalten?";   // le titre de la boîte de kollegenVersionBehalten (ausstandDatei.js)
let server, browser, basis, befund;

beforeAll(async () => {
  execFileSync(process.execPath, ["node_modules/vite/bin/vite.js", "build", "--outDir", OUT, "--emptyOutDir", "--logLevel", "error"], { stdio: "pipe", timeout: 400_000, env: Object.fromEntries(Object.entries({ ...process.env, NODE_ENV: "production", VITE_SUPABASE_URL_STAGING: "https://bank.supabase.co", VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank" }).filter(([k]) => !/^VITEST|^VITE_SUPABASE_(URL|KEY)(_PRODUKTION)?$/.test(k))) });   // train 34 (A 06:42Z) : build de BANC — staging FAUSSE, la production posée morte par scripts/lib/banc-ohne-prod.mjs, jamais le temps réel de prod · sous vitest, NODE_ENV=test ferait un build sans PROD : pas de SW
  const chunks = readdirSync(path.join(OUT, "assets")).filter((n) => /^ausstandDatei-.*\.js$/.test(n));   // un chunk à part = à aller chercher au clic
  const { preview } = await import("vite");
  server = await preview({ logLevel: "silent", build: { outDir: OUT }, preview: { port: 0, strictPort: false, host: "127.0.0.1" } });
  basis = server.resolvedUrls.local[0].replace(/\/$/, "");
  const { chromium } = await import("playwright");
  browser = await chromium.launch({ ...(PFAD ? { executablePath: PFAD } : {}), args: ["--headless", "--no-sandbox", "--disable-gpu", "--disable-dev-shm-usage"] });
  const ctx = await browser.newContext();
  await ctx.route("**/*", (r) => (/^https?:\/\/(127\.0\.0\.1|localhost)/.test(r.request().url()) ? r.continue() : r.abort()));
  const p = await ctx.newPage();
  await p.goto(basis + "/", { waitUntil: "load" }); await p.waitForTimeout(4000);
  await p.reload({ waitUntil: "load" }); await p.waitForTimeout(6000);
  await ctx.setOffline(true);
  befund = await p.evaluate(async ({ SPUR, chunks }) => {
    const sw = !!(navigator.serviceWorker && navigator.serviceWorker.controller);
    const js = []; let mitCode = 0; const verweise = new Set();
    for (const k of await caches.keys()) {
      const c = await caches.open(k);
      for (const r of await c.keys()) {
        if (!new URL(r.url).pathname.endsWith(".js")) continue;
        js.push(r.url);
        const antwort = await c.match(r, { ignoreVary: true, ignoreSearch: true });   // hors ligne : ce que le SW sert au chargement du script
        const t = antwort ? await antwort.text() : "";
        if (t.includes(SPUR)) mitCode++;
        for (const m of t.matchAll(/ausstandDatei-[A-Za-z0-9_-]+\.js/g)) verweise.add(m[0]);
      }
    }
    const fehlend = [];
    for (const n of new Set([...verweise, ...chunks])) { const r = await caches.match(location.origin + "/assets/" + n, { ignoreVary: true, ignoreSearch: true }); if (!r || !r.ok) fehlend.push(n); }
    return { sw, js: js.map((u) => new URL(u).pathname), mitCode, verweise: [...verweise], chunks, fehlend };
  }, { SPUR, chunks });
  await ctx.close();
}, 600_000);

afterAll(async () => {
  try { if (browser) await browser.close(); } catch { /* */ }
  try { if (server) await new Promise((res) => server.httpServer.close(res)); } catch { /* */ }
  try { rmSync(OUT, { recursive: true, force: true }); } catch { /* */ }
});

describe("H2-bis tour 8 · MA-1 — hors ligne (build de prod + vrai SW), les gestes spur_zu_gross sont là", () => {
  it("le SW tient la page et des JS en cache (repère)", () => {
    expect(befund.sw, JSON.stringify(befund)).toBe(true);
    expect(befund.js.length).toBeGreaterThan(0);
  });
  it("réseau coupé : le code de ausstandDatei est servi depuis le cache", () => {
    expect(befund.mitCode, JSON.stringify(befund)).toBeGreaterThan(0);
  });
  it("réseau coupé : aucun chunk ausstandDatei-* à aller chercher qui manque", () => {
    expect(befund.fehlend, JSON.stringify(befund)).toEqual([]);
  });
});
