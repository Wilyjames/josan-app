// Sonde C.rel-dt — d-1 Stunden v5 : 14 tailles × clair/sombre, app réelle (démo, Bertil Bornemann), Octobre, feuille du jour.
import { chromium } from "playwright";
import fs from "node:fs";
const BASIS = process.argv[2], AUS = process.argv[3], NUR = process.argv[4] || "";
const G = [[320, 568], [568, 320], [360, 640], [375, 667], [667, 375], [390, 844], [844, 390], [414, 896], [896, 414], [768, 1024], [1024, 768], [1280, 800], [1440, 900], [1920, 1080]].filter(([w]) => !NUR || NUR.split(",").includes(String(w)));
const atteint = async (loc) => { if (!(await loc.count())) return "absent"; try { await loc.first().evaluate((e) => e.scrollIntoView({ block: "center" })); await new Promise((r) => setTimeout(r, 150)); const bb = await loc.first().boundingBox(); const ok = await loc.first().evaluate((e, [x, y]) => { const h = document.elementFromPoint(x, y); return !!h && (h === e || e.contains(h)) ? "ok" : "COUVERT par " + (h ? (h.getAttribute("data-anker") || String(h.className).split(" ")[0] || h.tagName) : "rien"); }, [bb.x + bb.width / 2, bb.y + bb.height / 2]); return ok; } catch (x) { return "échec " + String(x.message).slice(0, 80); } };
const mesure = (p, sel) => p.evaluate((sel) => { const W = document.documentElement.clientWidth; const root = document.querySelector(sel); if (!root) return "absent";
  const hors = [], coupe = [];
  for (const e of root.querySelectorAll("*")) { const b = e.getBoundingClientRect(); if (!b.width || getComputedStyle(e).visibility === "hidden") continue; if (b.right > W + 1 || b.left < -1) hors.push((e.getAttribute("data-testid") || String(e.className).split(" ")[0] || e.tagName) + "@" + Math.round(b.left) + "-" + Math.round(b.right));
    const cs = getComputedStyle(e); if (["B", "SMALL", "SPAN", "H2", "H3"].includes(e.tagName) && cs.overflow === "hidden" && cs.webkitLineClamp === "none" && cs.textOverflow !== "ellipsis" && e.scrollWidth > e.clientWidth + 1) coupe.push((String(e.className).split(" ")[0] || e.tagName) + ":" + e.textContent.slice(0, 20)); }
  return { quer: document.scrollingElement.scrollWidth - W, hors: [...new Set(hors)].slice(0, 6), coupe: coupe.slice(0, 6) }; }, sel);
