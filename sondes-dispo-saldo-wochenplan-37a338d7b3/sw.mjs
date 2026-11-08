// Sonde C.rel-dt — Dispo Saldo + Wochenplan (37a338d7b3) : Saldo (contraste, 2 thèmes), Kasten ouvert sans borne, poignée retirée, 14 tailles.
import { chromium } from "playwright";
const PORT = +process.argv[2], AUS = process.argv[3];
const G = (process.env.G || "320x568,568x320,360x640,375x667,667x375,390x844,844x390,414x896,896x414,768x1024,1024x768,1280x800,1440x900,1920x1080").split(",").map((s) => s.split("x").map(Number));
const b = await chromium.launch(); let rouges = 0;
for (const schema of ["light", "dark"]) for (const [w, h] of G) {
  const pa = await (await b.newContext({ viewport: { width: w, height: h }, timezoneId: "Europe/Berlin", locale: "de-DE" })).newPage(); const ko = [];
  try {
    await pa.goto(`http://127.0.0.1:${PORT}/?dev=dispo`, { waitUntil: "domcontentloaded", timeout: 120000 });
    await pa.waitForSelector(".pw-tile, .side-grp-items, .wm-scroll", { timeout: 120000 }); await pa.waitForTimeout(1500);
    const adm = pa.getByText(/^Administrator$/).first(); if (await adm.count()) { await adm.evaluate((e) => (e.closest("button") || e).click()); await pa.waitForTimeout(2500); }
    const dunkel = () => pa.evaluate(() => document.documentElement.getAttribute("data-theme") === "dark");
    if ((schema === "dark") !== (await dunkel())) { const t = await pa.$('button[aria-label="Hell / Dunkel"], button[title="Hell / Dunkel"]'); if (t) { await t.evaluate((e) => e.click()); await pa.waitForTimeout(600); } else await pa.evaluate((s) => { document.documentElement.dataset.theme = s; }, schema); }
    await pa.$eval('[data-view="plan"]', (e) => e.click()).catch(() => {}); await pa.waitForTimeout(1500);
    await pa.waitForSelector(".wm-scroll", { timeout: 60000 }); await pa.waitForTimeout(800);
    const saldo = await pa.evaluate(() => { const L = (c) => { let m = c.match(/[\d.]+/g).map(Number); if (/^color\(srgb/.test(c)) m = m.map((v) => v * 255); const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(m[0]) + 0.7152 * f(m[1]) + 0.0722 * f(m[2]); };
      const bg = (e) => { while (e) { const s = getComputedStyle(e); const c = s.backgroundColor; if (s.backgroundImage && s.backgroundImage !== "none") { const m = s.backgroundImage.match(/rgba?\([^)]*\)|#[0-9a-f]{3,6}/i); if (m) return m[0].startsWith("#") ? "rgb(255,255,255)" : m[0]; } if (c && !/rgba\(0, 0, 0, 0\)/.test(c) && !/,\s*0\)$/.test(c)) return c; e = e.parentElement; } return "rgb(255,255,255)"; };
      const e = [...document.querySelectorAll("b")].find((x) => /color/.test(x.getAttribute("style") || "") && /€/.test(x.innerText) && /Saldo/.test(x.parentElement?.innerText || "")); if (!e) return null;
      const a = L(getComputedStyle(e).color), c = L(bg(e)); return { t: e.innerText, farbe: getComputedStyle(e).color, fond: bg(e), k: +((Math.max(a, c) + 0.05) / (Math.min(a, c) + 0.05)).toFixed(2), style: e.getAttribute("style") }; });
    if (saldo && saldo.k < 4.5) ko.push("saldo " + saldo.k);
    // ouvrir un Kasten par une ligne .wm-zl
    const zl = await pa.$(".wm-zl"); if (!zl) ko.push("pas de .wm-zl"); else { await zl.evaluate((e) => e.scrollIntoView({ block: "center" })); await pa.waitForTimeout(300); const bb = await zl.boundingBox(); await pa.mouse.click(bb.x + Math.min(40, bb.width / 2), bb.y + bb.height / 2); await pa.waitForTimeout(1200); }
    const r = await pa.evaluate(() => { const sc = document.querySelector(".wm-scroll"); const cs = sc && getComputedStyle(sc); return { inline: sc && sc.getAttribute("style"), maxH: cs && cs.maxHeight, h: sc && Math.round(sc.getBoundingClientRect().height), sh: sc && sc.scrollHeight, resize: document.querySelectorAll(".wm-resize").length, quer: document.scrollingElement.scrollWidth > innerWidth + 1, ouvert: !!document.querySelector(".wm-kasten, [data-anker^='wochenplan.kasten'], .kasten-open, .wm-open") }; });
    if (r.inline && /max-height/.test(r.inline)) ko.push("max-height en ligne"); if (r.resize) ko.push("poignée présente"); if (r.quer) ko.push("quer");
    if (ko.length) rouges++;
    console.log(schema, `${w}x${h}`, ko.length ? "ROUGE " + ko.join(" ; ") : "vert", JSON.stringify({ saldo, r }));
    if ([390, 1440].includes(w)) await pa.screenshot({ path: `${AUS}/${schema}-${w}.png` });
  } catch (e) { rouges++; console.log(schema, `${w}x${h}`, "ÉCHEC", String(e).slice(0, 150)); await pa.screenshot({ path: `${AUS}/echec-${schema}-${w}.png` }).catch(() => {}); }
  await pa.context().close(); }
console.log("ROUGES", rouges); await b.close();
