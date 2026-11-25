// Banc M8.ersatz-m3 : Tagesbericht au téléphone (390/360) + sombre. Local seulement (localhost), données de démo.
const { chromium, devices } = require("/home/user/josan-app/node_modules/playwright");
const fs = require("node:fs");
const path = require("node:path");
const OUT = "/home/user/bus/travail/M8.ersatz-m3/banc-390";
const BASE = "http://localhost:5297";
const KEYS = ["modul","erinnerung","ablauf","auftrag","datenschutz","datenschutz_angaben","design","dialog","diktat","josan","lernen","schnell","uebergabe","vertretung","vorrat","vorschlag","ziele","zielgespraech"];
const NUR = (process.argv[2] || "").split(",").filter(Boolean);
const FORMATE = [
  { id: "390_hell", ctx: { ...devices["iPhone 13"] }, dunkel: false },
  { id: "390_dunkel", ctx: { ...devices["iPhone 13"] }, dunkel: true },
  { id: "360_hell", ctx: { ...devices["iPhone 13"], viewport: { width: 360, height: 780 }, screen: { width: 360, height: 780 } }, dunkel: false },
  { id: "1500_dunkel", ctx: { viewport: { width: 1500, height: 950 } }, dunkel: true },
].filter((f) => !process.argv[3] || process.argv[3].split(",").includes(f.id));
const SZENEN = [
  { id: "mein-tag", view: "tagesbericht", ansicht: "tag", diktat: true, fokus: ".tb-diktat" },
  { id: "mein-kw", view: "tagesbericht", ansicht: "kw" },
  { id: "mein-monat", view: "tagesbericht", ansicht: "monat" },
  { id: "mein-jahr", view: "tagesbericht", ansicht: "jahr" },
  { id: "meine-daten", view: "tagesbericht", ansicht: "tag", angaben: true, klick: "Meine Daten", fokus: "Überblick als Datei herunterladen" },
  { id: "mein-zielgespraech", view: "tagesbericht", ansicht: "tag", zg: true, klick: "Mein Zielgespräch", fokus: '[data-anker="tagesbericht.mein-zielgespraech"]' },
  { id: "team-cockpit", view: "tagesberichte_team", reiter: "cockpit", fokus: ".tb-matrix" },
  { id: "team-auftraege", view: "tagesberichte_team", reiter: "auftraege", funktion: true, fokus: "Abteilung der Funktion" },
  { id: "team-auftraege-fehler", view: "tagesberichte_team", reiter: "auftraege", stoerung: "offline", fokus: "Aufträge konnten nicht geladen werden." },
  { id: "team-ablauf", view: "tagesberichte_team", reiter: "ablauf" },
  { id: "team-lernen", view: "tagesberichte_team", reiter: "vorschlaege" },
  { id: "team-stamm", view: "tagesberichte_team", reiter: "stamm" },
  { id: "team-stamm-personen", view: "tagesberichte_team", reiter: "stamm", klick: "Personen" },
  { id: "team-vertretung", view: "tagesberichte_team", reiter: "vertretung" },
  { id: "team-ziele", view: "tagesberichte_team", reiter: "ziele" },
].filter((s) => !NUR.length || NUR.includes(s.id));

