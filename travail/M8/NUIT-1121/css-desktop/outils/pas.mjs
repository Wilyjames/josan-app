#!/usr/bin/env node
// pas.mjs [--profil X] [--url "?dev=dispo"] --pas "view:ln||tab:Zu tun||t:Bearbeiten||hat:Papierkorb||css:.x||taste:Escape" [--liste 1] [--mess 1] [--sel ".a,.b"] [--aus chemin]
// Relève 2 : joue une suite de VRAIS clics (Playwright), puis liste les boutons visibles, mesure (sonde messen) en clair + sombre,
// et capture. Local seulement. Ne confirme jamais un geste : on s'arrête à la fenêtre ouverte.
import { chromium } from "/home/user/josan-app/scripts/lib/playwright-garde.mjs";
import { messen } from "./balayage.mjs";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const B = arg("basis", "http://127.0.0.1:5195"); if (!/^http:\/\/127\.0\.0\.1:\d+$/.test(B)) process.exit(2);
const br = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--no-sandbox"] }).catch(() => chromium.launch({ args: ["--no-sandbox"] }));
const ctx = await br.newContext({ viewport: { width: 1280, height: 800 }, locale: "de-DE", timezoneId: "Europe/Berlin", deviceScaleFactor: 1 });
const page = await ctx.newPage();
await page.route("**/*", (r) => { const u = new URL(r.request().url()); return (u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:") ? r.continue() : r.abort(); });
page.on("pageerror", (e) => console.log("PAGEERROR " + String(e).slice(0, 160)));
const url = arg("url", "?dev=dispo");
await page.goto(B + "/" + url, { waitUntil: "domcontentloaded" });
if (url.includes("dev=dispo")) { const b = page.getByRole("button").filter({ hasText: new RegExp("^" + arg("profil", "Administrator")) }).first(); await b.waitFor({ state: "visible", timeout: 120000 }); await b.click(); await page.waitForSelector("[data-anker^='menue-eintrag-']", { timeout: 60000, state: "attached" }); }
else await page.waitForSelector("[data-anker=ma-tabbar]", { timeout: 120000 });
await page.waitForTimeout(2200);
await page.addStyleTag({ content: "*, *::before, *::after { transition: none !important; animation: none !important; }" });
for (const p of (arg("pas", "") || "").split("||").filter(Boolean)) {
  const i = p.indexOf(":"), k = p.slice(0, i), v = p.slice(i + 1); let ok = true;
  try {
    if (k === "view") { ok = await page.evaluate((v) => { const b = document.querySelector(`[data-anker='menue-eintrag-${v}']`); if (b) b.click(); return !!b; }, v); await page.waitForTimeout(1500); }
    else if (k === "tab") await page.locator("main [role=tab], main .seg button, main .seg2 button, main .tabs button, main .tab").filter({ hasText: v }).first().click({ timeout: 5000 });
    else if (k === "t") await page.locator("button, a.btn, summary, [role=button], [role=tab]").filter({ hasText: new RegExp("^\\s*" + v.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\s*$") }).locator("visible=true").first().click({ timeout: 5000 });
    else if (k === "hat") await page.locator("button, a.btn, summary, [role=button], [role=tab], [role=row], tr, li").filter({ hasText: v }).locator("visible=true").last().click({ timeout: 5000 });
    else if (k === "css") await page.locator(v).locator("visible=true").first().click({ timeout: 5000 });
    else if (k === "neu") { await page.goto(B + "/" + url, { waitUntil: "domcontentloaded" }); await page.waitForSelector("[data-anker^='menue-eintrag-'], [data-anker=ma-tabbar]", { timeout: 120000, state: "attached" }); await page.waitForTimeout(1800); await page.addStyleTag({ content: "*, *::before, *::after { transition: none !important; animation: none !important; }" }); }
    else if (k === "tippe") await page.keyboard.type(v, { delay: 30 });
    else if (k === "survol") await page.locator(v).locator("visible=true").first().hover({ timeout: 5000 });
    else if (k === "taste") await page.keyboard.press(v);
    else if (k === "warte") await page.waitForTimeout(+v);
  } catch (e) { ok = false; console.log("   " + String(e).split("\n")[0].slice(0, 140)); }
  console.log(`pas ${p} : ${ok}`); await page.waitForTimeout(900);
}
if (arg("liste", "")) console.log(JSON.stringify(await page.evaluate((wo) => { const vis = (e) => { const r = e.getBoundingClientRect(); return r.width > 2 && r.height > 2 && getComputedStyle(e).visibility !== "hidden"; }; const w = document.querySelector(wo) || document.body; return [...new Set([...w.querySelectorAll("button, a.btn, summary, [role=tab]")].filter(vis).map((e) => ((e.disabled ? "(aus) " : "") + (e.innerText || e.getAttribute("aria-label") || e.title || "").replace(/\s+/g, " ").trim().slice(0, 44))))]; }, arg("wo", ".content"))));
const sel = arg("sel", "");
for (const [t, n] of [["light", "clair"], ["dark", "sombre"]]) {
  if (!arg("mess", "") && !sel && !arg("aus", "")) break;
  await page.evaluate((t) => { document.documentElement.dataset.theme = t; }, t); await page.waitForTimeout(300);
  if (arg("mess", "")) { const m = await page.evaluate(messen); console.log(`[${n}] q=${m.querscroll} a=${m.ausbruch.length} k=${m.kontrast.length} s=${m.schnitt.length} ü=${m.ueberlapp.length}`); const seen = new Set(); for (const k of ["ausbruch", "kontrast", "schnitt", "ueberlapp"]) for (const f of m[k]) { const key = k + f.was + f.wie.replace(/\d+/g, "#"); if (seen.has(key)) continue; seen.add(key); if (seen.size > 22) break; console.log(`   [${n}] ${k} ${f.was} «${f.text}» ${f.wie}`); } }
  if (sel) { const r = await page.evaluate((sel) => [...document.querySelectorAll(sel)].filter((e) => e.getBoundingClientRect().width > 2).slice(0, 6).map((e) => { const s = getComputedStyle(e); return `${String(e.className).slice(0, 40)} «${(e.innerText || "").trim().slice(0, 30)}» ${s.color} ${s.fontSize}`; }), sel); console.log(`[${n}] ${sel} : ${r.length ? r.join(" ; ") : "AUCUN"}`); }
  if (arg("aus", "")) { const c = arg("clip", ""); if (c && c !== "voll") { const el = page.locator(c).locator("visible=true").first(); await el.screenshot({ path: `${arg("aus")}-${n}.png` }).catch((e) => console.log("capture : " + String(e).slice(0, 80))); } else await page.screenshot({ path: `${arg("aus")}-${n}.png` }); }
}
await br.close();
