// R9 n°1064 (M8.h2) : node r9-1064.mjs <arbre 231076b346> <sortie.json> <carte g13b> <katalog.json> <perms.json>
import fs from "node:fs"; import crypto from "node:crypto";
const [W, OUT, CARTE, KAT, PERM] = process.argv.slice(2);
const prod = JSON.parse(fs.readFileSync(CARTE, "utf8")); const katalog = JSON.parse(fs.readFileSync(KAT, "utf8")); const perms = JSON.parse(fs.readFileSync(PERM, "utf8"));
const K = "rechte:matrix_sicher_1122";
const { createServer } = await import(W + "/node_modules/vite/dist/node/index.js");
const { chromium } = (await import("node:module")).createRequire(W + "/package.json")("playwright");
const server = await createServer({ root: W, configFile: W + "/vite.config.js", logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
await server.listen(); const basis = "http://127.0.0.1:" + server.httpServer.address().port;
const browser = await chromium.launch(); let blockiert = 0;
const sha = (s) => crypto.createHash("sha256").update(s).digest("hex").slice(0, 12);
const res = { base: "231076b346", carte: Object.keys(prod).length + " clés, " + K + " = " + (prod[K] ?? "absente"), daten: { katalog: katalog.length, permZeilen: perms.length, profile: [...new Set(perms.map((z) => z.rolle))].length }, modi: {} };
async function seite(w, h) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 }); const page = await ctx.newPage(); const fehler = [];
  page.on("pageerror", (e) => fehler.push(String(e.message).slice(0, 160))); page.on("console", (m) => { if (m.type() === "error") fehler.push(m.text().slice(0, 160)); });
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:") return r.continue(); blockiert++; return r.abort(); });
  await page.goto(basis + "/r9-1064.html"); await page.waitForFunction(() => window.__R9_BEREIT === true, null, { timeout: 60000 });
  return { ctx, page, fehler };
}
const ueberlauf = (page) => page.evaluate(() => { const vw = innerWidth; const raus = [...document.querySelectorAll("#root *")].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.right > vw + 1; });
  return { scrollBreite: document.documentElement.scrollWidth, fenster: vw, elementeDraussen: raus.length, beispiele: raus.slice(0, 3).map((e) => e.tagName + "." + String(e.className).split(" ")[0]) }; });
