// K1 · 23.12.2026 — les 16 événements dans un vrai Chromium : en tranches contre d'un bloc, même résultat, et combien de temps l'écran reste figé.
//   node scripts/planspiel-direkt-1223/szenarien-stau.mjs <eingang.json de gleich-kommt.mjs (EINGANG=…)>
import fs from "node:fs"; import { createRequire } from "node:module"; import { createServer } from "vite";
const { chromium } = createRequire(import.meta.url)("playwright"), E = fs.readFileSync(process.argv[2], "utf8"), TOT = "http://127.0.0.1:9";
Object.assign(process.env, { VITE_SUPABASE_URL_STAGING: TOT, VITE_SUPABASE_KEY_STAGING: "bidon", VITE_SUPABASE_URL_PRODUKTION: TOT, VITE_SUPABASE_KEY_PRODUKTION: "bidon" });
const vite = await createServer({ logLevel: "error", mode: "development", server: { port: 0, host: "127.0.0.1", hmr: false, watch: null }, plugins: [{ name: "leer", configureServer(s) { s.middlewares.use((q, a, w) => (q.url === "/k1-leer.html" ? (a.setHeader("content-type", "text/html"), a.end("<!doctype html><title>leer</title>")) : w())); } }] });
await vite.listen(); const url = vite.resolvedUrls.local[0], browser = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {}); let rc = 0;
for (const cpu of [1, 4]) {
  const page = await browser.newPage(); let fremd = 0; await page.route((u) => u.hostname !== "127.0.0.1", (r) => { fremd++; r.abort(); }); page.on("pageerror", (e) => console.log("SEITENFEHLER", e.message.slice(0, 200)));
  await page.goto(url + "k1-leer.html"); const cdp = await page.context().newCDPSession(page); await cdp.send("Emulation.setCPUThrottlingRate", { rate: cpu });
  const r = await page.evaluate(async (text) => {
    const { stand, karte } = JSON.parse(text), M = "/src/modules/", D = M + "planspielFassung/direkt/kommt/", P = M + "planspiel1215/host/plan1222/simkern/";
    (await import("/src/lib/schalterKarte.js")).schalterLeserSetzen(() => karte);
    const { szeneRoh } = await import(D + "szenen.js"), { szeneVon } = await import(D + "szene.js"), { eingangAusApp } = await import(P + "eingang.js"), SZ = await import(P + "szenarien.js"), { rechnen } = await import(P + "index.js"), liste = Object.entries(SZ.SZENARIEN);
    const EIN = eingangAusApp({ stand, katalog: (await import(M + "planspiel1215/lesen/ablaeufeKatalog1217.gen.json")).default }), szenenSpielen = async (l, E, m) => { const aus = []; for (const [id, titel] of l) aus.push(szeneVon(await szeneRoh(id, titel, E, m))); return aus; }, pause = () => new Promise((r) => setTimeout(r, 0)), mess = async (f) => { let zuletzt = performance.now(), stau = 0; const p = setInterval(() => { const n = performance.now(); stau = Math.max(stau, n - zuletzt - 10); zuletzt = n; }, 10), t = performance.now(), x = await f(); clearInterval(p); return { ms: Math.round(performance.now() - t), stau: Math.round(stau), x: JSON.stringify(x) }; };
    let n = 0; const mittel = { spielen: SZ.szenarioRechnen, rechnen: (...a) => { n++; return rechnen(...a); } }; await szenenSpielen(liste, EIN, mittel); n = 0;   // le premier tour chauffe le moteur
    const w = await mess(() => szenenSpielen(liste, EIN, mittel)), s = await mess(async () => { const aus = []; for (const [id] of liste) { aus.push(szeneVon(SZ.szenarioRechnen(id, EIN))); await pause(); } return aus; });
    return { gleich: w.x === s.x, laenge: w.x.length, rechnungen: n, tranchen: { ms: w.ms, stau: w.stau }, block: { ms: s.ms, stau: s.stau }, gelesen: JSON.parse(w.x).filter((q) => q.gelesen).length };
  }, E);
  console.log(`CPU ×${cpu}`, JSON.stringify(r), "fremde Aufrufe", fremd); if (!r.gleich || r.tranchen.stau > r.block.stau) rc = 1; await page.close();
}
await browser.close(); await vite.close(); process.exit(rc);