const b = await chromium.launch(); const res = {}; let rouge = 0;
for (const theme of ["light", "dark"]) for (const [w, h] of G) {
  const k = theme + "-" + w + "x" + h; const R = res[k] = {}; const ko = [];
  const p = await (await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, timezoneId: "Europe/Berlin", locale: "de-DE" })).newPage();
  await p.goto(BASIS + "/ma/stunden?dev=ma&mid=bertil-bornemann", { waitUntil: "domcontentloaded" });
  await p.waitForSelector(".maapp [data-anker=ma-tabbar]", { timeout: 60000 }); await p.waitForTimeout(1500);
  const sp = p.getByText(/Später einrichten/); if (await sp.count()) { await sp.first().evaluate((e) => e.click()).catch(() => {}); await p.waitForTimeout(800); }
  await p.evaluate((t) => { document.documentElement.dataset.theme = t; }, theme);
  await p.locator("[data-anker=ma-tabbar] button, [data-anker=ma-tabbar] a").filter({ hasText: /^\s*Stunden/ }).first().click().catch(() => {});
  await p.waitForSelector("[data-anker=mitarbeiter-stunden]", { timeout: 20000 }); await p.waitForTimeout(1500); R.cloche = await p.waitForSelector(".nbell-ruf", { state: "detached", timeout: 20000 }).then(() => "partie").catch(() => "RESTE");   // la notification de cloche (prod) passe
  R.ecran = await mesure(p, "[data-anker=mitarbeiter-stunden]");
  R.tabbar = await p.evaluate(() => { const t = document.querySelector("[data-anker=ma-tabbar]"); const b = t && t.getBoundingClientRect(); return b ? (b.bottom <= innerHeight + 1 && b.top < innerHeight ? "visible" : "HORS") : "absente"; });
  R.vormonat = await atteint(p.locator(".s5-mnav button").first());
  await p.locator(".s5-mnav button").first().click().catch(() => {}); await p.waitForTimeout(500);
  R.mois = await p.locator(".s5-mnav span").textContent();
  R.kpi = await p.evaluate(() => [...document.querySelectorAll(".s5-kpi")].map((e) => { const b = e.getBoundingClientRect(); const c = [...e.children].some((x) => x.scrollWidth > x.clientWidth + 1); return Math.round(b.width) + (c ? " ROGNÉ" : ""); }));
  R.seg = [];
  for (const l of ["Woche", "Monat", "Tag"]) { const s = p.locator(".s5-seg button").filter({ hasText: new RegExp("^" + l + "$") }); R.seg.push(l + ":" + (await atteint(s))); await s.click().catch(() => {}); await p.waitForTimeout(250); }
  const z = p.locator("[data-testid=ma-stunden-tag-zeile]").first();
  R.zeile = await atteint(z); R.quelle = await z.getAttribute("data-quelle").catch(() => null);
  if (w <= 414) await p.screenshot({ path: `${AUS}/${k}-ecran.png`, fullPage: true });
  await z.click().catch(() => {}); await p.waitForTimeout(600);
  const sh = p.locator("[data-testid=ma-stunden-tagblatt]");
  if (!(await sh.count())) { R.blatt = "ABSENT"; ko.push("blatt"); }
  else {
    R.blatt = await sh.evaluate((n) => { const b = n.getBoundingClientRect(); const W = innerWidth, H = innerHeight; const c = document.elementFromPoint(b.left + b.width / 2, Math.min(b.top + 20, H - 2)); const bg = n.closest(".modal-bg"); const zbg = bg ? getComputedStyle(bg).zIndex : "?";
      const dessus = [...document.querySelectorAll("body *")].filter((e) => { const cs = getComputedStyle(e); if (!["fixed", "sticky"].includes(cs.position) || bg.contains(e) || e.contains(bg)) return false; const zz = parseInt(cs.zIndex) || 0; const eb = e.getBoundingClientRect(); const vide = !e.textContent.trim() && !e.querySelector("img,svg,button"); return zz > (parseInt(zbg) || 0) && eb.width && eb.height && !vide && cs.pointerEvents !== "none"; }).map((e) => (e.getAttribute("data-anker") || String(e.className).split(" ")[0]) + " z" + getComputedStyle(e).zIndex);
      return { dansEcran: b.left >= -1 && b.right <= W + 1 && b.top >= -1, depasseBas: Math.max(0, Math.round(b.bottom - H)), scrollable: n.scrollHeight > n.clientHeight + 1 || (bg && bg.scrollHeight > bg.clientHeight + 1), centre: c && n.contains(c) ? "feuille" : (c ? String(c.className).split(" ")[0] : "rien"), zbg, dessus, texte: n.textContent.replace(/\s+/g, " ").slice(0, 160) }; });
    R.blatt.fermer = await atteint(sh.locator(".m-x"));
    R.blatt.action = await sh.locator(".s5-btn").count() ? (await sh.locator(".s5-btn").first().textContent()) + ":" + (await atteint(sh.locator(".s5-btn").first())) : "aucune";
    R.blatt.mesure = await mesure(p, "[data-testid=ma-stunden-tagblatt]");
    if (w <= 414 || w === 1280) await p.screenshot({ path: `${AUS}/${k}-blatt.png` });
    if (!R.blatt.dansEcran || R.blatt.centre !== "feuille" || R.blatt.dessus.length || R.blatt.fermer !== "ok" || /COUVERT|échec/.test(R.blatt.action) || (R.blatt.depasseBas && !R.blatt.scrollable) || R.blatt.mesure.hors.length) ko.push("blatt");
    await p.keyboard.press("Escape"); await p.waitForTimeout(300); R.escape = (await sh.count()) ? "RESTE" : "ferme"; if (R.escape !== "ferme") ko.push("escape");
  }
  if (typeof R.ecran !== "object" || R.ecran.quer > 0 || R.ecran.hors.length || R.ecran.coupe.length) ko.push("ecran");
  if (R.tabbar !== "visible") ko.push("tabbar");
  if (R.vormonat !== "ok" || R.seg.some((s) => !/:ok$/.test(s)) || R.zeile !== "ok" || R.kpi.some((x) => /ROGNÉ/.test(x))) ko.push("cibles");
  R.ko = ko; if (ko.length) rouge++;
  await p.context().close();
}
await b.close(); fs.writeFileSync(`${AUS}/resultat.json`, JSON.stringify(res, null, 1));
for (const [k, R] of Object.entries(res)) console.log(k, R.ko.length ? "ROUGE " + R.ko.join(",") : "ok", JSON.stringify({ e: R.ecran, tb: R.tabbar, m: R.mois, kpi: R.kpi, seg: R.seg, z: R.zeile + "/" + R.quelle, bl: R.blatt && { c: R.blatt.centre, bas: R.blatt.depasseBas, sc: R.blatt.scrollable, z: R.blatt.zbg, d: R.blatt.dessus, f: R.blatt.fermer, a: R.blatt.action, m: R.blatt.mesure }, esc: R.escape }));
console.log("ROUGE", rouge); process.exit(rouge ? 1 : 0);
