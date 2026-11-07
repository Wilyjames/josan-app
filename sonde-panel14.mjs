// C.rel-k4 · tête MA 2 : panneau « Alles zur Schicht » ouvert (14 tailles), Échap / fond / Schließen,
// « Heute frei » (compte sans Schicht) et la frise Tank. Usage : node panel14.mjs <worktree> <port>
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
const ROOT = process.argv[2]; const PORT = +process.argv[3] || 5341;
const { chromium } = createRequire(ROOT + "/package.json")("playwright");
const vite = spawn("npx", ["vite", "--port", String(PORT), "--host", "127.0.0.1", "--strictPort"], { cwd: ROOT, stdio: "ignore" });
const U = (mid) => `http://127.0.0.1:${PORT}/?dev=ma&mid=${mid}&welt=ma`;
const G = [[320,568],[360,740],[375,667],[375,812],[390,844],[414,896],[430,932],[568,320],[844,390],[768,1024],[1024,768],[1280,800],[1440,900],[1920,1080]];
const T0 = new Date("2026-11-10T10:00:00+01:00");
for (let i = 0; i < 80; i++) { try { if ((await fetch(U("x"))).ok) break; } catch {} await new Promise((r) => setTimeout(r, 750)); }
const allgemein = ({ vw, vh }) => {
  const de = document.documentElement;
  const imScroll = (e) => { for (let x = e.parentElement; x && x !== document.body; x = x.parentElement) { const o = getComputedStyle(x).overflowX; if ((o === "auto" || o === "scroll") && x.scrollWidth > x.clientWidth + 1) return true; } return false; };
  const raus = [...document.querySelectorAll(".maapp *")].filter((e) => { const c = getComputedStyle(e); if (c.display === "none" || c.visibility === "hidden") return false; const r = e.getBoundingClientRect(); if (r.width < 1 || r.height < 1) return false; return (r.right > vw + 1 || r.left < -1) && !imScroll(e); });
  return { ueber: Math.max(0, de.scrollWidth - vw), raus: raus.length, rausBsp: raus.slice(0, 3).map((e) => String(e.className).slice(0, 40)) };
};
const panelMessen = ({ vw, vh }) => {
  const sh = document.querySelector(".mc-sheet"); if (!sh) return { offen: false };
  const r = sh.getBoundingClientRect(); const cs = getComputedStyle(sh);
  const s = document.querySelector("[data-anker='heute.panel.schliessen']"); const q = s && s.getBoundingClientRect();
  let schliessenOk = false;
  if (q) { const at = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2); schliessenOk = !!at && (at === s || s.contains(at)) && q.top >= 0 && q.bottom <= vh && q.left >= 0 && q.right <= vw; }
  const knoepfe = [...sh.querySelectorAll("button, a[href]")]; let blockiert = 0;
  for (const e of knoepfe) { e.scrollIntoView({ block: "nearest", behavior: "instant" }); const b = e.getBoundingClientRect(); const at = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); if (!(at && (at === e || e.contains(at))) || b.bottom > vh || b.top < 0) blockiert++; }
  return { offen: true, imFenster: r.left >= -1 && r.right <= vw + 1 && r.top >= -1 && r.bottom <= vh + 1, hoeheOk: r.height <= vh + 1, scrollbar: sh.scrollHeight > sh.clientHeight ? cs.overflowY : "pas-besoin", schliessenOk, blockiert, n: knoepfe.length };
};
const b = await chromium.launch(); const out = []; const fehler = [];
try {
  for (const [w, h] of G) {
    // 1) Dorian (Schichten de démo) : chaque ligne du panneau
    const ctx = await b.newContext({ viewport: { width: w, height: h } }); const p = await ctx.newPage();
    await p.clock.install({ time: T0 });
    await p.goto(U("dorian-hellmann"), { waitUntil: "load" }).catch(() => {});
    await p.waitForSelector(".maapp", { timeout: 30000 }).catch(() => {}); await p.waitForTimeout(2500);
    await p.locator(".maapp .tabbar button").filter({ hasText: /Heute/ }).first().click({ timeout: 12000 }).catch(() => fehler.push(w + "x" + h + " heute-klick"));
    await p.waitForTimeout(800);
    const zeilen = await p.locator("[data-anker='heute.alles-zur-schicht.zeile'][aria-haspopup='dialog']").evaluateAll((L) => L.map((e) => e.dataset.k));
    if (!zeilen.length) fehler.push(w + "x" + h + " keine-zeilen");
    for (const k of zeilen) {
      const z = p.locator(`[data-anker='heute.alles-zur-schicht.zeile'][data-k='${k}']`);
      for (const weg of ["esc", "grund", "schliessen"]) {
        try { await z.click({ timeout: 8000 }); } catch { fehler.push(`${w}x${h} ${k} zeile-verdeckt`); break; }
        await p.waitForTimeout(250);
        const m = { w, h, k, weg, ...(await p.evaluate(panelMessen, { vw: w, vh: h })), ...(await p.evaluate(allgemein, { vw: w, vh: h })) };
        if (weg === "esc") await p.keyboard.press("Escape");
        else if (weg === "grund") await p.mouse.click(3, 3);
        else await p.locator("[data-anker='heute.panel.schliessen']").click({ timeout: 4000 }).catch(() => fehler.push(`${w}x${h} ${k} schliessen-klick`));
        await p.waitForTimeout(200);
        m.zu = !(await p.locator(".mc-sheet").count());
        out.push(m);
      }
    }
    // 2) frise Tank (Dorian)
    await p.locator(".maapp .tabbar button").filter({ hasText: /Tank/ }).first().click({ timeout: 12000 }).catch(() => fehler.push(w + "x" + h + " tank-klick"));
    await p.waitForTimeout(800);
    out.push({ w, h, k: "tank", frisen: await p.locator("[data-anker='kraftstoff.frise']").count(), ...(await p.evaluate(allgemein, { vw: w, vh: h })) });
    await ctx.close();
    // 3) Timon (sans Schicht) : « Heute frei »
    const c2 = await b.newContext({ viewport: { width: w, height: h } }); const q = await c2.newPage();
    await q.clock.install({ time: T0 });
    await q.goto(U("timon-neuber"), { waitUntil: "load" }).catch(() => {});
    await q.waitForSelector(".maapp", { timeout: 30000 }).catch(() => {}); await q.waitForTimeout(2500);
    await q.locator(".maapp .tabbar button").filter({ hasText: /Heute/ }).first().click({ timeout: 12000 }).catch(() => fehler.push(w + "x" + h + " heute-klick-timon"));
    await q.waitForTimeout(800);
    out.push({ w, h, k: "frei", frei: await q.locator("[data-anker='heute.frei']").count(), freiText: await q.locator("[data-anker='heute.frei']").innerText().catch(() => ""),
      tunTitel: await q.locator("#sx-ma-tun, .sx-erledigen h3, [data-anker='start.ma.heute'] h3").first().innerText().catch(() => ""), ...(await q.evaluate(allgemein, { vw: w, vh: h })) });
    await c2.close();
  }
} finally { await b.close(); vite.kill("SIGTERM"); }
const schlecht = out.filter((m) => m.ueber > 0 || m.raus > 0 || (m.offen === false && m.weg) || (m.offen && (!m.imFenster || !m.schliessenOk || m.blockiert > 0 || !m.zu)));
for (const s of schlecht.slice(0, 20)) console.log(JSON.stringify(s));
for (const f of fehler.slice(0, 20)) console.log("FEHLER", f);
console.log(JSON.stringify({ messungen: out.length, schlecht: schlecht.length, fehler: fehler.length, panels: out.filter((m) => m.offen).length, zeilenArten: [...new Set(out.filter((m) => m.weg).map((m) => m.k))], frisen: out.filter((m) => m.k === "tank").map((m) => m.frisen)[0], frei: out.find((m) => m.k === "frei") }));
process.exit(schlecht.length || fehler.length ? 1 : 0);
