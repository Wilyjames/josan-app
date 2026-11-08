// Sonde C.rel-trig : « Tausch an mich » avec le VRAI tauschRepository ; seules les RPC Supabase
// sont simulées au réseau (team_tausch_lesen / team_tausch_antworten). 15 tailles + double tap.
const { chromium } = require("playwright"); const { spawn } = require("node:child_process");
const ROOT = process.argv[2]; const OUT = process.argv[3]; const PORT = 5195;
const G = [[320,568],[360,740],[375,812],[390,844],[414,896],[430,932],[568,320],[844,390],[600,960],[768,1024],[1024,768],[1180,820],[1280,800],[1440,900],[1920,1080]];
const LESEN = { sicht: "ma", eintraege: [
  { id: "t1", status: "vorgeschlagen", fuer_dich: true, von: { name: "Maximilian-Alexander von Mustermann-Überlangername" }, schicht: { woche: "KW46", bi: 0, d: 2, pi: 0 }, grund: "Arzttermin am Vormittag wegen einer Nachuntersuchung, danke dir sehr für die Hilfe!!!ohneLeerzeichenAbcdefghijklmnopqrstuvwxyz" },
  { id: "t2", status: "vorgeschlagen", fuer_dich: true, von: { name: "Ida" }, schicht: { woche: "KW47", bi: 1, d: 9, pi: 0 }, grund: "" },
  { id: "t3", status: "angenommen", fuer_dich: false, von: { name: "Nicht für mich" }, schicht: { woche: "KW46", d: 1 } } ] };
const env = { ...process.env, VITE_SUPABASE_URL_STAGING: "http://127.0.0.1:9", VITE_SUPABASE_KEY_STAGING: "dummy" };
(async () => {
  const vite = spawn("npx", ["vite", "--port", String(PORT), "--host", "127.0.0.1", "--strictPort"], { cwd: ROOT, stdio: "ignore", env });
  const U = `http://127.0.0.1:${PORT}/?dev=ma&mid=timon-neuber&welt=ma`;
  for (let i = 0; i < 80; i++) { try { if ((await fetch(U)).ok) break; } catch {} await new Promise((r) => setTimeout(r, 500)); }
  const b = await chromium.launch(); const res = [];
  const seite = async (w, h, zaehler) => {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    await p.exposeFunction("__rpcAntworten", async (args) => { zaehler.n++; zaehler.bodies.push(args); await new Promise((x) => setTimeout(x, 900)); return zaehler.n === 1 ? { data: null, error: { code: "08006", message: "Netzwerkfehler" } } : { data: null, error: { code: "55000", message: "nicht offen" } }; });
    await p.route("**/modules/anforderungen/tauschRepository.js*", async (route) => { const r = await route.fetch(); let t = await r.text(); const n0 = t.length;
      t = t.replace(/await import\(["'][^"']*supabase\.js["']\)/, `({ supabase: { rpc: async (name, args) => name === "team_tausch_lesen" ? { data: ${JSON.stringify(LESEN)}, error: null } : name === "team_tausch_antworten" ? window.__rpcAntworten(args) : { data: null, error: { code: "42501" } } } })`);
      if (t.length === n0) console.error("REMPLACEMENT RATÉ"); await route.fulfill({ response: r, body: t }); });
    p.on("request", (q) => { if (/rpc|tausch/.test(q.url())) console.error("REQ", q.method(), q.url().slice(0, 120)); }); p.on("pageerror", (e) => console.error("PAGEERR", e.message.slice(0, 120)));
    await p.goto(U); await p.waitForTimeout(2500);
    await p.locator(".maapp .tabbar button").filter({ hasText: /Team/ }).first().dispatchEvent("click"); await p.waitForTimeout(700);
    await p.locator(".maapp .seg2 button").filter({ hasText: "Für dich" }).first().dispatchEvent("click"); await p.waitForTimeout(1500);
    return p;
  };
  for (const [w, h] of G.slice(0,0)) {
    const z = { n: 0, bodies: [] }; const p = await seite(w, h, z);
    const r = await p.evaluate((vw) => {
      const ks = [...document.querySelectorAll("[data-anker='fuer-dich-tausch']")]; const de = document.documentElement; let rechts = 0, verdeckt = 0;
      for (const k of ks) for (const e of k.querySelectorAll("*")) { const q = e.getBoundingClientRect(); if (q.width && (q.right > vw + 1 || q.left < -1)) rechts++; if (e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflow !== "visible") verdeckt++; }
      const btn = ks.flatMap((k) => [...k.querySelectorAll("button")]).map((x) => Math.round(x.getBoundingClientRect().height));
      return { n: ks.length, ueber: de.scrollWidth - de.clientWidth, rechts, verdeckt, minTap: btn.length ? Math.min(...btn) : null, texte: ks.map((k) => k.querySelector("small").textContent.slice(0, 60)) };
    }, w);
    res.push({ w, h, ...r }); if (w === 390) await p.screenshot({ path: OUT + "/tausch-390.png", fullPage: true }); await p.close();
  }
  // double tap : deux taps rapides sur Annehmen de t1, puis Annehmen+Ablehnen
  const z = { n: 0, bodies: [] }; const p = await seite(390, 844, z); const toasts = [];
  p.on("console", () => {});
  const ann = p.locator("[data-anker='fuer-dich-tausch']").first().locator("button").filter({ hasText: "Annehmen" });
  const abl = p.locator("[data-anker='fuer-dich-tausch']").first().locator("button").filter({ hasText: "Ablehnen" });
  await ann.click(); await p.waitForTimeout(2500);
  toasts.push("après échec : Annehmen disabled=" + await ann.isDisabled() + " Ablehnen disabled=" + await abl.isDisabled());
  await ann.click({ timeout: 1500 }).catch((e) => toasts.push("réessai impossible: " + e.message.slice(0, 50))); await p.waitForTimeout(1500);
  const toastTxt = await p.evaluate(() => [...document.querySelectorAll(".toast, [class*=toast]")].map((e) => e.textContent.trim()).filter(Boolean).slice(0, 6));
  await b.close(); vite.kill();
  for (const r of res) console.log(JSON.stringify(r));
  console.log("DOUBLE-TAP appels antworten =", z.n, JSON.stringify(z.bodies), "| toasts:", JSON.stringify(toastTxt), JSON.stringify(toasts));
  process.exit(0);
})();