function messen() {
  const iw = document.documentElement.clientWidth;
  const modul = document.querySelector(".tb-modul");
  const sichtbar = (el) => { const r = el.getBoundingClientRect(); const s = getComputedStyle(el); return r.width > 0 && r.height > 0 && s.visibility !== "hidden" && s.display !== "none" && Number(s.opacity) > 0; };
  const winzig = (el) => { const r = el.getBoundingClientRect(); const s = getComputedStyle(el); return r.width <= 2 || r.height <= 2 || (s.clip && s.clip !== "auto") || s.clipPath === "inset(50%)"; };
  const kl = (el) => { for (let e = el; e && e !== document.body; e = e.parentElement) { const k = [...(e.classList || [])].find((c) => c.startsWith("tb-")); if (k) return k; } return el.tagName.toLowerCase(); };
  const text = (el) => [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join("").trim();
  const alle = modul ? [...modul.querySelectorAll("*")].filter((e) => !winzig(e)) : [];
  // 1. débord de page
  const sw = document.documentElement.scrollWidth, cw = document.documentElement.clientWidth;
  const ueber = []; if (sw > cw) for (const el of document.querySelectorAll("body *")) { const r = el.getBoundingClientRect(); if (r.right > cw + 1 && r.width > 0 && sichtbar(el)) { let clipped = false; for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) { const o = getComputedStyle(p).overflowX; if (o === "auto" || o === "scroll" || o === "hidden") { clipped = true; break; } } if (!clipped) ueber.push(kl(el) + "@" + Math.round(r.right)); } }
  // 2. cibles < 44
  const ziel = alle.filter((el) => el.matches("a[href],button,input:not([type=hidden]):not([type=checkbox]):not([type=radio]),select,textarea,summary,[role=tab],[role=button],[role=switch]") && sichtbar(el));
  const cbs = alle.filter((el) => el.matches("input[type=checkbox],input[type=radio]") && sichtbar(el)).map((el) => { const l = el.closest("label") || el; return l; });
  const klein = [...ziel, ...cbs].map((el) => { const r = el.getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height), k: kl(el), t: (el.getAttribute("aria-label") || el.innerText || el.value || "").trim().replace(/\s+/g, " ").slice(0, 28) }; })
    .filter((x) => Math.min(x.w, x.h) < 44);
  // 3. coupés
  const gekappt = [];
  for (const el of alle) { const t = text(el); if (!t || !sichtbar(el)) continue; const s = getComputedStyle(el);
    if ((el.scrollWidth > el.clientWidth + 1 && el.clientWidth > 0 && s.overflowX !== "visible" && s.overflowX !== "auto" && s.overflowX !== "scroll") || (s.textOverflow === "ellipsis" && el.scrollWidth > el.clientWidth + 1)) gekappt.push(kl(el) + " «" + t.slice(0, 30) + "» " + el.scrollWidth + ">" + el.clientWidth);
    const r = el.getBoundingClientRect(); if (r.right > cw + 2) { let clip = false; for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) { const o = getComputedStyle(p).overflowX; if (o === "auto" || o === "scroll") { clip = true; break; } } if (!clip) gekappt.push(kl(el) + " «" + t.slice(0, 30) + "» dépasse l'écran " + Math.round(r.right)); } }
  // 4. contraste
  const cnv = document.createElement("canvas"); cnv.width = cnv.height = 1; const cx = cnv.getContext("2d", { willReadFrequently: true });
  const rgba = (s) => { if (!s || s === "transparent") return [0, 0, 0, 0]; cx.clearRect(0, 0, 1, 1); cx.fillStyle = "rgba(0,0,0,0)"; cx.fillStyle = s; cx.fillRect(0, 0, 1, 1); const d = cx.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
  const ov = (o, u) => { const a = o[3] + u[3] * (1 - o[3]); if (!a) return [0, 0, 0, 0]; return [0, 1, 2].map((i) => (o[i] * o[3] + u[i] * u[3] * (1 - o[3])) / a).concat(a); };
  const grund = (el) => { const k = []; for (let e = el; e; e = e.parentElement) k.push(e); let c = [255, 255, 255, 1]; for (const e of k.reverse()) { const b = rgba(getComputedStyle(e).backgroundColor); if (b[3] > 0) c = ov(b, c); } return c; };
  const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
  const kontr = []; const alleK = [];
  for (const el of alle) { const t = text(el); if (!t || !sichtbar(el) || el.closest("[aria-hidden=true]") || el.tagName === "OPTION") continue; if (el.closest(":disabled,[aria-disabled=true]")) continue;
    const s = getComputedStyle(el); const bg = grund(el); const fg = ov(rgba(s.color), bg); const L1 = lum(fg), L2 = lum(bg); const r = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
    const gross = parseFloat(s.fontSize) >= 24 || (parseFloat(s.fontSize) >= 18.66 && Number(s.fontWeight) >= 700);
    alleK.push([r, Math.round(r * 100) / 100 + " " + kl(el) + " «" + t.slice(0, 26) + "»"]);
    if (r < (gross ? 3 : 4.5)) kontr.push(Math.round(r * 100) / 100 + " " + kl(el) + " «" + t.slice(0, 26) + "»"); }
  alleK.sort((a, b) => a[0] - b[0]); const kMin = alleK.slice(0, 4).map((x) => x[1]); const nText = alleK.length;
  // 5. désactivés sans motif
  const dis = alle.filter((el) => el.matches("button:disabled,button[aria-disabled=true],input:disabled,select:disabled,textarea:disabled") && sichtbar(el));
  const ohneMotiv = [];
  for (const el of dis) {
    const ids = (el.getAttribute("aria-describedby") || "").split(/\s+/).filter(Boolean);
    const beschr = ids.map((i) => document.getElementById(i)).filter((x) => x && sichtbar(x) && x.innerText.trim());
    let nachbar = null;
    const r = el.getBoundingClientRect();
    // un texte visible juste sous ou à côté du bouton (dans 80 px), hors boutons
    for (const p of modul.querySelectorAll("p,small,span,div,li")) { if (p.contains(el) || el.contains(p) || p.closest("button")) continue; const t = text(p); if (!t || !sichtbar(p)) continue; const q = p.getBoundingClientRect(); if (q.top >= r.top - 4 && q.top - r.bottom < 80 && q.left < r.right + 40 && q.right > r.left - 40 && /[a-zäöü]{3}/i.test(t) && !/^(Abbrechen|Speichern|Senden)$/.test(t)) { nachbar = t.slice(0, 60); break; } }
    const lab = (el.innerText || el.getAttribute("aria-label") || el.name || "").trim().slice(0, 30);
    if (!beschr.length && !nachbar) ohneMotiv.push(kl(el) + " «" + lab + "»");
    else el.__motif = (beschr[0] && beschr[0].innerText.slice(0, 60)) || nachbar;
  }
  const motive = dis.map((el) => "«" + (el.innerText || el.getAttribute("aria-label") || "").trim().slice(0, 24) + "» → " + (el.__motif ? "«" + el.__motif + "»" : "AUCUN"));
  // 6. double cadre autour d'un choix
  const bord = (e) => { const s = getComputedStyle(e); return ["Top", "Right", "Bottom", "Left"].filter((x) => parseFloat(s["border" + x + "Width"]) > 0 && s["border" + x + "Style"] !== "none" && rgba(s["border" + x + "Color"])[3] > 0.1).length >= 3 || (s.boxShadow && s.boxShadow !== "none" && /0px 0px 0px [1-9]/.test(s.boxShadow)); };
  const doppel = [];
  for (const el of alle.filter((e) => e.matches("select,input:not([type=checkbox]):not([type=radio]),textarea,[role=radiogroup],[role=listbox],[role=combobox],[aria-haspopup=listbox]") && sichtbar(e))) {
    if (!bord(el)) continue; const r = el.getBoundingClientRect();
    for (let p = el.parentElement, n = 0; p && n < 3 && p !== modul; p = p.parentElement, n++) { const q = p.getBoundingClientRect(); if (bord(p) && q.height - r.height < 40 && q.width - r.width < 60) { doppel.push(kl(el) + " dans " + kl(p) + " (" + Math.round(r.width) + "×" + Math.round(r.height) + " / " + Math.round(q.width) + "×" + Math.round(q.height) + ")"); break; } }
  }
  // 7. tableaux : défilement dans le cadre
  const tabellen = [...(modul ? modul.querySelectorAll("table") : [])].filter(sichtbar).map((t) => { let w = t.parentElement; while (w && w !== modul && !/auto|scroll/.test(getComputedStyle(w).overflowX)) w = w.parentElement; const tr = t.getBoundingClientRect(); return { k: kl(t), tw: Math.round(tr.width), rahmen: w && w !== modul ? Math.round(w.getBoundingClientRect().width) + "/" + getComputedStyle(w).overflowX : "aucun", rechts: Math.round(tr.right) }; });
  const diktat = [...document.querySelectorAll(".tb-diktat button, button.tb-diktat, .tb-diktat")].filter(sichtbar).map((e) => { const r = e.getBoundingClientRect(); return e.tagName + "." + e.className + " " + Math.round(r.width) + "×" + Math.round(r.height) + " «" + (e.getAttribute("aria-label") || e.innerText).trim().slice(0, 20) + "»"; });
  const mails = (modul ? modul.innerText : "").match(/[\w.+-]+@[\w-]+\.[\w.]+/g) || [];
  return { iw, sw, cw, ueber: ueber.slice(0, 6), klein, gekappt: gekappt.slice(0, 8), kontr: kontr.slice(0, 10), kMin, nText, nKontr: kontr.length, ohneMotiv, motive, doppel, tabellen, diktat, mails: [...new Set(mails)].slice(0, 5), theme: document.documentElement.dataset.theme, modul: !!modul, text: modul ? modul.innerText.slice(0, 160).replace(/\s+/g, " ") : document.body.innerText.slice(0, 160) };
}