const rpcZahl = (page) => page.evaluate(() => { const l = window.__SB.log.filter((e) => e.art === "rpc"); return { rechte_setzen: l.filter((e) => e.fn === "rechte_setzen").length, module_setzen: l.filter((e) => e.fn === "module_setzen").length, andere: [...new Set(l.filter((e) => !/setzen/.test(e.fn)).map((e) => e.fn))] }; });
for (const [modus, karte] of [["AUS", prod], ["AN", { ...prod, [K]: "an" }]]) for (const [w, hh] of [[2560, 1080], [390, 844]]) {
  const o = {};
  // Matrix, Teamleiter
  { const { ctx, page, fehler } = await seite(w, hh);
    await page.evaluate((a) => window.__R9.start(a), { karte, katalog, perms, rolleStart: "teamleiter" }); await page.waitForTimeout(2500);
    const cb = () => page.evaluate(() => [...document.querySelectorAll("input[type=checkbox][data-anker^='recht.']")]);
    o.a = await page.evaluate(() => ({ zeilen: document.querySelectorAll("input[type=checkbox][data-anker^='recht.']").length, vorschau: document.querySelector("[data-anker='rechte.vorschau']")?.innerText.slice(0, 120) }));
    o.g = await page.evaluate(() => { const l = [...document.querySelectorAll("input[type=checkbox][data-anker^='recht.']")].map((c) => c.getAttribute("data-anker") + "=" + (c.checked ? 1 : 0)); return { gesetzt: l.filter((x) => x.endsWith("=1")).length, liste: l.join("|") }; });
    o.g.sha = sha(o.g.liste); delete o.g.liste;
    o.h = await rpcZahl(page);
    o.d = await page.evaluate(() => { const c = [...document.querySelectorAll("input[type=checkbox][data-anker^='recht.']")]; const s = document.querySelector("[data-anker='rechte.matrix'] input[type=search]");
      return { hakenMitAria: c.filter((x) => x.getAttribute("aria-label")).length, haken: c.length, beispielAria: (c.find((x) => x.getAttribute("aria-label")) || {}).ariaLabel || null, sucheAria: s ? s.getAttribute("aria-label") : null }; });
    const such = page.locator("[data-anker='rechte.matrix'] input[type=search]"); o.c = {};
    for (const q of ["Lohn", "Lohn ", "   ", ""]) { await such.fill(q); await page.waitForTimeout(400); o.c[JSON.stringify(q)] = (await cb()).length; }
    o.i = await ueberlauf(page);
    // (b) deux Haken vite : A, B, puis A de nouveau pendant que A est en vol
    o.b = await page.evaluate(async () => { const frei = [...document.querySelectorAll("input[type=checkbox][data-anker^='recht.']")].filter((c) => !c.disabled && !c.checked).slice(0, 2);
      if (frei.length < 2) return { fehlt: true }; const [A, B] = frei; const rA = A.getAttribute("data-anker"), rB = B.getAttribute("data-anker");
      A.click(); await new Promise((r) => setTimeout(r, 60)); B.click(); await new Promise((r) => setTimeout(r, 60));
      const aGesperrtWaehrendFlug = A.disabled; A.click(); await new Promise((r) => setTimeout(r, 3500));
      const l = window.__SB.log.filter((e) => e.art === "rpc" && e.fn === "rechte_setzen"); const recht = (a) => a.split(".").slice(1, -1).join(".");
      return { rechte_setzen_gesamt: l.length, fuerA: l.filter((e) => e.args.p_aenderungen.some((x) => x.recht === recht(rA))).length, fuerB: l.filter((e) => e.args.p_aenderungen.some((x) => x.recht === recht(rB))).length,
        maxGleichzeitigA: window.__SB.maxGleichzeitig()[recht(rA)] || 0, aGesperrtWaehrendFlug }; });
    o.fehler = [...new Set(fehler)].slice(0, 3); await ctx.close(); }
  // (f) Module je Profil : Mitarbeiter › Mein Konto
  { const { ctx, page, fehler } = await seite(w, hh);
    await page.evaluate((a) => window.__R9.start(a), { karte, katalog, perms, rolleStart: "mitarbeiter", modul: true }); await page.waitForTimeout(2000);
    o.f = await page.evaluate(() => { const el = document.querySelector("[data-anker='module.konto.mitarbeiter']"); const sel = el && (el.tagName === "SELECT" ? el : el.querySelector("select"));
      return { feld: !!el, angezeigt: sel ? sel.value : (el ? el.innerText.trim().slice(0, 40) : null), optionen: sel ? [...sel.options].map((o) => o.value) : null, ist: window.__R9.ist("mitarbeiter", "konto") }; });
    o.f.stimmt = o.f.angezeigt === o.f.ist;
    o.fH = await rpcZahl(page); o.fI = await ueberlauf(page); o.fFehler = [...new Set(fehler)].slice(0, 3); await ctx.close(); }
  // (e) réponse tardive d'un ancien client
  { const { ctx, page, fehler } = await seite(w, hh);
    o.e = await page.evaluate((a) => window.__R9.altNeu(a), { karte, katalog, perms }); o.eFehler = [...new Set(fehler)].slice(0, 3); await ctx.close(); }
  res.modi[`${modus}-${w}`] = o;
}
res.blockiert = blockiert; fs.writeFileSync(OUT, JSON.stringify(res, null, 1)); console.log("OK blockiert=" + blockiert);
await browser.close(); await server.close(); process.exit(0);
