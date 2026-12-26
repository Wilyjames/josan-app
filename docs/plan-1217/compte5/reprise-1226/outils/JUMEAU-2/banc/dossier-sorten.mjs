import fs from "node:fs";
import { bankStarten } from "/home/user/josan-app/scripts/planspiel-abnahme-1222/bank.mjs"; import { weltUrsachen } from "/home/user/josan-app/scripts/zwilling-loest-1224/welt-ursachen.mjs";
const E = process.env, S = "/tmp/claude-0/s/419036702540/scratchpad", OUT = `${S}/dossier-bild`; fs.mkdirSync(OUT, { recursive: true });
const AN = ["planspiel:fassung_1223", "planspiel:fassung_alle_profile_1223", "zwilling:loest_alles_1224"]; if (E.AN !== "0") AN.push("zwilling:dossier_1225");
const bank = await bankStarten({ karte: S + "/karte-prod.tsv", dist: E.DIST, bauen: false, welt: weltUrsachen(), an: AN });
const s = await bank.sitzung({ drole: E.WER || "chefin", breite: Number(E.BREITE || 1440), planspiel: false, skala: 2 }), p = s.page, T = E.TAG || "x"; p.on("pageerror", (e) => console.log("FEHLER", e.message.slice(0, 200)));
const DL = new Set(); p.on("console", (m) => { const t = m.text(); if (t.startsWith("DINGLOS") && !DL.has(t)) { DL.add(t); console.log(t.slice(0, 1600)); } });
await s.geh(E.PFAD || "/lage"); await s.ruhig(9000); for (let y = 0; y < 8; y++) { await p.mouse.move(900, 600); await p.mouse.wheel(0, 900); await p.waitForTimeout(700); } await p.waitForTimeout(4000); await p.screenshot({ path: `${OUT}/${T}-lage.png` });
console.log("url", new URL(p.url()).pathname, "zeilen", await p.locator(".zn-zeile-text").count(), "ursachen", await p.locator(".lgn-ursache").count(), "mehr", await p.locator(".lgn-ursache .zn-mehrdazu").count());

for (let r = 0; r < 3; r++) { console.log("auf", await p.evaluate(() => { const l = [...document.querySelectorAll('main button[aria-expanded="false"], [data-anker^="zn"] button[aria-expanded="false"], [data-geste="zn-alle-zeilen"], main details:not([open]) > summary')].filter((b) => b.offsetParent && !b.closest("header,nav,aside") && !/Wily|Vorles|Schrift/.test(b.textContent)); l.slice(0, 25).forEach((b) => b.click()); return l.length; })); await p.waitForTimeout(2500); }
const z = p.locator(".zn-zeile-text"), n = await z.count(), je = new Set(); console.log("nach Alle", n);
for (let i = 0; i < Math.min(n, 60); i++) { if (!(await z.nth(i).isVisible())) continue; await z.nth(i).click({ timeout: 3000 }).catch(() => {}); await p.waitForTimeout(900); const b = p.locator("dialog.zn-blatt"), u = await b.locator(".loes").first().getAttribute("data-ursache").catch(() => null), t = await b.locator("strong").first().textContent({ timeout: 1000 }).catch(() => "");
  if (u && !je.has(u) && t) { je.add(u); await p.waitForTimeout(2500); await b.screenshot({ path: `${OUT}/${T}-${u}.png` }); const d = b.locator("[data-dossier]"); console.log(u, "|", t, "|", await b.locator(".loes-haupt").first().innerText().then((x) => x.replace(/\n/g, " · ")).catch(() => ""), "| Zwilling:", await d.count()); }
  else if (!u) console.log("OHNE", t, "|", (await b.innerText().catch(() => "")).replace(/\n+/g, " · ").slice(-120));
  await p.keyboard.press("Escape"); await p.waitForTimeout(200); }
await s.zu(); await bank.zu(); process.exit(0);
