// Sonde C.rel-dt — B.ma2 63e2b5dfc t-3 : Sprachnachrichten, micro factice de Chromium, 14 tailles, clair et sombre.
import { chromium } from "playwright";
import fs from "node:fs";
const BASIS = process.argv[2], AUS = process.argv[3];
const G = [[320, 568], [568, 320], [360, 640], [375, 667], [667, 375], [390, 844], [844, 390], [414, 896], [896, 414], [768, 1024], [1024, 768], [1280, 800], [1440, 900], [1920, 1080]];
const kontrast = () => {
  const lum = (c) => { const m = c.match(/[\d.]+/g).map(Number); const v = m.slice(0, 3).map((x) => x / 255).map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
  const bg = (e) => { for (let p = e; p; p = p.parentElement) { const c = getComputedStyle(p).backgroundColor; const a = c.match(/[\d.]+/g); if (a && (a.length < 4 || Number(a[3]) > 0.5)) return c; } return "rgb(255,255,255)"; };
  return (e) => { const f = lum(getComputedStyle(e).color), b = lum(bg(e)); return Math.round(((Math.max(f, b) + 0.05) / (Math.min(f, b) + 0.05)) * 100) / 100; };
};
const atteint = async (loc) => { if (!(await loc.count())) return "absent"; try { await loc.first().click({ trial: true, timeout: 2000 }); return "ok"; } catch (x) { return (String(x.message).split("\n").find((s) => /intercepts|outside|not visible|disabled/.test(s)) || "échec").replace(/\u001b\[\d+m/g, "").trim().slice(0, 140); } };
const cadre = (p, sel) => p.evaluate((sel) => { const n = document.querySelector(sel); if (!n) return "absent"; const W = document.documentElement.clientWidth; const nb = n.getBoundingClientRect();
  const hors = [...n.querySelectorAll("*")].filter((e) => { const b = e.getBoundingClientRect(); return b.width && (b.right > W + 1 || b.left < -1 || b.right > nb.right + 1 || b.left < nb.left - 1); }).map((e) => String(e.className).split(" ")[0] || e.tagName);
  return { l: Math.round(nb.left), r: Math.round(nb.right), hors: [...new Set(hors)], quer: document.scrollingElement.scrollWidth - W }; }, sel);
const b = await chromium.launch({ args: ["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream"] }); const res = {}; let rouge = 0;
for (const theme of ["light", "dark"]) for (const [w, h] of G) {
  const k = theme + "-" + w + "x" + h; const R = res[k] = {}; const ko = [];
  const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, permissions: ["microphone"] });
  await ctx.addInitScript(() => { window.__zzPistes = []; const md = navigator.mediaDevices; if (!md) return; const o = md.getUserMedia.bind(md); md.getUserMedia = async (c) => { const s = await o(c); window.__zzPistes.push(...s.getTracks()); return s; }; });
  const p = await ctx.newPage();
  await p.goto(BASIS + "/ma/chat?dev=ma&mid=fabian-nack", { waitUntil: "domcontentloaded" });
  await p.waitForSelector(".maapp [data-anker=ma-tabbar]", { timeout: 60000 }); await p.waitForTimeout(1500);
  const sp = p.getByText(/Später einrichten/); if (await sp.count()) { await sp.first().evaluate((e) => e.click()).catch(() => {}); await p.waitForTimeout(800); }
  await p.evaluate((t) => { document.documentElement.dataset.theme = t; }, theme);
  await p.locator("[data-anker=ma-tabbar] button, [data-anker=ma-tabbar] a").filter({ hasText: /^\s*Team/ }).first().click().catch(() => {}); await p.waitForTimeout(1500);
  await p.locator("[data-anker^='ma-chat.fil.a_verwaltung']").first().click().catch(() => {}); await p.waitForTimeout(6000);   // la notification de cloche (prod) passe
  const mik = p.locator("[data-anker='ma-chat.sprache']");
  // vrai tap au centre du 🎤 (souris réelle), puis fermeture d'un éventuel menu 📎
  await mik.scrollIntoViewIfNeeded(); const mb = await mik.boundingBox(); await p.mouse.click(mb.x + mb.width / 2, mb.y + mb.height / 2); await p.waitForTimeout(1200);
  R.mikro = (await p.locator("[data-anker='ma-chat.sprache.aufnahme']").count()) ? "ok" : (await p.locator(".chat-anh-menu").count()) ? "TAP → MENU 📎" : "TAP → rien";
  if (R.mikro === "ok") { await p.locator("[data-anker='ma-chat.sprache.aufnahme'] .spr-knopf").first().click().catch(() => {}); await p.waitForTimeout(600); }
  else if (await p.locator(".chat-anh-menu").count()) { await p.locator("[data-anker='ma-chat.anhaengen']").evaluate((e) => e.click()); await p.waitForTimeout(300); }
  await p.evaluate(() => { window.__zzPistes = window.__zzPistes.filter((t) => t.readyState === "live"); }); R.rangee = await p.evaluate(() => { const m = document.querySelector("[data-anker='ma-chat.sprache']"); const r = m && m.parentElement; const W = document.documentElement.clientWidth; if (!r) return "absent"; const bb = r.getBoundingClientRect(); return { hors: [...r.children].filter((e) => { const b = e.getBoundingClientRect(); return b.width && (b.right > W + 1 || b.right > bb.right + 1); }).length, h: Math.round(m.getBoundingClientRect().height), w: Math.round(m.getBoundingClientRect().width), quer: document.scrollingElement.scrollWidth - W }; });
  if (R.mikro !== "ok") ko.push("tap🎤"); if (typeof R.rangee !== "object" || R.rangee.hors || R.rangee.quer > 0) ko.push("mikro");
  // 1) annuler : la piste du micro doit s'arrêter
  await mik.evaluate((e) => e.click()); await p.waitForTimeout(1500);
  await p.locator("[data-anker='ma-chat.sprache.aufnahme'] .spr-knopf").first().click().catch(() => {}); await p.waitForTimeout(500);
  R.annul = await p.evaluate(() => ({ pistes: window.__zzPistes.length, vivantes: window.__zzPistes.filter((t) => t.readyState === "live").length, saisie: !!document.querySelector("textarea.chat-ta") }));
  if (!R.annul.pistes || R.annul.vivantes || !R.annul.saisie) ko.push("annul");
  // 2) prise, barre, anhören, envoi
  await mik.evaluate((e) => e.click()); await p.waitForTimeout(2500);
  R.barre = await cadre(p, "[data-anker='ma-chat.sprache.aufnahme']");
  R.barre.boutons = [];
  for (const s of [".spr-knopf >> nth=0", ".spr-knopf >> nth=1", ".spr-senden"]) R.barre.boutons.push(await atteint(p.locator("[data-anker='ma-chat.sprache.aufnahme'] " + s)));
  if (typeof R.barre !== "object" || R.barre.hors.length || R.barre.quer > 0 || R.barre.boutons.some((x) => x !== "ok")) ko.push("barre");
  if (w <= 414) await p.screenshot({ path: `${AUS}/${k}-barre.png` });
  await p.locator("[data-anker='ma-chat.sprache.aufnahme'] .spr-knopf").nth(1).click().catch(() => {}); await p.waitForTimeout(1200);
  R.ecoute = await cadre(p, ".spr-block");
  if (typeof R.ecoute === "object") { R.ecoute.envoi = await atteint(p.locator(".spr-block .spr-senden")); R.ecoute.jeter = await atteint(p.locator(".spr-block .spr-knopf")); R.ecoute.audio = await p.locator(".spr-block audio").count(); }
  if (typeof R.ecoute !== "object" || R.ecoute.hors.length || R.ecoute.quer > 0 || R.ecoute.envoi !== "ok" || R.ecoute.jeter !== "ok") ko.push("ecoute");
  if (w <= 414) await p.screenshot({ path: `${AUS}/${k}-ecoute.png` });
  await p.locator(".spr-block .spr-senden").click().catch(() => {}); await p.waitForTimeout(1800);
  R.apresEnvoi = await p.evaluate(() => ({ vivantes: window.__zzPistes.filter((t) => t.readyState === "live").length, saisie: !!document.querySelector("textarea.chat-ta") }));
  if (R.apresEnvoi.vivantes || !R.apresEnvoi.saisie) ko.push("apresEnvoi");
  const bl = p.locator("[data-anker='ma-chat.sprache.blase']").last();
  if (!(await bl.count())) { R.blase = "ABSENTE"; ko.push("blase"); }
  else {
    await bl.scrollIntoViewIfNeeded();
    R.blase = await bl.evaluate((n, ks) => { const K = eval(ks)(); const W = document.documentElement.clientWidth; const bub = n.closest(".bub").getBoundingClientRect(); const nb = n.getBoundingClientRect(); const pl = n.querySelector(".spr-play").getBoundingClientRect(); const we = n.querySelector(".spr-welle").getBoundingClientRect();
      return { hors: nb.right > bub.right + 1 || nb.left < bub.left - 1 || nb.right > W + 1 || we.right > nb.right + 1, play: [Math.round(pl.width), Math.round(pl.height)], welle: Math.round(we.width), k: { dauer: K(n.querySelector(".spr-dauer")), play: K(n.querySelector(".spr-play")) }, quer: document.scrollingElement.scrollWidth - W }; }, `(${kontrast.toString()})`);
    R.blase.lire = await atteint(bl.locator(".spr-play"));
    const a0 = await bl.locator(".spr-play").getAttribute("aria-label"); await bl.locator(".spr-play").click().catch(() => {}); await p.waitForTimeout(1200);
    R.blase.etat = a0 + " → " + (await bl.locator(".spr-play").getAttribute("aria-label")) + (await bl.locator(".spr-nv").count() ? " (NV)" : "");
    await p.screenshot({ path: `${AUS}/${k}-blase.png` });
    if (R.blase.hors || R.blase.quer > 0 || R.blase.lire !== "ok" || R.blase.play[1] < 32 || a0 === (await bl.locator(".spr-play").getAttribute("aria-label"))) ko.push("blase");
  }
  R.ko = ko; if (ko.length) rouge++;
  await ctx.close();
}
await b.close(); fs.writeFileSync(`${AUS}/resultat.json`, JSON.stringify(res, null, 1));
for (const [k, R] of Object.entries(res)) console.log(k, R.ko.length ? "ROUGE " + R.ko.join(",") : "ok", JSON.stringify({ tap: R.mikro, m: R.rangee, an: R.annul, ba: R.barre && R.barre.boutons, bh: R.barre && R.barre.hors, ec: R.ecoute && [R.ecoute.hors, R.ecoute.audio], ae: R.apresEnvoi, bl: R.blase }));
console.log("ROUGE", rouge); process.exit(rouge ? 1 : 0);
