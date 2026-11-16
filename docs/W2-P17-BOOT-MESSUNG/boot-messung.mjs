// Messung P17 : Zeit vom Login-Klick bis zum ersten benutzbaren Fachbildschirm.
// 26.10.2026 · W2-P17 : unminifizierter Build (`npx vite build --minify false --outDir <d>`,
// `npx vite preview --outDir <d> --port 46xx`), Host x.staging.localhost → Staging.
// Passwort NUR aus env JOSAN_V10_KAMPAGNE_PASSWORT, nie ausgegeben.
// Aufruf: node boot-messung.mjs <port> <rolle|p-konto> <label> [shot]   (RT=1 : CDP-Wartezeit/TTFB auf stderr)
import { chromium } from "playwright";
const [port, rolle, label, shot] = process.argv.slice(2);
const pw = process.env.JOSAN_V10_KAMPAGNE_PASSWORT;
const MAIL = rolle.startsWith("p-") ? `${rolle}@josan-test.invalid` : `p-rolle-${rolle}@josan-test.invalid`;
const istMa = rolle === "mitarbeiter" || /-m\d+$/.test(rolle);
const browser = await chromium.launch({ args: ["--no-sandbox"] });
const ctx = await browser.newContext({ viewport: istMa ? { width: 400, height: 850 } : { width: 1600, height: 1000 } });
const page = await ctx.newPage();
let t0 = 0;
const proto = {};
const cdp = await ctx.newCDPSession(page);
await cdp.send("Network.enable");
const cdpT = {}; const cdpR = []; const cdpU = {}; const groesse = {};
cdp.on("Network.requestWillBeSent", (e) => { cdpU[e.requestId] = e.request.url; });
cdp.on("Network.loadingFinished", (e) => { const u = cdpU[e.requestId] || ""; if (!/supabase\.co/.test(u) || !t0) return; const k = /plan%3Aweek|plan:week|plan_woche_lesen/.test(u) ? "wochen" : /key=eq\.state/.test(u) ? "states" : "rest"; groesse[k] = (groesse[k] || 0) + e.encodedDataLength; });
cdp.on("Network.requestWillBeSent", (e) => { cdpT[e.requestId] = e.timestamp; });
cdp.on("Network.responseReceived", (e) => { const t = e.response.timing; if (t && /supabase\.co/.test(e.response.url) && cdpT[e.requestId]) cdpR.push({ n: decodeURIComponent(e.response.url).replace(/^.*?(key=eq\.|rpc\/|rest\/v1\/|auth\/v1\/)/, "").slice(0, 34), w: Math.round((t.requestTime - cdpT[e.requestId]) * 1000 + t.sendStart), ttfb: Math.round(t.receiveHeadersEnd - t.sendEnd) }); });
cdp.on("Network.responseReceived", (e) => { if (/supabase\.co/.test(e.response.url)) proto[e.response.protocol] = (proto[e.response.protocol] || 0) + 1; });
const reqs = [];
page.on("request", (r) => { if (t0) r._t = Date.now() - t0; });
page.on("requestfinished", (r) => {
  if (!t0 || r._t == null) return;
  const u = decodeURIComponent(r.url());
  if (!/supabase\.co/.test(u)) return;
  const k = (/key=eq\.([^&]+)/.exec(u) || /\/rpc\/([^?]+)/.exec(u) || /\/rest\/v1\/([^?]+)/.exec(u) || /\/auth\/v1\/([^?]+)/.exec(u) || [null, u.slice(0, 80)])[1];
  reqs.push({ k, s: r._t, e: Date.now() - t0 });
});
await page.goto(`http://x.staging.localhost:${port}/`, { waitUntil: "domcontentloaded" });
await page.waitForSelector("input[type=email]", { timeout: 60000 });
if (!istMa) { await page.getByText("Disposition", { exact: true }).first().click(); await page.waitForTimeout(300); }
await page.fill("input[type=email]", MAIL);
await page.fill("input[type=password]", pw);
t0 = Date.now();
await page.evaluate(() => document.querySelector("form button[type=submit]").click());
const ev = {};
const deadline = Date.now() + 90000;
while (Date.now() < deadline) {
  const s = await page.evaluate(() => {
    const t = (document.body && document.body.innerText) || "";
    return {
      boot: !!document.querySelector(".boot"),
      profilwahl: !!document.querySelector(".pw-h1"),
      nav: !!document.querySelector("nav.side-nav"),
      menue: t.includes("Mein Konto") && t.includes("Showroom"),
      wochenplan: !!document.querySelector(".plan-toolbar, .wm-card"),
      txt: t.slice(0, 120),
    };
  }).catch(() => null);
  const dt = Date.now() - t0;
  if (s) {
    if (s.boot && ev.bootAn == null) ev.bootAn = dt;
    if (ev.bootAn != null && !s.boot && ev.bootAus == null) { ev.bootAus = dt; ev.txtNachBoot = s.txt; }
    if (s.profilwahl && ev.profilwahl == null) ev.profilwahl = dt;
    if (s.nav && ev.nav == null) ev.nav = dt;
    if (s.menue && ev.menue == null) ev.menue = dt;
    if (s.wochenplan && ev.wochenplan == null) ev.wochenplan = dt;
    if (ev.bootAus != null && dt > ev.bootAus + 8000) break;
  }
  await new Promise((r) => setTimeout(r, 40));
}
const rt = await page.evaluate(() => performance.getEntriesByType("resource").filter((e) => /supabase\.co/.test(e.name)).map((e) => ({ n: decodeURIComponent(e.name).replace(/^.*?(key=eq\.|rpc\/|rest\/v1\/|auth\/v1\/)/, "").slice(0, 40), f: Math.round(e.fetchStart), q: Math.round(e.requestStart - e.fetchStart), ttfb: Math.round(e.responseStart - e.requestStart), dl: Math.round(e.responseEnd - e.responseStart) })));
if (process.env.RT) console.error(JSON.stringify(cdpR));
if (shot) await page.screenshot({ path: shot });
const bootReqs = reqs.filter((r) => r.s <= (ev.bootAus || 1e9)).sort((a, b) => a.s - b.s);
console.log(JSON.stringify({ label, rolle, ev, proto, groesse, nBoot: bootReqs.length, nAlle: reqs.length,
  bootReqs: bootReqs.map((r) => `${r.s}-${r.e} ${r.k}`) }));
await browser.close();
