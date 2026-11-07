// Sonde C.rel-trig : « Gesendet » avec des Anträge réels injectés AVANT le rendu (localStorage
// miroir), statuts canoniques d'antraege/timeline.js, textes longs ; 15 tailles. Rien n'est cloné.
const { chromium } = require("playwright");
const { spawn } = require("node:child_process");
const ROOT = process.argv[2]; const PORT = 5197;
const G = [[320,568],[360,740],[375,812],[390,844],[414,896],[430,932],[568,320],[844,390],[600,960],[768,1024],[1024,768],[1180,820],[1280,800],[1440,900],[1920,1080]];
const N = "Dorian Hellmann";
const A = [
  { id: "a1", typ: "urlaub", name: N, status: "beantragt", von: "2026-11-19", bis: "2026-11-20", erstellt: "2026-11-02T08:00:00Z" },
  { id: "a2", typ: "korrektur", name: N, status: "rueckfrage", von: "2026-11-06", erstellt: "2026-11-07T08:00:00Z" },
  { id: "a3", typ: "urlaub", name: N, status: "abgelehnt", von: "2026-11-23", bis: "2026-11-27", erstellt: "2026-11-05T08:00:00Z" },
  { id: "a4", typ: "vorschuss", name: N, status: "abgezogen", erstellt: "2026-10-20T08:00:00Z" },
  { id: "a5", typ: "tausch", name: N, status: "entfallen", von: "2026-11-10", erstellt: "2026-11-01T08:00:00Z" },
  { id: "a6", typ: "tausch", name: N, status: "kollege", von: "2026-11-12", erstellt: "2026-11-03T08:00:00Z" },
  { id: "a7", typ: "Sonderurlaub wegen Umzug in eine andere Stadt mit sehr langem Typnamen ohneLeerzeichenAbcdefghijklmnop", name: N, status: "genehmigt", von: "2026-12-01", bis: "2026-12-02", erstellt: "2026-11-04T08:00:00Z" },
  { id: "x1", typ: "urlaub", name: "Anna Fremd", status: "beantragt", von: "2026-11-19", erstellt: "2026-11-02T08:00:00Z" },
];
const env = { ...process.env, VITE_SUPABASE_URL_STAGING: "http://127.0.0.1:9", VITE_SUPABASE_KEY_STAGING: "dummy" };
(async () => {
  const vite = spawn("npx", ["vite", "--port", String(PORT), "--host", "127.0.0.1", "--strictPort"], { cwd: ROOT, stdio: "ignore", env });
  const URL_MA = `http://127.0.0.1:${PORT}/?dev=ma&mid=dorian-hellmann&welt=ma`;
  for (let i = 0; i < 80; i++) { try { if ((await fetch(URL_MA)).ok) break; } catch {} await new Promise((r) => setTimeout(r, 500)); }
  const b = await chromium.launch(); const out = [];
  for (const [w, h] of G) {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    await p.route(/MaGesendet\.jsx/, async (route) => { const r = await route.fetch(); let t = await r.text(); const n0 = t.length; t = t.replace(/sGet\(\s*"state:antraege",\s*\[\]\s*\)/, JSON.stringify(A)); if (t.length === n0) console.error("REMPLACEMENT RATÉ"); await route.fulfill({ response: r, body: t }); });
    await p.goto(URL_MA); await p.waitForTimeout(2500);
    await p.locator(".maapp .tabbar button").filter({ hasText: /^\s*[^\w]*Team\s*\d*\s*$/ }).first().dispatchEvent("click");
    await p.waitForTimeout(800);
    await p.locator(".maapp .seg2 button").filter({ hasText: "Gesendet" }).first().dispatchEvent("click");
    await p.waitForTimeout(1200);
    const r = await p.evaluate((vw) => {
      const bl = document.querySelector('[data-anker="team.gesendet"]'); if (!bl) return { da: false };
      const de = document.documentElement; let rechts = 0, abgeschnitten = 0;
      for (const e of bl.querySelectorAll("*")) { const q = e.getBoundingClientRect(); if (q.width && (q.right > vw + 1 || q.left < -1)) rechts++; if (e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflow !== "visible") abgeschnitten++; }
      const karten = [...bl.querySelectorAll("[data-anker='gesendet-karte']")].map((k) => k.querySelector("b").textContent + " | " + [...k.querySelectorAll(".mages-s span")].map((s) => (s.className.includes("on") ? "●" : "○") + s.textContent).join(" "));
      return { da: true, ueber: de.scrollWidth - de.clientWidth, rechts, abgeschnitten, n: karten.length, karten };
    }, w);
    out.push({ w, h, ...r });
    if (w === 390) await p.screenshot({ path: process.argv[3] + "/gesendet-390.png", fullPage: true });
    await p.close();
  }
  await b.close(); vite.kill();
  for (const r of out) console.log(JSON.stringify({ w: r.w, h: r.h, da: r.da, ueber: r.ueber, rechts: r.rechts, abgeschnitten: r.abgeschnitten, n: r.n }));
  console.log("KARTEN@390", JSON.stringify(out.find((r) => r.w === 390)?.karten, null, 1));
  process.exit(0);
})();
