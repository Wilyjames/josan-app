// Sonde C.rel-dt — vocal échu (f3a86631f4) : envoi d'un vocal (micro factice), puis échu forcé ; 14 tailles × clair/sombre.
import { chromium } from "playwright";
const PORT = +process.argv[2], AUS = process.argv[3];
const G = [[320, 568], [568, 320], [360, 640], [375, 667], [667, 375], [390, 844], [844, 390], [414, 896], [896, 414], [768, 1024], [1024, 768], [1280, 800], [1440, 900], [1920, 1080]];
const b = await chromium.launch({ args: ["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream"] }); let rouges = 0;
for (const theme of ["light", "dark"]) for (const [w, h] of G) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, permissions: ["microphone"] }); const p = await ctx.newPage();
  try {
    await p.goto(`http://127.0.0.1:${PORT}/ma/chat?dev=ma&mid=fabian-nack`, { waitUntil: "domcontentloaded" }); await p.waitForSelector(".maapp [data-anker=ma-tabbar]", { timeout: 120000 }); await p.waitForTimeout(1200);
    await p.evaluate((t) => { document.documentElement.dataset.theme = t; }, theme);
    const sp = p.getByText(/Später einrichten/); if (await sp.count()) { await sp.first().evaluate((e) => e.click()); await p.waitForTimeout(500); }
    await p.locator("[data-anker=ma-tabbar] button").filter({ hasText: /^\s*Team/ }).first().evaluate((e) => e.click()); await p.waitForTimeout(1000);
    await p.locator("[data-anker^='ma-chat.fil.']").last().evaluate((e) => e.click()); await p.waitForTimeout(1500);
    await p.locator("[data-anker='ma-chat.sprache']").evaluate((e) => e.click()); await p.waitForTimeout(2500);
    await p.locator("[data-anker='ma-chat.sprache.aufnahme'] .spr-knopf").nth(1).evaluate((e) => e.click()); await p.waitForTimeout(1200);
    await p.locator(".spr-block .spr-senden").evaluate((e) => e.click()); await p.waitForTimeout(1500);
    const vor = await p.locator("[data-anker='ma-chat.sprache.blase']").count();
    await p.evaluate(() => { globalThis.__zzAbgelaufen = true; globalThis.__zzLesen = 0; });
    // re-rendu : un message de texte fait relire le fil
    await p.fill("textarea.chat-ta", "Probe"); await p.locator(".chat-send-row .sendbtn").evaluate((e) => e.click()); await p.waitForTimeout(1500);
    const r = await p.evaluate(() => { const L = (c) => { let m = c.match(/[\d.]+/g).map(Number); if (/^color\(srgb/.test(c)) m = m.map((v) => v * 255); const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(m[0]) + 0.7152 * f(m[1]) + 0.0722 * f(m[2]); };
      const bg = (e) => { while (e) { const c = getComputedStyle(e).backgroundColor; if (c && !/rgba\(0, 0, 0, 0\)/.test(c) && !/,\s*0\)$/.test(c)) return c; e = e.parentElement; } return "rgb(255,255,255)"; };
      const e = [...document.querySelectorAll("[data-anker='ma-chat.sprache.abgelaufen']")].pop(); if (!e) return { abgelaufen: "ABSENT" };
      e.scrollIntoView({ block: "center", behavior: "instant" }); const q = e.getBoundingClientRect(); const bub = e.closest(".bubble, [class*=bubble], .msg") || e.parentElement; const bq = bub.getBoundingClientRect();
      const a = L(getComputedStyle(e).color), c = L(bg(e));
      return { abgelaufen: e.innerText, quer: document.scrollingElement.scrollWidth > innerWidth + 1, hors: q.right > Math.min(innerWidth, bq.right) + 1 || q.left < bq.left - 1, k: +((Math.max(a, c) + 0.05) / (Math.min(a, c) + 0.05)).toFixed(2), lecteur: document.querySelectorAll("[data-anker='ma-chat.sprache.abgelaufen'] button, [data-anker='ma-chat.sprache.abgelaufen'] audio").length, lesen: globalThis.__zzLesen }; });
    const rouge = vor < 1 || r.abgelaufen === "ABSENT" || r.quer || r.hors || r.k < 4.5 || r.lecteur || r.lesen; if (rouge) rouges++;
    console.log(theme, `${w}x${h}`, rouge ? "ROUGE" : "vert", "blase avant:", vor, JSON.stringify(r));
    if (w === 390) await p.screenshot({ path: `${AUS}/${theme}-390.png` });
  } catch (e) { rouges++; console.log(theme, `${w}x${h}`, "ÉCHEC", String(e).slice(0, 150)); }
  await ctx.close(); }
console.log("ROUGES", rouges); await b.close();
