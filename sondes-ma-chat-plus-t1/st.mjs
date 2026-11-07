// Sonde C.rel-dt — « Mein Status » (B.ma2 t-1) dans le chat MA, 14 tailles, SANS fermer la cloche.
import { chromium } from "playwright";
import fs from "node:fs";
const BASIS = process.argv[2], AUS = process.argv[3];
const G = [[320, 568], [568, 320], [360, 640], [375, 667], [667, 375], [390, 844], [844, 390], [414, 896], [896, 414], [768, 1024], [1024, 768], [1280, 800], [1440, 900], [1920, 1080]];
function messen(sel) {
  const W = document.documentElement.clientWidth, r = { quer: [], hors: [], coupe: [], ellipsis: [] };
  const sw = document.scrollingElement.scrollWidth - W; if (sw > 0) r.quer.push(sw + "px");
  const root = document.querySelector(sel); if (!root) return { fehlt: sel };
  const vis = (e) => { const b = e.getBoundingClientRect(), s = getComputedStyle(e); return b.width > 2 && b.height > 2 && s.display !== "none" && s.visibility !== "hidden"; };
  const nm = (e) => (e.getAttribute("data-anker") || e.tagName.toLowerCase() + "." + String(e.className || "").split(/\s+/)[0]) + "«" + (e.innerText || "").replace(/\s+/g, " ").trim().slice(0, 24) + "»";
  const rb = root.getBoundingClientRect();
  for (const e of [root, ...root.querySelectorAll("*")]) {
    if (!vis(e)) continue; const b = e.getBoundingClientRect(), s = getComputedStyle(e);
    if (b.right > W + 1 || b.left < -1 || b.right > rb.right + 1) r.hors.push(nm(e) + ` [${Math.round(b.left)},${Math.round(b.right)}]`);
    if (s.textOverflow === "ellipsis" && e.scrollWidth > e.clientWidth + 1) r.ellipsis.push(nm(e));
    if (e.children.length === 0 && (e.innerText || "").trim() && e.scrollWidth > e.clientWidth + 2 && s.overflowX !== "visible") r.coupe.push(nm(e) + ` ${e.scrollWidth}>${e.clientWidth}`);
  }
  return r;
}
async function cliquables(p, sel) {
  const out = []; const loc = p.locator(`${sel} button:visible, ${sel} input:visible, ${sel} label:visible`); const n = await loc.count();
  for (let i = 0; i < n; i++) { const l = loc.nth(i); if (await l.isDisabled().catch(() => false)) continue;
    try { await l.click({ trial: true, timeout: 2000 }); } catch (x) { out.push((await l.evaluate((e) => (e.getAttribute("data-anker") || e.tagName) + "«" + (e.innerText || e.value || "").trim().slice(0, 16) + "»").catch(() => "?")) + " : " + (String(x.message).split("\n").find((s) => /intercepts|viewport|not visible/.test(s)) || "échec").trim().slice(0, 120)); } }
  return out;
}
const b = await chromium.launch(); const res = {}; let rouge = 0;
for (const [w, h] of G) {
  const k = w + "x" + h; const R = res[k] = {};
  const p = await (await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 })).newPage();
  await p.goto(BASIS + "/ma/chat?dev=ma&mid=fabian-nack", { waitUntil: "domcontentloaded" });
  await p.waitForSelector(".maapp [data-anker=ma-tabbar]", { timeout: 60000 }); await p.waitForTimeout(1500);
  const sp = p.getByText(/Später einrichten/); if (await sp.count()) { await sp.first().evaluate((e) => e.click()).catch(() => {}); await p.waitForTimeout(800); }
  await p.locator("[data-anker=ma-tabbar] button, [data-anker=ma-tabbar] a").filter({ hasText: /^\s*Team/ }).first().click().catch(() => {}); await p.waitForTimeout(1200);
  const karte = p.locator("[data-anker='ma-chat.status']").first();
  if (!(await karte.count())) { R.karte = "absente"; rouge++; await p.screenshot({ path: `${AUS}/${k}-absent.png` }); await p.context().close(); continue; }
  await karte.scrollIntoViewIfNeeded();
  // la cloche : NE PAS la fermer. Est-elle là ? recouvre-t-elle « Ändern » ? combien de temps ?
  const glocke = async () => p.evaluate(() => { const g = document.querySelector(".nbell-ruf"); const a = document.querySelector("[data-anker='ma-chat.status.aendern']"); if (!a) return { aendern: "absent" };
    const ab = a.getBoundingClientRect(); const hit = document.elementFromPoint(ab.left + ab.width / 2, ab.top + ab.height / 2);
    return { ruf: !!g && getComputedStyle(g).display !== "none", rufBox: g ? [...Object.values(g.getBoundingClientRect().toJSON()).slice(0, 4).map(Math.round)] : null, aendern: [Math.round(ab.left), Math.round(ab.top), Math.round(ab.right), Math.round(ab.bottom)], centre: hit ? (hit.closest(".nbell-ruf") ? "CLOCHE" : (a.contains(hit) ? "Ändern" : (hit.getAttribute("data-anker") || String(hit.className).split(" ")[0] || hit.tagName))) : "rien" }; });
  R.cloche_t0 = await glocke();
  R.karte = await p.evaluate(messen, "[data-anker='ma-chat.status']"); R.karte.clic = await cliquables(p, "[data-anker='ma-chat.status']");
  await p.screenshot({ path: `${AUS}/${k}-karte.png` });
  await p.waitForTimeout(9000); await karte.scrollIntoViewIfNeeded();
  R.cloche_t10 = await glocke();
  // éditeur ouvert (après, sans toucher la cloche)
  await p.locator("[data-anker='ma-chat.status.aendern']").first().click({ timeout: 4000 }).catch((x) => { R.ouvrir = String(x.message).split("\n")[0].slice(0, 120); });
  await p.waitForTimeout(500);
  R.editeur = await p.evaluate(messen, "[data-anker='ma-chat.status']"); R.editeur.clic = await cliquables(p, "[data-anker='ma-chat.status']");
  await p.screenshot({ path: `${AUS}/${k}-editeur.png` });
  await p.keyboard.press("Escape").catch(() => {});
  // un fil avec des messages d'autres : la puce
  await p.locator("[data-anker='ma-chat.status'] button").filter({ hasText: /Abbrechen/ }).first().click().catch(() => {});
  const fil = p.locator("[data-anker^='ma-chat.fil.a_verwaltung']").first();
  if (await fil.count()) { await fil.click().catch(() => {}); await p.waitForTimeout(1200);
    R.puces = await p.evaluate(() => { const W = document.documentElement.clientWidth; return [...document.querySelectorAll("[data-anker='ma-chat.status.puce']")].map((e) => { const b = e.getBoundingClientRect(); const bub = e.closest(".bub, [data-anker^='ma-chat.nachricht.']") || e.parentElement; const bb = bub.getBoundingClientRect(); return { hors: b.right > W + 1 || b.right > bb.right + 1, coupe: e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).textOverflow !== "ellipsis", ell: getComputedStyle(e).textOverflow === "ellipsis" && e.scrollWidth > e.clientWidth + 1, w: Math.round(b.width) }; }); });
    R.quer_fil = await p.evaluate(() => document.scrollingElement.scrollWidth - document.documentElement.clientWidth);
    await p.screenshot({ path: `${AUS}/${k}-fil.png` }); }
  const bad = (m) => !m || m.fehlt || m.quer.length || m.hors.length || m.coupe.length || m.ellipsis.length || (m.clic || []).length;
  if (bad(R.karte) || bad(R.editeur) || (R.cloche_t0 && R.cloche_t0.centre === "CLOCHE") || (R.puces || []).some((x) => x.hors || x.coupe) || R.quer_fil > 0) rouge++;
  await p.context().close();
}
await b.close(); fs.writeFileSync(`${AUS}/resultat.json`, JSON.stringify(res, null, 1));
for (const [k, R] of Object.entries(res)) console.log(k, JSON.stringify({ c0: R.cloche_t0 && R.cloche_t0.centre, ruf0: R.cloche_t0 && R.cloche_t0.ruf, c10: R.cloche_t10 && R.cloche_t10.centre, ruf10: R.cloche_t10 && R.cloche_t10.ruf, karte: R.karte && typeof R.karte === "object" ? [R.karte.quer, R.karte.hors.slice(0, 2), R.karte.coupe.slice(0, 2), R.karte.ellipsis, R.karte.clic.slice(0, 2)].flat().filter((x) => x && x.length) : R.karte, ed: R.editeur ? [R.editeur.quer, R.editeur.hors.slice(0, 2), R.editeur.coupe.slice(0, 2), R.editeur.ellipsis, R.editeur.clic.slice(0, 2)].flat().filter((x) => x && x.length) : null, puces: (R.puces || []).length, pucesKo: (R.puces || []).filter((x) => x.hors || x.coupe || x.ell).length, querFil: R.quer_fil }));
console.log("ROUGE", rouge); process.exit(rouge ? 1 : 0);