async function setup(page, sz, fmt) {
  const q = "?demo=dispo&tagesbericht=an" + (sz.stoerung ? "&tb_fehler=" + sz.stoerung : "");
  await page.goto(BASE + "/" + q, { waitUntil: "load", timeout: 120000 });
  await page.waitForFunction(() => /Profil wählen/.test(document.body.innerText) || document.querySelector("[data-view]"), null, { timeout: 120000 });
  if (await page.evaluate(() => /Profil wählen/.test(document.body.innerText))) { await page.getByText("Administrator", { exact: true }).first().click(); await page.waitForSelector("[data-view]", { timeout: 60000 }); }
  await page.waitForTimeout(1500);
  const theme = await page.evaluate(() => document.documentElement.dataset.theme);
  if ((theme === "dark") !== fmt.dunkel) {
    // le mode sombre de la maison : ui.theme "dunkel" rangé par lokaleAnzeigeSchreiben (josan:anzeige), lu au chargement → <html data-theme="dark">
    await page.evaluate(async (d) => { const m = await import("/src/lib/ui-schrift.js"); m.lokaleAnzeigeSchreiben({ ...m.lokaleAnzeige(), theme: d ? "dunkel" : "hell" }); }, fmt.dunkel);
    await page.reload({ waitUntil: "load" });
    await page.waitForSelector("[data-view]", { timeout: 60000 });
    await page.waitForTimeout(1500);
  }
  await page.evaluate(async ({ keys, ansicht, stoerung }) => {
    const bf = await import("/src/data/backendFlag.js"); const k = {}; for (const x of keys) k["tagesbericht:" + x] = "an"; bf._readFromFuerBank(k);
    try { localStorage.setItem("tagesbericht:ansicht", ansicht || "tag"); } catch { /* */ }
    if (stoerung) { const d = await import("/src/modules/tagesbericht/demo.js"); d.demoStoerungSetzen(stoerung); }
  }, { keys: KEYS, ansicht: sz.ansicht, stoerung: sz.stoerung });
  if (sz.angaben) await page.evaluate(async () => {
    // banc : des Angaben de DÉMO fictives (Art. 13 complet), dans la mémoire de démo de CETTE page — sinon « Meine Daten » n'existe pas
    const d = await import("/src/modules/tagesbericht/demo.js");
    window.__angaben = await d.demoTagesbericht().hinweisAngabenSchreiben({ p_felder: { verantwortlich: "Demo GmbH, Musterstraße 1, 12345 Musterstadt", kontakt: "Telefon 0000 000000", auftragsverarbeiter: "Demo-Anbieter; Vertrag nach Art. 28 vom 01.02.2026", rechtsgrundlagen: "Rechtsgrundlagen geprüft am 01.02.2026", freigabe: "Max Muster, Geschäftsführung", freigabe_am: "2026-02-01" }, p_version: 0 });
  });
  if (sz.zg) await page.evaluate(async () => {
    // banc : un Zielgespräch de DÉMO déjà « geführt » (protocole fictif), pour montrer la réponse et son bouton fermé
    const { zielgespraechRepository: z } = await import("/src/modules/tagesbericht/zielgespraechRepository.js");
    const id = "banc-zg-1"; const heute = new Date().toISOString().slice(0, 10);
    window.__zg = [await z.schreiben({ art: "planen", id, profil_id: "demo-person", datum: heute }),
      await z.schreiben({ art: "protokoll", id, version: 1, vereinbarungen: "Demo: Wochenplanung gemeinsam durchgehen." }),
      await z.schreiben({ art: "abschliessen", id, version: 2 })];
  });
  await page.waitForTimeout(400);
  const mobil = fmt.ctx.isMobile;
  if (mobil) { await page.locator("button.burger").click(); await page.waitForTimeout(700); }
  await page.locator(`nav [data-view="${sz.view}"], aside [data-view="${sz.view}"], .side [data-view="${sz.view}"]`).first().click().catch(async () => { await page.locator(`[data-view="${sz.view}"]`).first().click(); });
  await page.waitForSelector(".tb-modul", { timeout: 30000 });
  await page.waitForTimeout(1500);
  if (sz.stoerung) await page.evaluate(async (s) => { const d = await import("/src/modules/tagesbericht/demo.js"); d.demoStoerungSetzen(s); }, sz.stoerung);
  if (sz.reiter && sz.reiter !== "cockpit") { await page.locator(`.tb-modul [data-reiter="${sz.reiter}"]`).first().click(); await page.waitForTimeout(1500); }
  if (sz.angaben) { const v = page.locator(".tb-modul").getByRole("button", { name: "Verstanden" }); if (await v.count()) { await v.first().scrollIntoViewIfNeeded(); await page.waitForTimeout(1500); await v.first().click({ timeout: 10000 }).catch(() => {}); await page.waitForTimeout(1200); } }
  if (sz.diktat) {
    const a = page.locator(".tb-modul").getByText("Alle aufklappen", { exact: true }); if (await a.count()) { await a.first().click(); await page.waitForTimeout(800); }
    const t = page.locator(".tb-modul .tb-funktion textarea, .tb-modul .tb-funktion [contenteditable=true]").first(); if (await t.count()) { await t.scrollIntoViewIfNeeded(); await t.click(); await page.waitForTimeout(1200); }
  }
  if (sz.funktion) {
    const w = page.locator('.tb-modul [aria-label="Funktion"]').first();
    if (await w.count()) { await w.scrollIntoViewIfNeeded(); await w.click(); await page.waitForTimeout(500); const o = page.locator('[role=listbox] [role=option]'); const n = await o.count(); if (n > 1) await o.nth(1).click(); else if (n) await o.first().click(); await page.waitForTimeout(1000); }
  }
  if (sz.klick) { const l = page.locator(".tb-modul").getByText(sz.klick, { exact: true }).first(); await l.scrollIntoViewIfNeeded(); await l.click(); await page.waitForTimeout(1500); }
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(300);
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch();
  const res = {};
  for (const fmt of FORMATE) {
    const ctx = await b.newContext({ ...fmt.ctx, deviceScaleFactor: 1, locale: "de-DE", timezoneId: "Europe/Berlin" });
    // banc : le Chromium de test n'a pas la reconnaissance vocale locale ; un bouchon répond « available » pour que le bouton Diktieren paraisse (aucun micro ouvert)
    await ctx.addInitScript(() => { class R { start() {} stop() {} abort() {} static async available() { return "available"; } static async install() { return true; } } R.prototype.processLocally = false; window.SpeechRecognition = R; window.webkitSpeechRecognition = R; });
    await ctx.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname !== "localhost" && u.hostname !== "127.0.0.1") return r.abort(); return r.continue(); });
    for (const sz of SZENEN) {
      const name = `${sz.id}_${fmt.id}`;
      const page = await ctx.newPage();
      const kons = []; page.on("pageerror", (e) => kons.push("PE " + e.message.slice(0, 120)));
      try {
        await setup(page, sz, fmt);
        const m = await page.evaluate(messen);
        m.kons = kons;
        // capture pleine page : la barre du bas (fixe) se peindrait au milieu de la page longue → masquée pour CETTE capture seulement
        await page.addStyleTag({ content: ".mobbar{visibility:hidden!important}" }).catch(() => {});
        await page.screenshot({ path: path.join(OUT, name + ".png"), fullPage: true });
        await page.evaluate(() => { const s = [...document.querySelectorAll("style")].pop(); if (s && /mobbar\{visibility/.test(s.textContent)) s.remove(); });
        if (sz.fokus) {
          const loc = /^[.[]/.test(sz.fokus) ? page.locator(".tb-modul " + sz.fokus).first() : page.locator(".tb-modul").getByText(sz.fokus).first();
          if (await loc.count()) { await loc.scrollIntoViewIfNeeded(); await page.waitForTimeout(300); await page.screenshot({ path: path.join(OUT, name + "_fokus.png") }); m.fokus = "ok"; } else m.fokus = "introuvable";
        }
        res[name] = m;
        console.log(name, JSON.stringify({ sw: m.sw, cw: m.cw, theme: m.theme, klein: m.klein.length, kontr: m.nKontr, ohne: m.ohneMotiv.length, doppel: m.doppel.length, gek: m.gekappt.length, fokus: m.fokus }));
      } catch (e) { res[name] = { fehler: String(e.message).slice(0, 200) }; console.log(name, "FEHLER", String(e.message).slice(0, 200)); try { await page.screenshot({ path: path.join(OUT, name + "_fehler.png") }); } catch {} }
      await page.close();
    }
    await ctx.close();
  }
  await b.close();
  const f = path.join(__dirname, "mess-" + (process.argv[3] || "alle").replace(/,/g, "-") + "-" + (NUR.join("-") || "alle") + ".json");
  fs.writeFileSync(f, JSON.stringify(res, null, 1));
  console.log("->", f);
})();
