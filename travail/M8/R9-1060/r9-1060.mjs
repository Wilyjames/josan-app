// R9 n°1060 (M8.h2) : node r9-1060.mjs <arbre 007d46ec30> <sortie.json> <carte-prod-g7a-plus5.json>
import fs from "node:fs"; import crypto from "node:crypto";
const [W, OUT, CARTE] = process.argv.slice(2);
const prod = JSON.parse(fs.readFileSync(CARTE, "utf8"));
const { createServer } = await import(W + "/node_modules/vite/dist/node/index.js");
const { chromium } = (await import("node:module")).createRequire(W + "/package.json")("playwright");
const server = await createServer({ root: W, configFile: W + "/vite.config.js", logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
await server.listen(); const basis = "http://127.0.0.1:" + server.httpServer.address().port;
const browser = await chromium.launch(); const res = { carteCles: Object.keys(prod).length, prealables: {}, cles: {} };
const ERLAUBT = /^(josan:navigation|spiegel:|spiegelstand:|lswt-|app:modulnav:|josan:ui)/;
const sha = (s) => crypto.createHash("sha256").update(s).digest("hex").slice(0, 12);
async function seite(w, h, profil, karte, view) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 }); const page = await ctx.newPage();
  const fehler = [], extern = [], warn = [];
  page.on("pageerror", (e) => fehler.push(String(e.message).slice(0, 140)));
  page.on("console", (m) => { if (m.type() === "warning" && /FG|fahrgemeinschaft|unlesbar/i.test(m.text())) warn.push(m.text().slice(0, 140)); });
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:") return r.continue(); extern.push(u.pathname); return r.abort(); });
  await page.addInitScript(() => { window.__schreib = []; window.__mess = false; const set = Storage.prototype.setItem, rm = Storage.prototype.removeItem;
    Storage.prototype.setItem = function (k, v) { if (window.__mess) window.__schreib.push(k); return set.call(this, k, v); };
    Storage.prototype.removeItem = function (k) { if (window.__mess) window.__schreib.push(k); return rm.call(this, k); }; });
  await page.goto(basis + "/?demo=dispo"); await page.waitForTimeout(6000);
  await page.evaluate(async (karte) => { (await import("/src/data/backendFlag.js"))._readFromFuerBank(karte); }, karte);
  if (profil) { await page.getByText(profil, { exact: true }).first().click(); await page.waitForTimeout(5000); }
  if (view) { await page.evaluate((v) => { history.pushState({ josanOrt: "/" + v }, "", "/" + v + "?demo=dispo"); dispatchEvent(new PopStateEvent("popstate", { state: { josanOrt: "/" + v } })); }, view); await page.waitForTimeout(4000); }
  return { ctx, page, fehler, extern, warn };
}
const memSnap = (page) => page.evaluate(async () => { const S = await import("/src/lib/storage.js"); return JSON.stringify(Object.keys(S.MEM).sort().map((k) => [k, S.MEM[k]])); });
const memDiff = (a, b) => { const A = new Map(JSON.parse(a)), B = new Map(JSON.parse(b)); return [...new Set([...A.keys(), ...B.keys()])].filter((k) => JSON.stringify(A.get(k)) !== JSON.stringify(B.get(k))); };
const lsW = async (page) => [...new Set(await page.evaluate(() => window.__schreib))].filter((k) => !ERLAUBT.test(k));
const modi = (k) => [["AUS", prod], ["AN", { ...prod, [k]: "an" }]];
const GR = [[2560, 1080], [390, 844]];
for (const k of ["ln:anmahnen_bestaetigen_1122", "rechte:matrix_sicher_1122", "planung:schreiben_eine_in_flug_1122", "fahrgemeinschaft:keine_schreibung_ohne_lesung_1122", "ics:alt_uid_bereinigung_1122"]) res.prealables[k] = prod[k] === undefined ? "absente (AUS)" : prod[k];

