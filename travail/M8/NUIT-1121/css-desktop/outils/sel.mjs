#!/usr/bin/env node
// sel.mjs --view <vue> [--tab "Texte"] [--klick "text=…||hat=…||<css>"] --sel ".a,.b" [--profil X] [--glocke 1]
// Relève 2 : mesure le contraste (clair + sombre) des éléments d'un sélecteur, dans leur état réel. Local seulement.
import { chromium } from "/home/user/josan-app/scripts/lib/playwright-garde.mjs";
import { messen } from "./balayage.mjs";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const B = arg("basis", "http://127.0.0.1:5195"), view = arg("view", ""), tab = arg("tab", ""), sel = arg("sel");
if (!/^http:\/\/127\.0\.0\.1:\d+$/.test(B)) process.exit(2);
const br = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--no-sandbox"] }).catch(() => chromium.launch({ args: ["--no-sandbox"] }));
const ctx = await br.newContext({ viewport: { width: 1280, height: 800 }, locale: "de-DE", timezoneId: "Europe/Berlin", deviceScaleFactor: 1 });
const page = await ctx.newPage();
await page.goto(B + "/?dev=dispo", { waitUntil: "domcontentloaded" });
const b = page.getByRole("button").filter({ hasText: new RegExp("^" + arg("profil", "Administrator")) }).first();
await b.waitFor({ state: "visible", timeout: 120000 }); await b.click();
await page.waitForSelector("[data-anker^='menue-eintrag-']", { timeout: 60000, state: "attached" }); await page.waitForTimeout(2500);
await page.addStyleTag({ content: "*, *::before, *::after { transition: none !important; animation: none !important; }" });
if (view) { await page.evaluate((v) => document.querySelector(`[data-anker='menue-eintrag-${v}']`).click(), view); await page.waitForTimeout(1800); }
if (tab) { await page.evaluate((t) => { const l = [...document.querySelectorAll("main [role=tab], main button")].find((e) => (e.innerText || "").replace(/\s+/g, " ").trim().startsWith(t) && e.getBoundingClientRect().width > 2); if (l) l.click(); }, tab); await page.waitForTimeout(1300); }
for (const k of (arg("klick", "") || "").split("||").filter(Boolean)) { const ok = await page.evaluate((k) => { const l = k.startsWith("text=") ? [...document.querySelectorAll("button")].find((e) => e.getBoundingClientRect().width > 2 && (e.innerText || "").trim() === k.slice(5)) : k.startsWith("hat=") ? [...document.querySelectorAll("button, summary, [role=button]")].find((e) => e.getBoundingClientRect().width > 2 && ((e.innerText || "") + (e.getAttribute("aria-label") || "") + (e.title || "")).includes(k.slice(4))) : [...document.querySelectorAll(k)].find((e) => e.getBoundingClientRect().width > 2); if (l) l.click(); return !!l; }, k); console.log(`klick ${k} : ${ok}`); await page.waitForTimeout(900); }
const mess = (sel) => {
  const cv = document.createElement("canvas"); cv.width = cv.height = 1; const g = cv.getContext("2d", { willReadFrequently: true });
  const rgba = (c) => { g.clearRect(0, 0, 1, 1); g.fillStyle = "#000"; g.fillStyle = c; g.fillRect(0, 0, 1, 1); const d = g.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
  const ueber = (o, u) => { const a = o[3]; return [o[0] * a + u[0] * (1 - a), o[1] * a + u[1] * (1 - a), o[2] * a + u[2] * (1 - a), 1]; };
  const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
  const grund = (e) => { const lagen = []; for (let p = e; p; p = p.parentElement) { const s = getComputedStyle(p); if (s.backgroundImage && s.backgroundImage !== "none") return null; const c = rgba(s.backgroundColor); if (c[3] > 0) { lagen.push(c); if (c[3] >= 0.999) break; } } let u = [255, 255, 255, 1]; const rc = rgba(getComputedStyle(document.documentElement).backgroundColor); if (rc[3] > 0) u = ueber(rc, u); for (let i = lagen.length - 1; i >= 0; i--) u = ueber(lagen[i], u); return u; };
  const aus = new Map();
  for (const e of document.querySelectorAll(sel)) { const r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2) continue; const s = getComputedStyle(e); const bg = grund(e); if (!bg) { aus.set("bild|" + e.className, { cls: String(e.className), wie: "fond image" , n: 1 }); continue; }
    let op = 1; for (let p = e; p; p = p.parentElement) op *= +getComputedStyle(p).opacity; const fc = rgba(s.color); const f = ueber([fc[0], fc[1], fc[2], fc[3] * op], bg); const l1 = lum(f), l2 = lum(bg); const k = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
    const key = String(e.className) + "|" + k.toFixed(2); const v = aus.get(key) || { cls: String(e.className), text: (e.innerText || "").trim().slice(0, 30), wie: `${k.toFixed(2)}:1 ${s.color} sur rgb(${bg.slice(0, 3).map(Math.round)}) ${s.fontSize} ${s.fontWeight}`, n: 0 }; v.n++; aus.set(key, v); }
  return [...aus.values()];
};
for (const [t, n] of [["light", "clair"], ["dark", "sombre"]]) {
  await page.evaluate((t) => { document.documentElement.dataset.theme = t; }, t); await page.waitForTimeout(300);
  const r = await page.evaluate(mess, sel);
  if (!r.length) console.log(`[${n}] ${sel} : AUCUN élément rendu`);
  for (const x of r) console.log(`[${n}] .${x.cls} ×${x.n} «${x.text || ""}» ${x.wie}`);
  if (arg("alles", "")) { const m = await page.evaluate(messen); for (const f of m.kontrast.slice(0, 25)) console.log(`   [${n}] kontrast ${f.was} «${f.text}» ${f.wie}`); console.log(`   [${n}] q=${m.querscroll} a=${m.ausbruch.length} s=${m.schnitt.length}`); for (const f of [...m.ausbruch, ...m.schnitt].slice(0, 10)) console.log(`   [${n}] ${f.was} «${f.text}» ${f.wie}`); }
  if (arg("aus", "")) await page.screenshot({ path: `${arg("aus")}-${n}.png` });
}
await br.close();
