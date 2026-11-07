// Sonde C.rel-dt — B.ma2 9b0b65c98 : t-2 Umfragen (formulaire réel + carte réelle) et t-1b (m-ST1, m-ST2), 14 tailles, clair et sombre.
import { chromium } from "playwright";
import fs from "node:fs";
const BASIS = process.argv[2], AUS = process.argv[3];
const G = [[320, 568], [568, 320], [360, 640], [375, 667], [667, 375], [390, 844], [844, 390], [414, 896], [896, 414], [768, 1024], [1024, 768], [1280, 800], [1440, 900], [1920, 1080]];
const kontrast = () => {
  const lum = (c) => { const m = c.match(/[\d.]+/g).map(Number); const v = m.slice(0, 3).map((x) => x / 255).map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
  const bg = (e) => { for (let p = e; p; p = p.parentElement) { const c = getComputedStyle(p).backgroundColor; const a = c.match(/[\d.]+/g); if (a && (a.length < 4 || Number(a[3]) > 0.5)) return c; } return "rgb(255,255,255)"; };
  return (e) => { const f = lum(getComputedStyle(e).color), b = lum(bg(e)); return Math.round(((Math.max(f, b) + 0.05) / (Math.min(f, b) + 0.05)) * 100) / 100; };
};
const atteint = async (loc) => { if (!(await loc.count())) return "absent"; try { await loc.first().scrollIntoViewIfNeeded({ timeout: 1500 }); await loc.first().click({ trial: true, timeout: 1500 }); return "ok"; } catch (x) { return (String(x.message).split("\n").find((s) => /intercepts/.test(s)) || "échec").trim().slice(0, 140); } };
const quer = (p) => p.evaluate(() => document.scrollingElement.scrollWidth - document.documentElement.clientWidth);
const b = await chromium.launch(); const res = {}; let rouge = 0;
for (const theme of ["light", "dark"]) for (const [w, h] of G) {
  const k = theme + "-" + w + "x" + h; const R = res[k] = {}; const ko = [];
  const p = await (await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 })).newPage();
  await p.goto(BASIS + "/ma/chat?dev=ma&mid=fabian-nack", { waitUntil: "domcontentloaded" });
  await p.waitForSelector(".maapp [data-anker=ma-tabbar]", { timeout: 60000 }); await p.waitForTimeout(1500);
  const sp = p.getByText(/Später einrichten/); if (await sp.count()) { await sp.first().evaluate((e) => e.click()).catch(() => {}); await p.waitForTimeout(800); }
  await p.evaluate((t) => { document.documentElement.dataset.theme = t; }, theme);
  await p.locator("[data-anker=ma-tabbar] button, [data-anker=ma-tabbar] a").filter({ hasText: /^\s*Team/ }).first().click().catch(() => {}); await p.waitForTimeout(1500);
  // m-ST2 : formulaire Mein Status ouvert, Abbrechen / Speichern atteignables (pas sous le FAB)
  await p.locator("[data-anker='ma-chat.status.aendern']").first().click().catch(() => {}); await p.waitForTimeout(500);
  await p.locator("[data-anker='ma-chat.status.text']").first().fill("Auf der Baustelle Karlsruhe Gbf").catch(() => {});
  R.st2 = { abbrechen: await atteint(p.locator(".cst-form .cst-knoepfe button.linkbtn").filter({ hasText: /Abbrechen/ })), speichern: await atteint(p.locator("[data-anker='ma-chat.status.speichern']")), quer: await quer(p) };
  if (R.st2.abbrechen !== "ok" || R.st2.speichern !== "ok" || R.st2.quer > 0) ko.push("st2");
  if (w <= 414) await p.screenshot({ path: `${AUS}/${k}-st2.png` });
  await p.locator(".cst-form .cst-knoepfe button.linkbtn").filter({ hasText: /Abbrechen/ }).first().click().catch(() => {}); await p.waitForTimeout(300);
  // t-2 : 📎 › 📊 Umfrage dans un vrai fil
  await p.locator("[data-anker^='ma-chat.fil.a_verwaltung']").first().click().catch(() => {}); await p.waitForTimeout(1200);
  await p.locator("[data-anker='ma-chat.anhaengen']").first().click().catch(() => {}); await p.waitForTimeout(300);
  await p.locator("[data-anker='ma-chat.anhaengen.umfrage']").first().click().catch(() => {}); await p.waitForTimeout(400);
  const f = p.locator("[data-anker='ma-chat.umfrage.neu']");
  if (!(await f.count())) { R.form = "ABSENT"; ko.push("form"); }
  else {
    await p.locator("[data-anker='ma-chat.umfrage.frage']").fill("Wann fahren wir morgen zur Baustelle Donaudampfschifffahrtsgesellschaft los?");
    const ins = f.locator(".umf-form-zeile input");
    await ins.nth(0).fill("6 Uhr am Hof"); await ins.nth(1).fill("Sechs Uhr dreißig direkt an der Ausfahrt Mannheim-Nord, Tor 3");
    await f.locator(".umf-plus").click(); await f.locator(".umf-form-zeile input").nth(2).fill("7 Uhr");
    R.form = await f.evaluate((n) => { const W = document.documentElement.clientWidth; const fb = n.getBoundingClientRect(); const hors = [...n.querySelectorAll("input,button,label")].filter((e) => { const b = e.getBoundingClientRect(); return b.width && (b.right > W + 1 || b.left < -1 || b.right > fb.right + 1); }).length;
      const petits = [...n.querySelectorAll("button")].filter((e) => e.getBoundingClientRect().height < 32).map((e) => e.textContent.trim().slice(0, 12)); return { hors, petits, l: Math.round(fb.left), r: Math.round(fb.right) }; });
    R.form.quer = await quer(p);
    R.form.senden = await atteint(p.locator("[data-anker='ma-chat.umfrage.senden']"));
    R.form.abbrechen = await atteint(f.locator(".cst-knoepfe button.linkbtn"));
    R.form.weg = await atteint(f.locator(".umf-weg"));
    if (R.form.hors || R.form.quer > 0 || R.form.senden !== "ok" || R.form.abbrechen !== "ok" || R.form.weg !== "ok") ko.push("form");
    await p.locator("[data-anker='ma-chat.umfrage.senden']").scrollIntoViewIfNeeded();
    await p.screenshot({ path: `${AUS}/${k}-form.png` });
    await p.locator("[data-anker='ma-chat.umfrage.senden']").click().catch(() => {}); await p.waitForTimeout(1500);
    const c = p.locator("[data-anker='ma-chat.umfrage']").last();
    if (!(await c.count())) { R.karte = "ABSENTE"; ko.push("karte"); }
    else {
      await c.scrollIntoViewIfNeeded();
      R.karte = await c.evaluate((n, ks) => { const K = eval(ks)(); const W = document.documentElement.clientWidth; const bub = n.closest(".bub").getBoundingClientRect(); const cb = n.getBoundingClientRect();
        const opt = [...n.querySelectorAll(".umf-option")]; return { formWeg: !document.querySelector("[data-anker='ma-chat.umfrage.neu']"), hors: cb.right > bub.right + 1 || cb.right > W + 1 || opt.some((o) => o.getBoundingClientRect().right > cb.right + 1), coupe: opt.some((o) => o.scrollWidth > o.clientWidth + 1), h: opt.map((o) => Math.round(o.getBoundingClientRect().height)),
          k: { frage: K(n.querySelector(".umf-frage")), opt: K(n.querySelector(".umf-text")), zahl: K(n.querySelector(".umf-zahl")), hinweis: K(n.querySelector(".umf-hinweis")) } }; }, `(${kontrast.toString()})`);
      R.karte.quer = await quer(p);
      R.karte.vote = await atteint(c.locator(".umf-option").first());
      await c.locator(".umf-option").first().click().catch(() => {}); await p.waitForTimeout(700);
      R.karte.apres = await c.locator(".umf-option.an").count();
      R.karte.beenden = await atteint(c.locator("[data-anker='ma-chat.umfrage.beenden']"));
      await c.scrollIntoViewIfNeeded(); await p.screenshot({ path: `${AUS}/${k}-karte.png` });
      if (R.karte.hors || R.karte.coupe || R.karte.quer > 0 || R.karte.vote !== "ok" || R.karte.apres !== 1 || R.karte.beenden !== "ok" || !R.karte.formWeg) ko.push("karte");
    }
  }
  // m-ST1 : puce longue sur la bulle d'un collègue (CSS réelle) — passe à la ligne, reste dans la bulle
  R.st1 = await p.evaluate(() => { const mine = document.querySelector("[data-anker^='ma-chat.nachricht.']"); if (!mine) return "pas de bulle"; const bub = mine.closest(".bub") || mine;
    const n = document.createElement("div"); n.className = bub.className.replace(/\bme\b/g, ""); n.innerHTML = `<div class="bub-n"><span aria-hidden="true" class="csk-ini" style="width:20px;height:20px;font-size:8px">AB</span>Anna-Lena Beispielname-Langhausen<span class="cst-puce" data-anker="ma-chat.status.puce">🚧 Auf der Baustelle Donaudampfschifffahrt bis 14 Uhr, Tor 3</span></div><div class="bub-t">Morgen 6 Uhr am Tor 3?</div>`;
    bub.parentElement.insertBefore(n, bub); const W = document.documentElement.clientWidth; const pu = n.querySelector(".cst-puce"); const pb = pu.getBoundingClientRect(); const nb = n.getBoundingClientRect();
    return { hors: pb.right > W + 1 || pb.right > nb.right + 1 || pb.left < nb.left - 1, coupe: pu.scrollWidth > pu.clientWidth + 1, largeur: Math.round(pb.width), bulle: Math.round(nb.width), quer: document.scrollingElement.scrollWidth - W }; });
  if (typeof R.st1 !== "object" || R.st1.hors || R.st1.coupe || R.st1.quer > 0 || R.st1.largeur < Math.min(120, R.st1.bulle * 0.5)) ko.push("st1");
  R.ko = ko; if (ko.length) rouge++;
  await p.context().close();
}
await b.close(); fs.writeFileSync(`${AUS}/resultat.json`, JSON.stringify(res, null, 1));
for (const [k, R] of Object.entries(res)) console.log(k, R.ko.length ? "ROUGE " + R.ko.join(",") : "ok", JSON.stringify({ st2: R.st2, form: R.form, karte: R.karte, st1: R.st1 }));
console.log("ROUGE", rouge); process.exit(rouge ? 1 : 0);
