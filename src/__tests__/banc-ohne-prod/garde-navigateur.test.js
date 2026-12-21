// ============================================================
//  12.11.2026 · GARDE NAVIGATEUR — SENTINELLE (A.chef-lib, ordre A 06:28Z/06:42Z).
//  Un HeadlessChrome de banc a ouvert le realtime de la PROD : les conteneurs
//  portent les variables de prod, src/supabase.js retombe en dur sur la prod,
//  un vite de banc sur 127.0.0.1 se croit « produktion », et page.route ne
//  coupe pas les WebSocket. Ce banc prouve que la garde
//  (scripts/lib/banc-ohne-prod.mjs, branchée dans vite.config.js et
//  src/__tests__/setup-banc-ohne-prod.mjs) ferme les trois portes :
//   ① l'environnement d'un serveur `serve` n'a plus d'adresse Supabase réelle ;
//   ② `vite preview` refuse un dist/ qui en porte une ;
//   ③ un VRAI vite + un VRAI Chromium (famille B : vite dev sur 127.0.0.1) :
//      le module client sert l'adresse morte, rien ne part vers *.supabase.co,
//      et un fetch ou un WebSocket forcé vers un Supabase réel est COUPÉ et noté.
//  L'hôte « réel » est INVENTÉ (zzzz…supabase.co) : jamais l'adresse de prod.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { FAUX_URL, FAUX_KEY, umgebungEntschaerfen, distPruefen, bancOhneProd, istEchterSupabaseHost } from "../../../scripts/lib/banc-ohne-prod.mjs";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const ECHT = "https://zzzzzzzzzzzzzzzzzzzz.supabase.co";   // inventé, de la forme d'un projet réel

describe("① l'environnement d'un serveur de banc", () => {
  it("une adresse réelle (conteneur) est remplacée par l'adresse morte, sa clé aussi", () => {
    const env = { VITE_SUPABASE_URL_PRODUKTION: ECHT, VITE_SUPABASE_KEY_PRODUKTION: "sb_publishable_echt", VITE_SUPABASE_URL_STAGING: ECHT, VITE_SUPABASE_KEY_STAGING: "x" };
    const ersetzt = umgebungEntschaerfen(env);
    expect(ersetzt.sort()).toEqual(["VITE_SUPABASE_URL_PRODUKTION", "VITE_SUPABASE_URL_STAGING"]);
    expect(env.VITE_SUPABASE_URL_PRODUKTION).toBe(FAUX_URL);
    expect(env.VITE_SUPABASE_KEY_PRODUKTION).toBe(FAUX_KEY);
    expect(env.VITE_SUPABASE_URL_STAGING).toBe(FAUX_URL);
    expect(env.VITE_UMGEBUNG).toBe("test");
  });
  it("sans variable : la production est posée MORTE (le repli codé en dur de supabase.js ne sert plus)", () => {
    const env = {};
    umgebungEntschaerfen(env);
    expect(env.VITE_SUPABASE_URL_PRODUKTION).toBe(FAUX_URL);
    expect(env.VITE_SUPABASE_URL).toBe(FAUX_URL);
    expect(env.VITE_SUPABASE_URL_STAGING).toBeUndefined();
  });
  it("le faux monde d'un banc (bank.supabase.co, 127.0.0.1) est GARDÉ", () => {
    const env = { VITE_SUPABASE_URL_STAGING: "https://bank.supabase.co", VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank", VITE_SUPABASE_URL: "http://127.0.0.1:54321" };
    umgebungEntschaerfen(env);
    expect(env.VITE_SUPABASE_URL_STAGING).toBe("https://bank.supabase.co");
    expect(env.VITE_SUPABASE_KEY_STAGING).toBe("sb_publishable_bank");
    expect(env.VITE_SUPABASE_URL).toBe("http://127.0.0.1:54321");
    expect(istEchterSupabaseHost("bank.supabase.co")).toBe(false);
    expect(istEchterSupabaseHost("zzzzzzzzzzzzzzzzzzzz.supabase.co")).toBe(true);
  });
  it("le serveur de CE banc (vitest) tourne déjà sans adresse réelle", () => {
    for (const k of ["VITE_SUPABASE_URL_PRODUKTION", "VITE_SUPABASE_URL", "VITE_SUPABASE_URL_STAGING"]) {
      const v = process.env[k];
      if (v) expect(istEchterSupabaseHost(new URL(v).hostname), k).toBe(false);
    }
  });
});

describe("② vite preview refuse un dist/ qui porte une adresse réelle", () => {
  let dir;
  beforeAll(() => { dir = fs.mkdtempSync(path.join(os.tmpdir(), "banc-ohne-prod-")); fs.mkdirSync(path.join(dir, "dist", "assets"), { recursive: true }); });
  afterAll(() => { fs.rmSync(dir, { recursive: true, force: true }); });
  it("adresse réelle → refus, faux monde → servi", () => {
    const js = path.join(dir, "dist", "assets", "index.js");
    fs.writeFileSync(js, `const u="${ECHT}";`);
    expect(distPruefen(path.join(dir, "dist"))).toEqual(["assets/index.js"]);
    const plugin = bancOhneProd();
    expect(() => plugin.config({ root: dir }, { command: "serve", isPreview: true })).toThrow(/vite preview REFUSÉ/);
    fs.writeFileSync(js, `const u="https://bank.supabase.co";const v="${FAUX_URL}";`);
    expect(distPruefen(path.join(dir, "dist"))).toEqual([]);
    expect(() => plugin.config({ root: dir }, { command: "serve", isPreview: true })).not.toThrow();
  });
  it("vite build de déploiement (quatre variables posées) : rien n'est touché — train 34, le build sans elles échoue (build-ohne-variablen.test.js)", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "banc-ohne-prod-build-"));
    fs.writeFileSync(path.join(dir, ".env"), ["VITE_SUPABASE_URL_PRODUKTION=https://zzzzprodbancinvente.supabase.co", "VITE_SUPABASE_KEY_PRODUKTION=sb_publishable_invente_p",
      "VITE_SUPABASE_URL_STAGING=https://zzzzstagbancinvente.supabase.co", "VITE_SUPABASE_KEY_STAGING=sb_publishable_invente_s", ""].join("\n"));
    const env = { ...process.env };
    expect(bancOhneProd().config({ root: dir }, { command: "build", isPreview: false, mode: "production" })).toBeUndefined();
    expect(process.env).toEqual(env);
  });
});

