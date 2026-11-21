// n°185 : le Treffpunkt tronqué sur la carte se lit-il en entier ailleurs ? node tp1.mjs <dossier>
import { chromium } from "playwright"; import fs from "node:fs";
const out = process.argv[2]; fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, reducedMotion: "reduce", locale: "de-DE", timezoneId: "Europe/Berlin", serviceWorkers: "block" });
const page = await ctx.newPage();
await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:") return r.continue(); return r.abort(); });
await page.goto("http://127.0.0.1:5199/?dev=ma&welt=palette&mid=ma-13", { waitUntil: "domcontentloaded" });
await page.waitForSelector("[data-anker=ma-tabbar]", { timeout: 180000 }); await page.waitForTimeout(900);
await page.locator("[data-anker=ma-tab-plan]").first().click(); await page.getByRole("button", { name: "Vorherige Woche" }).click({ timeout: 60000 });
await page.waitForSelector(".mx-sc-tp", { timeout: 60000 }); await page.waitForTimeout(700);
const tps = await page.evaluate(() => [...document.querySelectorAll(".mx-sc-tp")].map((e, i) => ({ i, text: e.textContent.trim(), sw: e.scrollWidth, cw: e.clientWidth, disp: getComputedStyle(e).display, to: getComputedStyle(e).textOverflow, title: e.getAttribute("title") })));
console.log(JSON.stringify(tps));
const lang = tps.find((t) => t.sw > t.cw + 1); if (!lang) { console.log("aucun Treffpunkt tronqué"); await b.close(); process.exit(0); }
const tp = page.locator(".mx-sc-tp").nth(lang.i); await tp.scrollIntoViewIfNeeded(); await page.screenshot({ path: `${out}/n185-carte-390.png` });
await tp.click(); await page.waitForTimeout(1500);
const apres = await page.evaluate((voll) => { const kern = voll.replace(/^[^A-Za-zÄÖÜ]*/, "").slice(0, 60); const tr = [...document.querySelectorAll("body *")].filter((e) => !e.children.length || [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 3)).filter((e) => e.textContent.includes(kern.slice(0, 20)) && e.getBoundingClientRect().width > 0 && !e.classList.contains("mx-sc-tp"));
  return { dialog: !!document.querySelector("[role=dialog],.mx-blatt,.sheet"), treffer: tr.slice(0, 5).map((e) => ({ s: e.tagName.toLowerCase() + "." + String(e.className).split(" ")[0], text: e.textContent.trim().slice(0, 90), sw: e.scrollWidth, cw: e.clientWidth, ganz: e.scrollWidth <= e.clientWidth + 1 || getComputedStyle(e).display === "inline" })) }; }, lang.text);
console.log(JSON.stringify(apres)); await page.evaluate((k) => { const e = [...document.querySelectorAll("b")].find((x) => x.textContent.trim() === k && !x.classList.contains("mx-sc-tp")); if (e) e.scrollIntoView({ block: "center" }); }, lang.text); await page.waitForTimeout(500); await page.screenshot({ path: `${out}/n185-feuille-390.png` }); console.log(JSON.stringify(await page.evaluate(() => [...document.querySelectorAll("[role=dialog] *, .mx-blatt *")].filter((e) => e.getBoundingClientRect().width > 0 && e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).overflowX === "hidden" && [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 1)).map((e) => e.tagName.toLowerCase() + "." + String(e.className).split(" ")[0] + " «" + e.textContent.trim() + "» " + e.scrollWidth + ">" + e.clientWidth))));
await b.close();
