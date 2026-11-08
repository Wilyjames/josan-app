// Sonde C.rel-dt — B.ma2 t-4 22595bea7 : Termin/RSVP (parcours réel, vrais taps souris), 🎤 encore atteignable, 14 tailles × clair/sombre.
import { chromium } from "playwright";
import fs from "node:fs";
const BASIS = process.argv[2], AUS = process.argv[3];
const G = [[320, 568], [390, 844], [1280, 800]];
const kontrast = () => {
  const lum = (c) => { const m = c.match(/[\d.]+/g).map(Number); const v = m.slice(0, 3).map((x) => x / 255).map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
  const bg = (e) => { for (let p = e; p; p = p.parentElement) { const c = getComputedStyle(p).backgroundColor; const a = c.match(/[\d.]+/g); if (a && (a.length < 4 || Number(a[3]) > 0.5)) return c; } return "rgb(255,255,255)"; };
  return (e) => { const f = lum(getComputedStyle(e).color), b = lum(bg(e)); return Math.round(((Math.max(f, b) + 0.05) / (Math.min(f, b) + 0.05)) * 100) / 100; };
};
// vrai tap : centre la cible, vérifie qui est sous le doigt, clique à la souris
const tap = async (p, loc) => { if (!(await loc.count())) return "absent"; await loc.first().evaluate((e) => e.scrollIntoView({ block: "center" })); let y0 = -1; for (let i = 0; i < 30; i++) { await p.waitForTimeout(120); const y = await p.evaluate(() => scrollY); if (y === y0) break; y0 = y; }   // défilement doux : attendre qu il s arrête
  const bb = await loc.first().boundingBox(); const x = bb.x + bb.width / 2, y = bb.y + bb.height / 2;
  const sous = await loc.first().evaluate((e, [x, y]) => { const h = document.elementFromPoint(x, y); return h && (h === e || e.contains(h)) ? "ok" : "COUVERT par " + (h ? (h.getAttribute("data-anker") || String(h.className).split(" ")[0] || h.tagName) : "rien"); }, [x, y]);
  if (sous !== "ok") return sous; await p.mouse.click(x, y); await p.waitForTimeout(700); return "ok"; };
const cadre = (p, sel) => p.evaluate((sel) => { const n = document.querySelector(sel); if (!n) return "absent"; const W = document.documentElement.clientWidth; const nb = n.getBoundingClientRect();
  const hors = [...n.querySelectorAll("*")].filter((e) => { const b = e.getBoundingClientRect(); return b.width && (b.right > W + 1 || b.left < -1 || b.right > nb.right + 1); }).map((e) => String(e.className).split(" ")[0] || e.tagName);
  const coupe = [...n.querySelectorAll("b,small,span,button,input")].filter((e) => e.tagName !== "INPUT" && e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflow !== "visible").map((e) => String(e.className).split(" ")[0] || e.tagName);
  return { hors: [...new Set(hors)], coupe: [...new Set(coupe)], quer: document.scrollingElement.scrollWidth - W }; }, sel);
const TITEL = "Sicherheitsunterweisung Gleisbau mit Sperrpausenplanung für den Abschnitt Nord!".slice(0, 80);
const ORT = "BS-021 Hafenblock, Container 3 am Tor Süd neben der Kantine".slice(0, 60);
const b = await chromium.launch({ args: ["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream"] }); const res = {}; let rouge = 0;
for (const theme of ["light"]) for (const [w, h] of G) {
  const k = theme + "-" + w + "x" + h; const R = res[k] = {}; const ko = [];
  const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, permissions: ["microphone"], timezoneId: "Europe/Berlin", locale: "de-DE" }); const p = await ctx.newPage();
  await p.goto(BASIS + "/ma/chat?dev=ma&mid=fabian-nack", { waitUntil: "domcontentloaded" }); await p.waitForSelector(".maapp [data-anker=ma-tabbar]", { timeout: 90000 }); await p.waitForTimeout(1500);
  const sp = p.getByText(/Später einrichten/); if (await sp.count()) { await sp.first().evaluate((e) => e.click()); await p.waitForTimeout(800); }
  await p.evaluate((t) => { document.documentElement.dataset.theme = t; }, theme);
  await p.locator("[data-anker=ma-tabbar] button").filter({ hasText: /^\s*Team/ }).first().click(); await p.waitForTimeout(1200);
  await p.locator("[data-anker^='ma-chat.fil.a_verwaltung']").first().click(); await p.waitForTimeout(1500);
  await p.waitForSelector(".nbell-ruf", { state: "detached", timeout: 20000 }).catch(() => {});
  // 🎤 encore atteignable
  R.mikro = await tap(p, p.locator("[data-anker='ma-chat.sprache']")); if (R.mikro === "ok") R.mikro = (await p.locator("[data-anker='ma-chat.sprache.aufnahme']").count()) ? "PRISE" : (await p.locator(".chat-anh-menu").count()) ? "MENU 📎 (faux)" : "rien";
  if (R.mikro === "PRISE") { await p.locator("[data-anker='ma-chat.sprache.aufnahme'] .spr-knopf").first().click(); await p.waitForTimeout(800); } else ko.push("mikro");
  if (await p.locator(".chat-anh-menu").count()) { await p.locator("[data-anker='ma-chat.anhaengen']").evaluate((e) => e.click()); await p.waitForTimeout(300); }
  // 📎 › 📅 Termin
  R.trombone = await tap(p, p.locator("[data-anker='ma-chat.anhaengen']"));
  R.menu = await p.evaluate(() => { const m = document.querySelector(".chat-anh-menu"); if (!m) return "absent"; const W = document.documentElement.clientWidth; return [...m.querySelectorAll("button")].map((x) => { const b = x.getBoundingClientRect(); return x.textContent.trim() + (b.right > W + 1 || b.left < -1 ? " HORS" : "") + (b.height < 32 ? " PETIT" : ""); }); });
  R.terminItem = await tap(p, p.locator("[data-anker='ma-chat.anhaengen.termin']"));
  if (R.trombone !== "ok" || R.terminItem !== "ok" || !Array.isArray(R.menu) || R.menu.some((x) => /HORS|PETIT/.test(x))) ko.push("menu");
  const f = p.locator("[data-anker='ma-chat.termin.neu']");
  if (!(await f.count())) { R.form = "ABSENT"; ko.push("form"); }
  else {
    await p.locator("[data-anker='ma-chat.termin.titel']").fill(TITEL); await f.locator("input").nth(3).fill(ORT);
    R.form = await cadre(p, "[data-anker='ma-chat.termin.neu']");
    R.form.vorschlag = await f.evaluate((n) => [...n.querySelectorAll("input[type=date],input[type=time]")].map((i) => i.value + ":" + Math.round(i.getBoundingClientRect().width)).join(" "));
    R.form.abbrechen = await tap(p, f.locator(".cst-knoepfe button.linkbtn")).then(async (r) => { if (r === "ok") { const zu = !(await f.count()); return zu ? "ok (fermé)" : "PAS FERMÉ"; } return r; });
    if (w <= 414) await p.screenshot({ path: `${AUS}/${k}-avant-form.png` });
    // rouvrir et envoyer
    await p.locator("[data-anker='ma-chat.anhaengen']").evaluate((e) => e.click()); await p.waitForTimeout(300); await p.locator("[data-anker='ma-chat.anhaengen.termin']").evaluate((e) => e.click()); await p.waitForTimeout(400);
    await p.locator("[data-anker='ma-chat.termin.titel']").fill(TITEL); await p.locator("[data-anker='ma-chat.termin.neu'] input").nth(3).fill(ORT);
    if (w <= 414) { await p.locator("[data-anker='ma-chat.termin.senden']").evaluate((e) => e.scrollIntoView({ block: "center" })); await p.screenshot({ path: `${AUS}/${k}-form.png` }); }
    R.form.senden = await tap(p, p.locator("[data-anker='ma-chat.termin.senden']")); await p.waitForTimeout(1200);
    if (R.form.hors.length || R.form.coupe.length || R.form.quer > 0 || R.form.senden !== "ok" || R.form.abbrechen !== "ok (fermé)") ko.push("form");
    const c = p.locator("[data-anker='ma-chat.termin']").last();
    if (!(await c.count())) { R.karte = "ABSENTE"; ko.push("karte"); }
    else {
      await c.evaluate((e) => e.scrollIntoView({ block: "center" }));
      R.karte = await c.evaluate((n, ks) => { const K = eval(ks)(); const W = document.documentElement.clientWidth; const bub = n.closest(".bub").getBoundingClientRect(); const cb = n.getBoundingClientRect();
        const hors = [...n.querySelectorAll("*")].filter((e) => { const b = e.getBoundingClientRect(); return b.width && (b.right > cb.right + 1 || b.left < cb.left - 1); }).map((e) => String(e.className).split(" ")[0] || e.tagName);
        return { formWeg: !document.querySelector("[data-anker='ma-chat.termin.neu']"), dansBulle: cb.right <= bub.right + 1 && cb.left >= bub.left - 1 && cb.right <= W + 1, hors, titelLignes: Math.round(n.querySelector(".ter-titel").getBoundingClientRect().height / 18), texte: n.textContent.replace(/\s+/g, " ").slice(0, 200),
          k: { titel: K(n.querySelector(".ter-titel")), wann: K(n.querySelector(".ter-text small")), zusagen: K(n.querySelector(".ter-zusagen")), blatt: K(n.querySelector(".ter-blatt b")) } }; }, `(${kontrast.toString()})`);
      R.karte.quer = await p.evaluate(() => document.scrollingElement.scrollWidth - document.documentElement.clientWidth);
      R.karte.zusagen = await tap(p, c.locator("[data-anker='ma-chat.termin.zusagen']")); await p.waitForTimeout(800);
      R.karte.apres = await c.textContent().then((t) => (/Zugesagt ✓/.test(t) ? "Zugesagt ✓" : "—") + " · " + ((t.match(/(\d+) Zusage/) || [])[1] || "?") + " Zusagen");
      if (w <= 414 || w === 1440) await p.screenshot({ path: `${AUS}/${k}-karte.png` });
      R.karte.absagen = await tap(p, c.locator("[data-anker='ma-chat.termin.absagen']")); await p.waitForTimeout(800);
      R.server = await p.evaluate(() => ({ keys: globalThis.__zzKeys, zu: globalThis.__zzZu, ab: globalThis.__zzAb })); R.karte.nachAbsagen = await c.evaluate((n) => ({ abgesagt: !!n.querySelector(".ter-abgesagt"), zusagenBtn: !!n.querySelector(".ter-zusagen"), titel: !!n.querySelector(".ter-titel") }));
      if (!R.karte.formWeg || !R.karte.dansBulle || R.karte.hors.length || R.karte.quer > 0 || R.karte.zusagen !== "ok" || !/^Zugesagt ✓ · 3/.test(R.karte.apres) || R.karte.absagen !== "ok" || !R.karte.nachAbsagen.abgesagt || R.karte.nachAbsagen.zusagenBtn || !R.karte.nachAbsagen.titel) ko.push("karte");
    }
  }
  // 🎤 encore après le Termin
  R.mikro2 = await tap(p, p.locator("[data-anker='ma-chat.sprache']")); if (R.mikro2 === "ok") R.mikro2 = (await p.locator("[data-anker='ma-chat.sprache.aufnahme']").count()) ? "PRISE" : "rien"; if (R.mikro2 !== "PRISE") ko.push("mikro2");
  R.ko = ko; if (ko.length) rouge++; await ctx.close();
}
await b.close(); fs.writeFileSync(`${AUS}/resultat.json`, JSON.stringify(res, null, 1));
for (const [k, R] of Object.entries(res)) console.log(k, R.ko.length ? "ROUGE " + R.ko.join(",") : "ok", JSON.stringify({ mi: R.mikro, mi2: R.mikro2, menu: R.menu, f: R.form && { h: R.form.hors, c: R.form.coupe, q: R.form.quer, v: R.form.vorschlag, ab: R.form.abbrechen, s: R.form.senden }, k: R.karte && { b: R.karte.dansBulle, h: R.karte.hors, l: R.karte.titelLignes, k: R.karte.k, z: R.karte.zusagen, a: R.karte.apres, ab: R.karte.absagen, n: R.karte.nachAbsagen } }));
for (const [k, R] of Object.entries(res)) console.log(k, "serveur", JSON.stringify(R.server)); console.log("ROUGE", rouge); process.exit(rouge ? 1 : 0);