const CHROME = [process.env.CHROME_PATH, "/opt/pw-browsers/chromium"].find((p) => p && fs.existsSync(p));
describe("③ un vrai vite, un vrai Chromium : rien ne sort vers un Supabase réel", () => {
  let server, browser, url;
  const alt = {};
  beforeAll(async () => {
    // le conteneur : une adresse « de prod » dans l'environnement, comme le 12.11
    for (const k of ["VITE_SUPABASE_URL_PRODUKTION", "VITE_SUPABASE_KEY_PRODUKTION"]) alt[k] = process.env[k];
    process.env.VITE_SUPABASE_URL_PRODUKTION = ECHT; process.env.VITE_SUPABASE_KEY_PRODUKTION = "sb_publishable_echt";
    const { createServer } = await import("vite");
    server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error",
      server: { host: "127.0.0.1", port: 0, strictPort: false, hmr: false } });
    await server.listen();
    url = `http://127.0.0.1:${server.httpServer.address().port}`;
    const { chromium } = await import("playwright");
    browser = await chromium.launch(CHROME && !CHROME.endsWith("pw-browsers/chromium") ? { executablePath: CHROME } : {});
  }, 120000);
  afterAll(async () => {
    if (browser) await browser.close();
    if (server) await server.close();
    for (const [k, v] of Object.entries(alt)) { if (v == null) delete process.env[k]; else process.env[k] = v; }
  });

  it("le module client sert l'adresse MORTE, jamais celle de l'environnement", async () => {
    const r = await server.transformRequest("/src/supabase.js");
    expect(r.code).toContain(FAUX_URL);
    expect(r.code).not.toContain("zzzzzzzzzzzzzzzzzzzz");
  }, 60000);

  it("le chargement de l'app ne joint aucun *.supabase.co ; un fetch et un WebSocket forcés sont COUPÉS et notés", async () => {
    const versuche = globalThis.__bancOhneProdVersuche;
    expect(Array.isArray(versuche), "le setup setup-banc-ohne-prod.mjs est posé").toBe(true);
    const ctx = await browser.newContext({ serviceWorkers: "block" });
    const page = await ctx.newPage();
    const raus = [];
    page.on("request", (q) => { try { if (new URL(q.url()).hostname.endsWith("supabase.co")) raus.push(q.url()); } catch { /* data: */ } });
    page.on("websocket", (w) => { try { if (new URL(w.url()).hostname.endsWith("supabase.co")) raus.push(w.url()); } catch { /* */ } });
    await page.goto(`${url}/`, { waitUntil: "domcontentloaded", timeout: 90000 });
    await page.waitForTimeout(3000);
    expect(versuche.filter((v) => !v.includes("zzzz")), "l'app chargée n'a tenté aucun Supabase réel").toEqual([]);
    const ergebnis = await page.evaluate(async (echt) => {
      const out = {};
      try { await fetch(`${echt}/rest/v1/app_state?select=k`); out.fetch = "parti"; } catch { out.fetch = "coupe"; }
      out.ws = await new Promise((ok) => {
        let s; try { s = new WebSocket(`${echt.replace("https", "wss")}/realtime/v1/websocket?vsn=1.0.0`); } catch { ok("coupe"); return; }
        s.onopen = () => setTimeout(() => ok(s.readyState === 1 ? "offen" : "coupe"), 300);
        s.onclose = () => ok("coupe"); s.onerror = () => ok("coupe");
        setTimeout(() => ok("coupe"), 5000);
      });
      return out;
    }, ECHT);
    await page.waitForTimeout(300);
    expect(ergebnis.fetch).toBe("coupe");
    expect(ergebnis.ws).not.toBe("offen");
    const notiert = versuche.splice(0);
    expect(notiert.some((v) => v.startsWith("http ") && v.includes("zzzz")), notiert.join(" · ")).toBe(true);
    expect(notiert.some((v) => v.startsWith("ws ") && v.includes("zzzz")), notiert.join(" · ")).toBe(true);
    await ctx.close();
  }, 150000);
});
