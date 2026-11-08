// Sonde C.rel-dt — viewAs (Dispo admin → Mitarbeiter-Ansicht → Team → fil), 14 tailles × clair/sombre.
import { chromium } from "playwright";
const PORT = +process.argv[2], AUS = process.argv[3], NUR = process.argv[4];
const G = [[320, 568], [568, 320], [360, 640], [375, 667], [667, 375], [390, 844], [844, 390], [414, 896], [896, 414], [768, 1024], [1024, 768], [1280, 800], [1440, 900], [1920, 1080]].filter(([w, h]) => !NUR || NUR.split(",").includes(w + "x" + h));
const b = await chromium.launch(); let rouges = 0;
for (const theme of ["light", "dark"]) for (const [w, h] of G) {
  const p = await (await b.newContext({ viewport: { width: w, height: h } })).newPage(); const rpc = [];
  p.on("request", (r) => { if (/rpc\/(ma_chat|team_)/.test(r.url())) rpc.push(r.url().split("rpc/")[1]); });
  let etape = "goto";
  try {
    await p.goto(`http://127.0.0.1:${PORT}/?dev=dispo`, { waitUntil: "domcontentloaded" }); await p.waitForTimeout(4000);
    await p.evaluate((t) => { document.documentElement.dataset.theme = t; }, theme);
    etape = "profil"; const adm = p.getByText(/^Administrator$/).first(); if (await adm.count()) { await adm.evaluate((e) => (e.closest("button") || e).click()); await p.waitForTimeout(3500); }
    etape = "menu"; const sw = p.locator("[data-anker=chefin-ma-ansicht]");
    if (!(await sw.isVisible().catch(() => false))) { const m = p.locator("button[aria-label*='Menü'], button[aria-label*='menu'], .burger, [data-anker*=menue]").first(); await m.click({ timeout: 5000 }).catch(() => {}); await p.waitForTimeout(800); }
    await sw.evaluate((e) => e.click()); await p.waitForTimeout(400);
    etape = "pick"; await p.locator(".mvs-grp .side-grp-items button").filter({ hasText: /Fabian Nack/ }).first().evaluate((e) => e.click()); await p.waitForTimeout(2500);
    const sp = p.getByText(/Später einrichten/); if (await sp.count()) { await sp.first().evaluate((e) => e.click()); await p.waitForTimeout(600); }
    etape = "team"; await p.locator("[data-anker=ma-tabbar] button").filter({ hasText: /^\s*Team/ }).first().evaluate((e) => e.click()); await p.waitForTimeout(1500);
    const liste = await p.evaluate(() => ({ status: !!document.querySelector(".ma-chat-status, [data-anker^='ma-chat.status.mein'], [data-anker='ma-chat-mein-status']"), hscroll: document.scrollingElement.scrollWidth > innerWidth + 1, nur: /Nur-Ansicht|Ansicht/.test(document.body.innerText) }));
    etape = "fil"; await p.locator("[data-anker^='ma-chat.fil.']").last().evaluate((e) => e.click()); await p.waitForTimeout(2000);
    const fil = await p.evaluate(() => { const vw = innerWidth; const hors = [...document.querySelectorAll(".maapp button, .maapp .chat-note, .maapp .bubble")].filter((e) => { const r = e.getBoundingClientRect(); return r.width && (r.right > vw + 1 || r.left < -1); }).map((e) => (e.innerText || e.className).trim().slice(0, 20));
      const ov = [...document.querySelectorAll("body *")].filter((e) => { const s = getComputedStyle(e); return (s.position === "fixed") && +s.zIndex > 200 && e.getBoundingClientRect().height > 50 && !e.closest(".modal-bg"); }).map((e) => e.className.toString().slice(0, 30));
      return { hscroll: document.scrollingElement.scrollWidth > vw + 1, hors, note: document.querySelector(".chat-note")?.innerText?.slice(0, 50) || null, saisie: !!document.querySelector("textarea.chat-ta"), meinStatus: /Mein Status/.test(document.body.innerText), ov }; });
    const rouge = liste.hscroll || fil.hscroll || fil.hors.length || fil.saisie || fil.meinStatus; if (rouge) rouges++;
    console.log(theme, `${w}x${h}`, rouge ? "ROUGE" : "vert", JSON.stringify({ liste, fil, rpc: [...new Set(rpc)] }));
    if (theme === "light" && [390, 1280].includes(w)) await p.screenshot({ path: `${AUS}/viewas-${w}.png` });
  } catch (e) { rouges++; console.log(theme, `${w}x${h}`, "ÉCHEC à", etape, String(e).slice(0, 120)); await p.screenshot({ path: `${AUS}/echec-${theme}-${w}.png` }).catch(() => {}); }
  await p.context().close(); }
console.log("ROUGES", rouges); await b.close();
