// Moteur de capture : app réelle en local, images nettes (2x) prises en boucle, doigt et repères notés pour le montage.
import { createRequire } from "node:module"; import fs from "node:fs";
const require = createRequire("/home/user/josan-app/"); const { chromium } = require("playwright");
export const S = "/tmp/claude-0/-home-user-josan-app/ea299af2-fbf9-58ad-a2b4-98bbed64ffc7/scratchpad/";
const W = 390, H = 844;
const ease = (t) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export async function start(name, { path = "/ma/heute", mid = "ma-13", time = "2026-11-09T07:30:00+01:00", args = [], vor = null, permissions = [] } = {}) {
  const dir = S + "cap/" + name + "/"; fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir + "f", { recursive: true });
  const b = await chromium.launch({ args });
  const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2, timezoneId: "Europe/Berlin", locale: "de-DE", isMobile: true, hasTouch: false, permissions });
  const p = await ctx.newPage();
  const errs = []; p.on("console", (m) => { if (m.type() === "error") errs.push(m.text().slice(0, 300)); }); p.on("pageerror", (e) => errs.push("PAGEERR " + String(e).slice(0, 300)));
  await ctx.route((u) => !/^(http:\/\/127\.0\.0\.1|data:|blob:)/.test(u.href), (r) => { errs.push("EXT bloqué " + r.request().url().slice(0, 140)); r.abort(); });   // rien ne sort de la machine
  await p.clock.setFixedTime(new Date(time));
  await p.goto(`http://127.0.0.1:5173/ma/plan?dev=ma&welt=palette&mid=${mid}`); await p.waitForSelector('[data-anker="ma-tabbar"]', { timeout: 120000 }); await p.waitForTimeout(4500);
  await p.addStyleTag({ content: "*{scrollbar-width:none!important}*::-webkit-scrollbar{display:none!important}" });
  if (vor) await vor(p);
  if (path !== "/ma/plan") { const tab = { "/ma/heute": "heute", "/ma/chat": "chat", "/ma/tank": "tank", "/ma/material": "material", "/ma/stunden": "stunden" }[path]; await p.locator(`[data-anker="ma-tab-${tab}"]`).click(); await p.waitForTimeout(1800); }
  await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(300);
  const cdp = await ctx.newCDPSession(p);
  const frames = []; const cues = []; const fg = []; let t0 = 0, n = 0, laeuft = false, schleife = null, letzte = "", pause = false, belegt = null;
  const snap = async (y = null) => { while (belegt) await belegt; let fertig; belegt = new Promise((r) => { fertig = r; });
    try { const t = now(); const sy = y == null ? await p.evaluate(() => window.scrollY) : y;
      const r = await cdp.send("Page.captureScreenshot", { format: "jpeg", quality: 92, optimizeForSpeed: true, captureBeyondViewport: false, clip: { x: 0, y: sy, width: W, height: H, scale: 2 } });
      if (y == null && (await p.evaluate(() => window.scrollY)) !== sy) { belegt = null; fertig(); return; }   // la page a sauté pendant la prise : image jetée
      if (r.data !== letzte) { letzte = r.data; const file = "f/" + String(n++).padStart(5, "0") + ".jpg"; fs.writeFileSync(dir + file, Buffer.from(r.data, "base64")); frames.push({ t: +t.toFixed(3), file }); } } catch (e) { if (laeuft) errs.push("snap " + String(e).slice(0, 120)); await new Promise((r) => setTimeout(r, 30)); }
    belegt = null; fertig(); };
  let fx = W * 0.5, fy = H * 0.62, fon = false, fdn = false;
  const now = () => (Date.now() - t0) / 1000;
  const F = () => { if (laeuft) fg.push([+now().toFixed(3), +fx.toFixed(1), +fy.toFixed(1), fon ? 1 : 0, fdn ? 1 : 0]); };
  const c = { p, errs, dir, now, W, H,
    async go() { t0 = Date.now(); laeuft = true; F();
      schleife = (async () => { while (laeuft) { if (pause) { await new Promise((r) => setTimeout(r, 5)); continue; } await snap(); } })();
      await p.waitForTimeout(250); },
    wait: (ms) => p.waitForTimeout(ms),
    cue(o) { cues.push({ t: now(), ...o }); },
    /** légende (*or* entre astérisques) ; reste jusqu'à la suivante ou say(null) */
    say(text) { cues.push({ t: now(), art: "say", text }); },
    zoom(z, cx = W / 2, cy = H / 2) { cues.push({ t: now(), art: "zoom", z, cx, cy }); },
    async zoomAuf(loc, z = 1.3) { const r = await box(loc); cues.push({ t: now(), art: "zoom", z, cx: r.x + r.width / 2, cy: r.y + r.height / 2 }); },
    zoomAus() { cues.push({ t: now(), art: "zoom", z: 1, cx: W / 2, cy: H / 2 }); },
    async ring(loc, dauer = 1800, pad = 5) { const r = await box(loc); cues.push({ t: now(), art: "ring", x: r.x - pad, y: r.y - pad, w: r.width + 2 * pad, h: r.height + 2 * pad, dauer: dauer / 1000 }); },
    async move(x, y, ms = 650) { fon = true; F(); const x0 = fx, y0 = fy; const dx = x - x0, dy = y - y0; const dist = Math.hypot(dx, dy); const dur = Math.max(300, Math.min(950, ms * (0.45 + dist / 480)));
      const bend = Math.min(55, dist * 0.16) * (dx >= 0 ? 1 : -1); const nx = -dy / (dist || 1), ny = dx / (dist || 1); const st = Date.now();
      for (;;) { const k = Math.min(1, (Date.now() - st) / dur); const e = ease(k); const o = Math.sin(Math.PI * e) * bend; fx = x0 + dx * e + nx * o; fy = y0 + dy * e + ny * o; F();
        if (k >= 1) break; await new Promise((r) => setTimeout(r, 16)); }
      fx = x; fy = y; F(); await p.mouse.move(x, y); },
    async tap(loc, { vor = 340, nach = 750, dx = 0, dy = 0, klick = true } = {}) { const r = loc && typeof loc.boundingBox === "function" ? await box(loc) : { x: loc.x, y: loc.y, width: 0, height: 0 };
      const x = r.x + r.width / 2 + dx, y = r.y + r.height / 2 + dy; await c.move(x, y); await p.waitForTimeout(vor);
      fdn = true; F(); cues.push({ t: now(), art: "tap", x, y }); if (klick) await p.mouse.down(); await p.waitForTimeout(120); if (klick) await p.mouse.up(); fdn = false; F();
      await p.waitForTimeout(nach); },
    ruhe() { fon = false; F(); },
    /** appui long (pointer « touch ») — le geste réel de l'app pour réagir */
    async lang(loc, ms = 750) { const r = await box(loc); const x = r.x + Math.min(r.width / 2, 90), y = r.y + r.height / 2; await c.move(x, y); await p.waitForTimeout(300);
      fdn = true; F(); cues.push({ t: now(), art: "tap", x, y, lang: ms / 1000 });
      await loc.evaluate((e) => e.dispatchEvent(new PointerEvent("pointerdown", { pointerType: "touch", bubbles: true })));
      await p.waitForTimeout(ms); await loc.evaluate((e) => e.dispatchEvent(new PointerEvent("pointerup", { pointerType: "touch", bubbles: true }))); fdn = false; F(); await p.waitForTimeout(500); },
    async type(loc, text, { cps = 18 } = {}) { await loc.focus(); for (const ch of text) { await p.keyboard.type(ch); await p.waitForTimeout(1000 / cps * (0.6 + Math.random() * 0.8) + (ch === " " ? 40 : 0)); } await p.waitForTimeout(350); },
    /** défilement doux : le doigt glisse, la page suit */
    async scroll(dy, ms = 950, sel = null) { const sx = W * 0.74, sy0 = dy > 0 ? H * 0.64 : H * 0.36; const weg = Math.max(-250, Math.min(250, dy)) * 0.9; await c.move(sx, sy0, 500); await p.waitForTimeout(160); fdn = true; F();
      const start = await p.evaluate((s) => { const e = s ? document.querySelector(s) : null; return e ? e.scrollTop : window.scrollY; }, sel); const st = Date.now();
      pause = !sel; while (belegt) await belegt;
      for (;;) { const k = Math.min(1, (Date.now() - st) / ms); const e = ease(k); fy = sy0 - weg * e; F(); const y = Math.round(start + dy * e);
        const ist = await p.evaluate(([s, y2]) => { const el = s ? document.querySelector(s) : null; if (el) { el.scrollTop = y2; return 0; } window.scrollTo(0, y2); return window.scrollY; }, [sel, y]); if (!sel) await snap(ist); if (k >= 1) break; if (sel) await p.waitForTimeout(8); }
      pause = false;
      fdn = false; F(); await p.waitForTimeout(450); },
    async end() { await p.waitForTimeout(400); const dauer = now(); laeuft = false; await schleife; 
      fs.writeFileSync(dir + "timeline.json", JSON.stringify({ name, dauer, W, H, frames, cues, fg })); await b.close();
      console.log(`[cap ${name}] ${dauer.toFixed(1)} s · ${frames.length} images`); const u = [...new Set(errs)]; if (u.length) console.log("ERREURS:\n" + u.join("\n").slice(0, 1500)); return { dauer, errs: u }; } };
  async function box(loc) { const r = await loc.boundingBox(); if (!r) throw new Error("introuvable: " + loc); return r; }
  return c;
}