// 1 · LN anmahnen
{ const K = "ln:anmahnen_bestaetigen_1122"; res.cles[K] = {};
  for (const [m, karte] of modi(K)) for (const [w, h] of GR) {
    const { ctx, page, fehler, extern } = await seite(w, h, "LN-Management", karte, "ln"); const o = {};
    const knopf = page.locator("button.btn-dark", { hasText: "Fehlende anmahnen" }).first();
    o.knopf = await knopf.count() > 0 && await knopf.isVisible();
    const m0 = await memSnap(page); await page.evaluate(() => { window.__mess = true; });
    if (o.knopf) {
      await knopf.click(); await page.waitForTimeout(1500);
      const dlg = page.locator(".m-box, [role=dialog]").filter({ hasText: "anmahnen" });
      o.frage = await dlg.count() > 0;
      if (o.frage) { o.frageText = (await dlg.first().innerText()).replace(/\s+/g, " ").replace(/[A-ZÄÖÜ][a-zäöüß]+ [A-ZÄÖÜ][a-zäöüß]+/g, "<Name>").slice(0, 220);
        await page.getByRole("button", { name: "Abbrechen" }).first().click(); await page.waitForTimeout(1500);
        o.nachAbbrechen = { memDiff: memDiff(m0, await memSnap(page)), lsSchreib: await lsW(page) };
        await knopf.click(); await page.waitForTimeout(1200); await page.getByRole("button", { name: /^Anmahnen$/ }).first().click(); await page.waitForTimeout(2000);
        o.nachBestaetigen = { memDiff: memDiff(m0, await memSnap(page)) };
      } else { await page.waitForTimeout(800); o.direkt = { memDiff: memDiff(m0, await memSnap(page)) }; }
      o.toast = await page.evaluate(() => [...document.querySelectorAll(".toast, [role=status]")].map((e) => e.innerText).filter((t) => /Erinnerung|anzumahnen/.test(t)).map((t) => t.replace(/\s+/g, " ").slice(0, 80)));
    }
    o.fehler = fehler.length; o.extern = extern.length; res.cles[K][`${m}-${w}`] = o; await ctx.close();
  } }

