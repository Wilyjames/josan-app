// node schirm.mjs <dist> <breite> <rolle> <vue,vue…> : page entière en clair et sombre + relevé (boutons < 44, coupés, dépassent)
import path from "node:path"; import fs from "node:fs"; import { pathToFileURL } from "node:url";
const [dist, B, rolle, V] = process.argv.slice(2), S = "__SCRATCH__/", arbre = S + "josan", O = S + "schirm/"; fs.mkdirSync(O, { recursive: true });
const { bankStarten } = await import(pathToFileURL(path.resolve(arbre, "scripts/planspiel-abnahme-1222/bank.mjs"))); const bank = await bankStarten({ karte: S + "banc/karte.tsv", dist: S + dist });
const s = await bank.sitzung({ drole: rolle, breite: +B, planspiel: false, skala: 1, uhr: new Date("2026-12-24T09:15:00Z") }), q = s.page; await q.waitForTimeout(4500);
const MESS = () => { const W = innerWidth, r = { raus: [], cut: [], klein: [], hoch: [], breit: [] }, rollt = (e) => { for (let x = e.parentElement; x && x !== document.body; x = x.parentElement) if (/auto|scroll/.test(getComputedStyle(x).overflowX) && x.scrollWidth > x.clientWidth + 1) return true; return false; };
  const n = (e) => `${e.tagName.toLowerCase()}.${String(e.className.baseVal ?? e.className).split(" ").slice(0, 2).join(".")}«${(e.textContent || e.getAttribute("aria-label") || "").trim().slice(0, 26)}»`;
  for (const e of document.querySelectorAll(".content *")) { if (!e.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue; const b = e.getBoundingClientRect(), c = getComputedStyle(e); if (b.width < 3) continue;
    if (!e.children.length && e.textContent.trim() && (b.right > W + 1 || b.left < -1) && !rollt(e) && !e.closest("thead")) r.raus.push(`${Math.round(b.right)} ${n(e)}`);
    if (!e.children.length && e.scrollWidth > e.clientWidth + 2 && e.clientWidth > 0 && /hidden|clip/.test(c.overflowX)) r.cut.push(n(e));
    if (e.matches("button,select,[role=tab],[role=button],summary,input:not([type=checkbox]):not([type=radio]),a.btn-ghost") && !e.disabled && b.height < 43.5) r.klein.push(`${Math.round(b.width)}x${Math.round(b.height)} ${n(e)}`);
    if (/auto|scroll/.test(c.overflowX) && e.scrollWidth > e.clientWidth + 8 && e.clientWidth > 150 && !e.closest('nav,.zentrale') && !e.matches('[role=tablist],.seg,.seg2')) r.breit.push(`${e.scrollWidth}/${e.clientWidth} ${n(e)}`);
    if (/999|50%/.test(c.borderRadius) && b.height > 40 && b.width > b.height * 1.2 && !e.matches("button")) r.hoch.push(`${Math.round(b.width)}x${Math.round(b.height)} ${n(e)}`); }
  for (const k in r) r[k] = [...new Set(r[k])].slice(0, 14); return r; };
for (const v of V.split(",")) { try { await s.geh("/" + v); } catch (e) { console.log(v, e.message.slice(0, 100)); } await q.waitForTimeout(3000); await q.evaluate(() => { document.querySelectorAll('[class*="toast"] button,[role=status] button').forEach((b) => /✕|×/.test(b.textContent) && b.click()); });
  const tabs = process.env.TABS ? process.env.TABS.split("|") : [""];
  for (const t of tabs) { if (t) { await q.evaluate((t) => { const b = [...document.querySelectorAll(".content button,.content [role=tab]")].find((x) => x.checkVisibility() && x.textContent.trim().startsWith(t)); b && b.click(); }, t); await q.waitForTimeout(1200); }
    if (process.env.KLICK) { await q.evaluate((k) => { const e = document.querySelector(k); e && e.click(); }, process.env.KLICK); await q.waitForTimeout(500); }     const m = await q.evaluate(MESS), h = Math.min(+(process.env.MAXH||7000), await q.evaluate(() => document.scrollingElement.scrollHeight)); console.log("##", v, t, B, h, JSON.stringify(m, null, 1));
    await q.setViewportSize({ width: +B, height: h }); await q.waitForTimeout(700);
    for (const d of ["light", "dark"]) { await q.evaluate((d) => { document.documentElement.dataset.theme = d; scrollTo(0, 0); }, d); await q.waitForTimeout(500); await q.screenshot({ path: `${O}${v}${t ? "-" + t.replace(/\W/g, "").slice(0, 10) : ""}-${B}-${d}.png` }); }
    await q.evaluate(() => { document.documentElement.dataset.theme = "light"; }); await q.setViewportSize({ width: +B, height: 844 }); await q.waitForTimeout(300); } }
await s.zu(); await bank.zu(); process.exit(0);
