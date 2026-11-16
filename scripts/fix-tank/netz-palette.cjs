// FIX-TANK · point 0 — BANC RÉSEAU du monde palette (navigateur).
// En DEV, ?dev=ma&welt=palette : toute requête vers un hôte autre que 127.0.0.1 (ou localhost) → ROUGE (exit 1).
// Les hôtes externes sont COUPÉS par le banc lui-même : rien ne joint une base réelle, même si l'app fuit.
// Parcours : Heute, puis Tank, Material, Profil (ouvert par l'avatar).
// Usage : npx vite --port 5199 --strictPort & ; node scripts/fix-tank/netz-palette.cjs [port]
// Second verdict : la garde du client (lib/demoWeltNetz.js) n'a RIEN eu à retenir — chaque appelant se tait de lui-même
// en palette ; une requête retenue par le dernier filet est une fuite d'appelant → ROUGE.
// Mutants : ôter demoWeltFetch de supabase.js ET une garde d'appelant → ROUGE (hôte externe) ;
//           ôter la garde de listWeeksTables (planung.js) → ROUGE (retenue) ; celle d'eigeneUnterweisungen → ROUGE (retenue).
const { chromium } = require("playwright");
const port = process.argv[2] || "5199";
const LOKAL = new Set(["127.0.0.1", "localhost"]);
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 390, height: 900 }, timezoneId: "Europe/Berlin" });
  const fremd = [];
  await ctx.route("**/*", (r) => {
    const u = new URL(r.request().url());
    if (LOKAL.has(u.hostname)) return r.continue();
    fremd.push(u.hostname + u.pathname); return r.abort();
  });
  await ctx.routeWebSocket(/^wss?:\/\//, (ws) => { const u = new URL(ws.url()); if (LOKAL.has(u.hostname)) ws.connectToServer(); else fremd.push("ws " + u.hostname + u.pathname); });
  const p = await ctx.newPage();
  await p.clock.setFixedTime(new Date("2026-11-09T09:00:00Z"));
  await p.goto(`http://127.0.0.1:${port}/?dev=ma&welt=palette&mid=ma-13`, { waitUntil: "load" });
  await p.waitForSelector(".maapp", { timeout: 60000 });
  await p.waitForTimeout(6000);
  await p.evaluate(() => document.querySelectorAll('[aria-label="Schließen"],[aria-label="schließen"]').forEach((x) => x.click()));
  let uw = null;
  for (const tab of ["Tank", "Material", "Profil"]) {
    await p.getByRole("button", { name: /^Plan/ }).last().click().catch(() => {}); await p.waitForTimeout(500);
    if (tab === "Profil") {
      await p.locator('[data-anker="ma-avatar"], .mx-avb').first().click({ timeout: 5000 }); await p.waitForTimeout(600);
      const m = p.locator(".mx-sheet.on button").filter({ hasText: /Profil/ }).first(); if (await m.count()) await m.click();
      await p.waitForSelector(".mx-prof-page", { timeout: 15000 }); await p.waitForTimeout(3000);
      uw = await p.evaluate(() => { const s = document.querySelector("#pf-schul"); if (!s) return "kein #pf-schul"; const e = s.querySelector("[data-uw-stand], .mx-prof-u"); return e ? (e.getAttribute("data-uw-stand") || "zeilen") : s.innerText.slice(0, 120).replace(/\s+/g, " "); });
    } else {
      await p.getByRole("button", { name: new RegExp("^" + tab) }).last().click({ timeout: 10000 }); await p.waitForTimeout(4000);
    }
  }
  const retenues = await p.evaluate(() => window.__DEMO_WELT_RETENUES__ || 0);
  await b.close();
  const liste = [...new Set(fremd)];
  console.log(`netz-palette · fremde Hosts: ${liste.length}${liste.length ? " → " + liste.join(", ") : ""} · vom Client-Filet zurückgehalten: ${retenues} · Profil Unterweisungen: ${uw}`);
  process.exit(liste.length || retenues || /wird geladen|kein #pf-schul/.test(uw) ? 1 : 0);
})().catch((e) => { console.log("netz-palette · Fehler:", e.message.slice(0, 200)); process.exit(2); });