// 2 · Rechte-Matrix
{ const K = "rechte:matrix_sicher_1122"; res.cles[K] = {};
  for (const [m, karte] of modi(K)) for (const [w, h] of GR) {
    const { ctx, page, fehler, extern } = await seite(w, h, "Administrator", karte, "stamm");
    const m0 = await memSnap(page); await page.evaluate(() => { window.__mess = true; });
    const sec = page.locator("[data-anker='stammdaten.alle_rechte']");
    const o = { sektion: await sec.count() > 0 };
    if (o.sektion) { await sec.first().scrollIntoViewIfNeeded(); await page.waitForTimeout(2500);
      Object.assign(o, await sec.first().evaluate((s) => { const cb = [...s.querySelectorAll("input[type=checkbox]")]; const such = s.querySelector("input[type=search], input:not([type=checkbox])");
        return { haken: cb.length, gesetzt: cb.filter((c) => c.checked).length, hakenMitAria: cb.filter((c) => c.getAttribute("aria-label")).length, sucheAria: such ? such.getAttribute("aria-label") : null, text: s.innerText.replace(/\s+/g, " ").slice(0, 160) }; })); }
    o.memDiff = memDiff(m0, await memSnap(page)); o.lsSchreib = await lsW(page);
    o.rpcVersuche = extern.filter((p) => /rpc\//.test(p)).map((p) => p.split("/").pop()); o.rechteSetzen = o.rpcVersuche.filter((p) => /rechte_setzen|module_setzen/.test(p)).length;
    o.fehler = fehler.length; res.cles[K][`${m}-${w}`] = o; await ctx.close();
  } }

// 3 · Wochenplan (ouverture + un aller-retour de semaine ; l'effet concurrent : banc ⑥)
{ const K = "planung:schreiben_eine_in_flug_1122"; res.cles[K] = {};
  for (const [m, karte] of modi(K)) for (const [w, h] of GR) {
    const { ctx, page, fehler, extern } = await seite(w, h, "Administrator", karte, "plan");
    const m0 = await memSnap(page); await page.evaluate(() => { window.__mess = true; }); await page.waitForTimeout(3000);
    const o = { nichtGespeichert: await page.evaluate(() => /NICHT gespeichert/i.test(document.body.innerText)), kaesten: await page.locator("[data-anker^='kasten']").count() };
    o.memDiff = memDiff(m0, await memSnap(page)); o.lsSchreib = await lsW(page); o.fehler = fehler.length; o.extern = extern.length;
    res.cles[K][`${m}-${w}`] = o; await ctx.close();
  } }

// 4 · Fahrgemeinschaft (ouverture = aktualitaetPruefen)
{ const K = "fahrgemeinschaft:keine_schreibung_ohne_lesung_1122"; res.cles[K] = {};
  for (const [m, karte] of modi(K)) for (const [w, h] of GR) {
    const { ctx, page, fehler, extern, warn } = await seite(w, h, "Fahrgemeinschaft", karte, null);
    const m0 = await memSnap(page); await page.evaluate(() => { window.__mess = true; });
    await page.evaluate(() => { history.pushState({ josanOrt: "/fahrgemeinschaft" }, "", "/fahrgemeinschaft?demo=dispo"); dispatchEvent(new PopStateEvent("popstate", { state: { josanOrt: "/fahrgemeinschaft" } })); }); await page.waitForTimeout(5000);
    const o = { schirm: await page.locator("[data-anker=fahrgemeinschaft]").count() > 0, domSha: sha((await page.evaluate(() => document.querySelector("[data-anker=fahrgemeinschaft]")?.outerHTML || "")).replace(/\d{1,2}:\d{2}/g, "hh:mm")) };
    o.memDiff = memDiff(m0, await memSnap(page)); o.lsSchreib = await lsW(page); o.warn = warn.length; o.fehler = fehler.length; o.extern = extern.length;
    res.cles[K][`${m}-${w}`] = o; await ctx.close();
  } }

// 5 · ICS (flux généré en local, données de démo, noms inventés ; aucun appareil réel)
{ const K = "ics:alt_uid_bereinigung_1122"; res.cles[K] = {};
  for (const [m, karte] of modi(K)) {
    const { ctx, page, fehler } = await seite(1280, 800, null, karte, null);
    const o = await page.evaluate(async () => { const Wo = await import("/src/lib/woche.js"); const D = await import("/src/lib/demoData.js");
      const data = typeof D.demoData === "function" ? D.demoData() : D.demoData;
      const namen = [...new Set((data.weeks || []).flatMap((w) => (w.blocks || []).flatMap((b) => (b.rows || b.zeilen || []).map((r) => r && (r.name || r.ma)).filter(Boolean))))];
      const name = namen[0]; if (!name) return { fehler: "kein Name in demoData" };
      const ics = (Wo.buildICSWecker || Wo.buildICS)(name, data, {}); const basis = Wo.buildICS(name, data, {});
      const ev = ics.split("BEGIN:VEVENT").slice(1); const uids = ev.map((v) => (/\r\nUID:([^\r\n]*)/.exec("\r\n" + v) || [])[1]);
      const cancelled = ev.filter((v) => /STATUS:CANCELLED/.test(v));
      return { gleichBuildICS: ics === basis, events: ev.length, aktiv: ev.length - cancelled.length, eventsBuildICS: basis.split("BEGIN:VEVENT").slice(1).length, annulliert: cancelled.length,
        summaryAnnulliert: [...new Set(cancelled.map((v) => (/SUMMARY:([^\r\n]*)/.exec(v) || [])[1]))].slice(0, 3), alarmeInAnnulliert: cancelled.filter((v) => /BEGIN:VALARM/.test(v)).length,
        uidDoppelt: uids.length - new Set(uids).size, vcal: (ics.match(/BEGIN:VCALENDAR/g) || []).length, ende: ics.endsWith("END:VCALENDAR\r\n"), sha: ics.length };
    });
    o.fehler = fehler.length; res.cles[K][m] = o; await ctx.close();
  } }

fs.writeFileSync(OUT, JSON.stringify(res, null, 1)); console.log("OK");
await browser.close(); await server.close(); process.exit(0);
