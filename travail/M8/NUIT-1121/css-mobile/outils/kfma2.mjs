// Écrans Mitarbeiter qui partagent les classes Kraftstoff : mesure + captures (montants cachés). node kfma2.mjs <avant|apres> <dossier>
// Rien n'est envoyé : l'assistant « Neue Anfrage » est rempli avec deux adresses fictives et s'arrête AVANT « Senden » ; réseau bloqué hors 127.0.0.1.
import { chromium } from "playwright"; import fs from "node:fs";
const [, , nom, out] = process.argv; fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch();
const MESS = (sels) => { const cv = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  const rgb = (c) => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = "#000"; cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); const d = cv.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
  const lum = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const fond = (e) => { for (let n = e; n && n !== document.documentElement; n = n.parentElement) { const s = getComputedStyle(n); if (s.backgroundImage !== "none") return null; const c = rgb(s.backgroundColor); if (c[3] > 0.95) return c.slice(0, 3); } return rgb(getComputedStyle(document.body).backgroundColor).slice(0, 3); };
  const o = new Set(); for (const k of sels) for (const e of document.querySelectorAll(k)) { if (!(e.getBoundingClientRect().width > 0)) continue; const s = getComputedStyle(e), f = rgb(s.color).slice(0, 3), bg = fond(e); o.add(k + " " + s.color + " sur " + (bg ? "rgb(" + bg.join(",") + ") = " + (Math.round(((Math.max(lum(f), lum(bg)) + 0.05) / (Math.min(lum(f), lum(bg)) + 0.05)) * 100) / 100) : "dégradé")); } return [...o]; };
const SEL = [".kf-vt", ".kf-vh", ".kf-bew-b.pos", ".kf-frei"];
const klick = (page, v) => page.evaluate((v) => [...document.querySelectorAll("button, [role=button], summary, a")].filter((e) => e.getBoundingClientRect().width > 0).find((e) => (e.innerText || "").includes(v)).click(), v);
for (const th of ["clair", "sombre"]) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, reducedMotion: "reduce", locale: "de-DE", timezoneId: "Europe/Berlin", serviceWorkers: "block" });
  if (th === "sombre") await ctx.addInitScript(() => { try { localStorage.setItem("josan:anzeige", JSON.stringify({ theme: "dunkel" })); } catch {} });
  const page = await ctx.newPage(); const fremd = [];
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:") return r.continue(); fremd.push(u.hostname); return r.abort(); });
  const auf = async () => { await page.goto("http://127.0.0.1:5199/?dev=ma&welt=palette&mid=ma-13", { waitUntil: "domcontentloaded" }); await page.waitForSelector("[data-anker=ma-tabbar]", { timeout: 120000 }); await page.waitForTimeout(900); await page.addStyleTag({ content: ".kf-frei b,.kf-vv{visibility:hidden}.wtoast,.toast{display:none!important}" }); };
  // 1. écran du Sakra (Team › Antrag stellen › Leistungsnachweis) : « ⏳ Wird vom LN-Management geprüft »
  await auf(); await page.locator("[data-anker=ma-tab-chat]").first().click(); await page.waitForTimeout(1000); await klick(page, "Antrag stellen"); await page.waitForTimeout(1000); await klick(page, "an LN-Manag");
  await page.waitForSelector(".kf-vh", { timeout: 30000 }); await page.waitForTimeout(500);
  console.log(nom, th, "LN", JSON.stringify(await page.evaluate(MESS, SEL)));
  await page.locator(".kf-vh").first().screenshot({ path: `${out}/${nom}-${th}-ma-ln-geprueft.png` });
  // 2. Tank › Neue Anfrage, jusqu'au montant estimé
  await auf(); await page.locator("[data-anker=ma-tab-tank]").first().click(); await page.waitForTimeout(1000); await klick(page, "Neue Anfrage"); await page.waitForTimeout(900);
  await page.evaluate(() => document.querySelector("[data-anker='kraftstoff.motiv-schicht']").click()); await page.waitForTimeout(500);
  await page.evaluate(() => document.querySelector("[data-anker='kraftstoff.schicht']").click()); await page.waitForTimeout(500);
  for (let n = 0; n < 8 && !(await page.locator(".kf-vt").count()); n++) {
    for (const i of await page.locator("[role=dialog] input:visible, .sheet input:visible, .modal input:visible, .kf-step input:visible, input.inp:visible").all()) if ((await i.getAttribute("type")) !== "checkbox" && !/straße/i.test(await i.inputValue())) await i.fill("Musterstraße 1, 67346 Speyer");
    await klick(page, "Weiter").catch(() => {}); await page.waitForTimeout(900);
    if (process.env.DBG) console.log(n, await page.evaluate(() => [...document.querySelectorAll("input")].filter((e) => e.getBoundingClientRect().width > 0).map((e) => e.type + ":" + e.className + ":" + e.value.slice(0, 12)).join(" | ") + " // " + ([...document.querySelectorAll(".kf-step.on,.kfs-step.on,[aria-current=step]")].map((e) => e.innerText).join(",")) ));
  }
  if (await page.locator(".kf-vt").count()) { console.log(nom, th, "TANK", JSON.stringify(await page.evaluate(MESS, SEL)));
    await page.locator(".kf-vorschlag").first().screenshot({ path: `${out}/${nom}-${th}-ma-tank-vorschlag.png` }); } else console.log(nom, th, "TANK : .kf-vt non atteint");
  console.log("  fremd", [...new Set(fremd)].join(","));
  await ctx.close();
}
await b.close();
