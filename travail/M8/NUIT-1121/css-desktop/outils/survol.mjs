#!/usr/bin/env node
// survol.mjs --json f.json [--profil X] [--nur v1,v2] [--max 140] : chaque bouton visible du contenu de chaque vue est SURVOLÉ
// (vraie souris, aucun clic), en clair puis en sombre ; on mesure le contraste de son libellé sur son fond AU SURVOL,
// et on ne retient que ceux qui tombent sous 4,5:1 (3:1 grand texte) ET plus bas qu'au repos (le survol les dégrade).
import fs from "node:fs";
import { chromium } from "/home/user/josan-app/scripts/lib/playwright-garde.mjs";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const B = arg("basis", "http://127.0.0.1:5195"), PROFIL = arg("profil", "Administrator"), NUR = arg("nur", "").split(",").filter(Boolean), MAX = +arg("max", 140);
const br = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--no-sandbox"] });
const page = await (await br.newContext({ viewport: { width: 1280, height: 800 }, locale: "de-DE", timezoneId: "Europe/Berlin" })).newPage();
await page.route("**/*", (r) => { const u = new URL(r.request().url()); return (u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:") ? r.continue() : r.abort(); });
await page.goto(B + "/?dev=dispo"); const b = page.getByRole("button").filter({ hasText: new RegExp("^" + PROFIL) }).first(); await b.waitFor({ timeout: 120000 }); await b.click();
await page.waitForSelector("[data-anker^='menue-eintrag-']", { state: "attached" }); await page.waitForTimeout(1500);
await page.addStyleTag({ content: "*, *::before, *::after { transition: none !important; animation: none !important; } .toast, .toasts { display: none !important; }" });
const views = await page.evaluate(() => [...document.querySelectorAll("[data-anker^='menue-eintrag-']")].map((e) => e.dataset.view));
const mess = (i) => { const e = document.querySelectorAll("[data-m8s]")[i]; if (!e) return null;
  const cv = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  const rgb = (c) => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = "#000"; cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); const d = cv.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
  const ueber = (o, u) => [o[0] * o[3] + u[0] * (1 - o[3]), o[1] * o[3] + u[1] * (1 - o[3]), o[2] * o[3] + u[2] * (1 - o[3]), 1];
  const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
  const lagen = []; for (let p = e; p; p = p.parentElement) { const s = getComputedStyle(p); if (s.backgroundImage && s.backgroundImage !== "none") return null; const c = rgb(s.backgroundColor); if (c[3] > 0) { lagen.push(c); if (c[3] >= 0.999) break; } }
  let u = [255, 255, 255, 1]; for (let i = lagen.length - 1; i >= 0; i--) u = ueber(lagen[i], u);
  // le texte : le premier descendant porteur de texte (ou le bouton)
  let t = e; const tw = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); for (let n = tw.nextNode(); n; n = tw.nextNode()) { if (/[\p{L}\p{N}]/u.test(n.nodeValue)) { t = n.parentElement; break; } }
  const s = getComputedStyle(t); let col = s.webkitTextFillColor && rgb(s.webkitTextFillColor)[3] > 0 ? s.webkitTextFillColor : s.color; let op = 1; for (let p = t; p; p = p.parentElement) op *= +getComputedStyle(p).opacity;
  const fc = rgb(col); const f = ueber([fc[0], fc[1], fc[2], fc[3] * op], u); const l1 = lum(f), l2 = lum(u); const k = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  const px = parseFloat(s.fontSize), gross = px >= 24 || (px >= 18.66 && +s.fontWeight >= 700);
  return { k: Math.round(k * 100) / 100, seuil: gross ? 3 : 4.5, txt: (e.innerText || e.getAttribute("aria-label") || "").replace(/\s+/g, " ").trim().slice(0, 40), cls: String(e.className).slice(0, 60), farbe: col, fond: `rgb(${u.slice(0, 3).map(Math.round)})` }; };
const aus = [];
for (const v of views) {
  if (NUR.length && !NUR.includes(v)) continue;
  const ok = await page.evaluate((v) => { const e = document.querySelector(`[data-anker='menue-eintrag-${v}']`); if (e) e.click(); return !!e; }, v); if (!ok) continue; await page.waitForTimeout(1400);
  const n = await page.evaluate((MAX) => { document.querySelectorAll("[data-m8s]").forEach((e) => e.removeAttribute("data-m8s")); const vis = (e) => { const r = e.getBoundingClientRect(); return r.width > 4 && r.height > 4 && getComputedStyle(e).visibility !== "hidden"; }; const l = [...document.querySelectorAll(".content button, .content a.btn, .content [role=tab]")].filter((e) => vis(e) && !e.disabled && (e.innerText || "").trim()).slice(0, MAX); l.forEach((e) => e.setAttribute("data-m8s", "1")); return l.length; }, MAX);
  let gef = 0;
  for (const t of ["light", "dark"]) {
    await page.evaluate((t) => { document.documentElement.dataset.theme = t; }, t); await page.mouse.move(2, 2); await page.waitForTimeout(250);
    for (let i = 0; i < n; i++) {
      const loc = page.locator("[data-m8s]").nth(i);
      await loc.scrollIntoViewIfNeeded({ timeout: 1500 }).catch(() => {}); await page.mouse.move(2, 2);
      const ruhe = await page.evaluate(mess, i); if (!ruhe) continue;
      const ok2 = await loc.hover({ timeout: 1500, force: true }).then(() => true, () => false); if (!ok2) continue; await page.waitForTimeout(60);
      const hov = await page.evaluate(mess, i); if (!hov) continue;
      if (hov.k < hov.seuil && hov.k < ruhe.k - 0.3) { gef++; const z = { v, thema: t, ...hov, ruhe: ruhe.k }; aus.push(z); console.log(`  ${v} [${t === "light" ? "clair" : "sombre"}] «${hov.txt}» .${hov.cls.split(" ")[0]} survol ${hov.k}:1 (repos ${ruhe.k}:1) ${hov.farbe} sur ${hov.fond}`); }
    }
  }
  console.log(`${v} : ${n} boutons survolés ×2, ${gef} dégradé(s)`);
  await page.evaluate(() => { document.documentElement.dataset.theme = "light"; }); await page.mouse.move(2, 2);
}
await br.close(); fs.writeFileSync(arg("json"), JSON.stringify({ profil: PROFIL, aus }, null, 1));
