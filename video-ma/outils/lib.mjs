import { createRequire } from "node:module";
const require = createRequire("/home/user/josan-app/"); export const { chromium } = require("playwright");
export const S = "/tmp/claude-0/-home-user-josan-app/ea299af2-fbf9-58ad-a2b4-98bbed64ffc7/scratchpad/";
export async function open(path = "/ma/heute", { dsf = 1, mid = "ma-13", time = "2026-11-09T07:30:00+01:00" } = {}) {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: dsf, timezoneId: "Europe/Berlin", locale: "de-DE", isMobile: true, hasTouch: false, permissions: [] });
  const p = await ctx.newPage();
  p.errs = []; p.on("console", m => { if (m.type() === "error") p.errs.push(m.text().slice(0, 300)); }); p.on("pageerror", e => p.errs.push("PAGEERR " + String(e).slice(0, 300)));
  p.on("request", r => { const u = r.url(); if (!/^(http:\/\/127\.0\.0\.1|data:|blob:)/.test(u)) p.errs.push("EXT " + u.slice(0, 120)); });
  await ctx.route((u) => !/^(http:\/\/127\.0\.0\.1|data:|blob:)/.test(u.href), (r) => r.abort());   // rien ne sort de la machine
  await p.clock.setFixedTime(new Date(time));
  await p.goto(`http://127.0.0.1:5173${path}?dev=ma&welt=palette&mid=${mid}`); await p.waitForSelector('[data-anker="ma-tabbar"]', { timeout: 120000 }); await p.waitForTimeout(4500);
  return { b, ctx, p };
}
export const shot = (p, n, full = false) => p.screenshot({ path: S + "shots/" + n + ".png", fullPage: full });
// visible texte + boutons
export const dump = (p, max = 2500) => p.evaluate((max) => {
  const vis = (e) => { const r = e.getBoundingClientRect(); const s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== "hidden" && s.display !== "none"; };
  const btn = [...document.querySelectorAll("button,a,[role=button],input,textarea,select,summary")].filter(vis).map(e => { const r = e.getBoundingClientRect(); return `[${e.tagName.toLowerCase()}${e.getAttribute("data-anker") ? "#" + e.getAttribute("data-anker") : ""}${e.className && typeof e.className === "string" ? "." + e.className.split(" ").slice(0, 2).join(".") : ""}] "${(e.innerText || e.getAttribute("aria-label") || e.placeholder || e.title || "").replace(/\s+/g, " ").slice(0, 50)}"${e.getAttribute("aria-label") ? " aria=" + e.getAttribute("aria-label").slice(0, 40) : ""} @${Math.round(r.left)},${Math.round(r.top)} ${Math.round(r.width)}x${Math.round(r.height)}`; });
  return "TEXT: " + document.body.innerText.replace(/\n+/g, " ⏎ ").slice(0, max) + "\nCTRL:\n" + btn.join("\n").slice(0, max * 2);
}, max);
// feuille/dialogue ouvert seulement
export const blatt = (p, max = 1200) => p.evaluate((max) => {
  const all = [...document.querySelectorAll('[role=dialog],.mx-sheet.on,.mxb3-nk,.modal-bg')].filter((e) => e.getBoundingClientRect().height > 0); const d = all[all.length - 1]; if (!d) return "(kein Blatt)";
  const vis = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  const btn = [...d.querySelectorAll("button,a,input,textarea,select,label")].filter(vis).map((e) => { const r = e.getBoundingClientRect(); return `[${e.tagName.toLowerCase()}${e.type ? ":" + e.type : ""}${e.getAttribute("data-anker") ? "#" + e.getAttribute("data-anker") : ""}.${String(e.className).split(" ").slice(0, 2).join(".")}${e.disabled ? " DISABLED" : ""}] "${(e.innerText || e.getAttribute("aria-label") || e.placeholder || "").replace(/\s+/g, " ").slice(0, 45)}" @${Math.round(r.left)},${Math.round(r.top)} ${Math.round(r.width)}x${Math.round(r.height)}`; });
  return "BLATT(" + d.className + "): " + d.innerText.replace(/\n+/g, " ⏎ ").slice(0, max) + "\n" + btn.join("\n").slice(0, max * 2);
}, max);
