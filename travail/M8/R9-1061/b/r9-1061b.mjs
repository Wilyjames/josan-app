// R9 n°1061-b (M8.g2) : node r9-1061b.mjs <arbre m8/glocke-frisch-1061b> <sortie.json> <carte-prod-g8-plus5.json>
// Démo locale (?demo=dispo), réseau coupé hors 127.0.0.1. La carte est posée AVANT le montage de l'App
// (module backendFlag.js servi avec `_readFromFuerBank(carte)` à la fin) puis reposée après le démarrage.
import fs from "node:fs";
const [W, OUT, CARTE] = process.argv.slice(2);
const prod = JSON.parse(fs.readFileSync(CARTE, "utf8"));
const K = "glocke:frisch_1123";
const { createServer } = await import(W + "/node_modules/vite/dist/node/index.js");
const { chromium } = (await import("node:module")).createRequire(W + "/package.json")("playwright");
const server = await createServer({ root: W, configFile: W + "/vite.config.js", logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
await server.listen(); const basis = "http://127.0.0.1:" + server.httpServer.address().port;
const browser = await chromium.launch();
const res = { carteCles: Object.keys(prod).length, cleDansCarte: prod[K] === undefined ? "absente (AUS)" : prod[K], modes: {} };
const GR = [[2560, 1080], [390, 844]];
async function seite(w, h, karte) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 }); const page = await ctx.newPage();
  const fehler = [], extern = [];
  page.on("pageerror", (e) => fehler.push(String(e.message).slice(0, 140)));
  await page.route("**/*", async (r) => { const u = new URL(r.request().url());
    if (u.hostname !== "127.0.0.1" && u.protocol !== "data:" && u.protocol !== "blob:") { extern.push(u.pathname); return r.abort(); }
    if (u.pathname === "/src/data/backendFlag.js") { const resp = await r.fetch(); const body = await resp.text();
      return r.fulfill({ response: resp, body: body + "\n;_readFromFuerBank(" + JSON.stringify(karte) + ");\n" }); }
    return r.continue(); });
  await page.addInitScript(() => { window.__lesungen = []; });
  await page.goto(basis + "/?demo=dispo"); await page.waitForTimeout(12000);
  await page.getByText("Teamleiter", { exact: true }).first().click({ timeout: 5000 }).catch(() => {}); await page.waitForTimeout(5000);
  await page.evaluate(async (karte) => { (await import("/src/data/backendFlag.js"))._readFromFuerBank(karte); }, karte);
  await page.waitForTimeout(1500);
  // compteur : chaque lecture lancée par TanStack (action « fetch »), par racine de clé
  await page.evaluate(async () => { const { queryClient } = await import("/src/data/queryClient.js");
    queryClient.getQueryCache().subscribe((ev) => { if (ev && ev.type === "updated" && ev.action && ev.action.type === "fetch") window.__lesungen.push([Date.now(), String(ev.query.queryKey[0])]); }); });
  return { ctx, page, fehler, extern };
}
const nav = (page, v) => page.evaluate((v) => { history.pushState({ josanOrt: "/" + v }, "", "/" + v + "?demo=dispo"); dispatchEvent(new PopStateEvent("popstate", { state: { josanOrt: "/" + v } })); }, v);
const zaehlen = (page, seit) => page.evaluate((seit) => { const z = {}; for (const [t, k] of window.__lesungen) if (t >= seit) z[k] = (z[k] || 0) + 1; return z; }, seit);
const jetzt = (page) => page.evaluate(() => Date.now());
// la zone de TodoEcke (section.sec, titre .sec-t) qui porte la carte
const zone = (page, titel) => page.evaluate((titel) => { const z = [...document.querySelectorAll("section.sec")].filter((s) => s.querySelector(".kf-liste") && s.innerText.includes(titel));
  if (!z.length) return "absent"; return z.map((s) => (s.querySelector(".sec-t") || {}).innerText || "?").map((t) => (/^ERLEDIGT/.test(t) ? "erledigt" : "offen:" + t.replace(/\s*\(\d+\)$/, ""))).join("+"); }, titel);

for (const [m, karte] of [["AUS", prod], ["AN", { ...prod, [K]: "an" }]]) for (const [w, h] of GR) { if (process.env.NUR && process.env.NUR !== `${m}-${w}`) continue;
  const { ctx, page, fehler, extern } = await seite(w, h, karte); const o = {};
  o.schalter = await page.evaluate(async () => (await import("/src/lib/glockeFrisch.js")).glockeFrischAn());
  // 1 · « Erledigt » hors du hook (le chemin du panneau Team : todoStatus puis la ligne ajoutée) — TodoEcke ouverte
  await nav(page, "todos"); await page.waitForTimeout(3000);
  const TITEL = "R9 Aufgabe Erfunden " + m + w;
  const tid = await page.evaluate(async (TITEL) => { const { koordinationRepository: Ko } = await import("/src/modules/koordination/repository.js");
    const { queryClient } = await import("/src/data/queryClient.js"); const rolle = (window.__josanDrole) || null;
    const d = await import("/src/lib/roles.js"); const t = await Ko.todoSpeichern({ titel: TITEL, besitzerRolle: "teamleiter" });
    await queryClient.invalidateQueries({ queryKey: ["koordination"] }); return t && t.id; }, TITEL);
  await page.waitForTimeout(2000);
  o.erledigt = { vorher: await zone(page, TITEL) };
  await page.evaluate(async (tid) => { const { koordinationRepository: Ko } = await import("/src/modules/koordination/repository.js");
    const { nachGesteFrisch } = await import("/src/lib/glockeFrisch.js");
    await Ko.todoStatus({ id: tid, status: "erledigt", wer: "Büro Erfunden", rolle: "teamleiter" }); nachGesteFrisch(["koordination"]); }, tid);
  for (const ms of [500, 1500, 3000]) { await page.waitForTimeout(ms === 500 ? 500 : ms === 1500 ? 1000 : 1500); o.erledigt["nach" + ms + "ms"] = await zone(page, TITEL); }
  // 1b · le geste réel de TodoEcke (bouton « ✓ Erledigt », hook propriétaire) — témoin, les deux positions
  const T2 = "R9 Klick Erfunden " + m + w;
  await page.evaluate(async (T2) => { const { koordinationRepository: Ko } = await import("/src/modules/koordination/repository.js"); const { queryClient } = await import("/src/data/queryClient.js");
    await Ko.todoSpeichern({ titel: T2, besitzerRolle: "teamleiter" }); await queryClient.invalidateQueries({ queryKey: ["koordination"] }); }, T2);
  await page.waitForTimeout(1500);
  const karte2 = page.locator("div,li,article").filter({ hasText: T2 }).filter({ has: page.getByRole("button", { name: /Erledigt/ }) }).last();
  o.klick = { vorher: await zone(page, T2), knopf: await karte2.count() };
  if (o.klick.knopf) { await karte2.getByRole("button", { name: /Erledigt/ }).first().click().catch(() => {}); await page.waitForTimeout(1500); o.klick.nach = await zone(page, T2); }
  // 2 · la cloche, canal app_state_rt « SUBSCRIBED », un avis posé « par un autre appareil » (aucun signal)
  await page.evaluate(async () => { const ks = await import("/src/lib/kanalstatus.js"); ks.kanalStatusLeser("app_state_rt")("SUBSCRIBED");
    const { notificationsRepository: N } = await import("/src/modules/notifications/repository.js");
    const alt = N.list.bind(N); window.__fremd = false;
    N.list = async (who) => { const l = await alt(who); if (!window.__fremd || !l.length) return l; const iso = new Date().toISOString();
      const basis = l.find((n) => n && !n.gelesen_am && !n.bestaetigt_am) || l[0]; const k = { ...basis, id: "r9-fremd-1061b", titel: "R9 Fremdgerät Erfunden", gelesen_am: null, bestaetigt_am: null, ts: Date.now(), erstellt_am: iso, created_at: iso, zeit: iso }; return [k, ...l]; }; });
  await nav(page, "lage"); await page.waitForTimeout(2500);
  const badge = () => page.evaluate(() => { const b = document.querySelector(".nbell-badge"); return b ? b.innerText : "0"; });
  o.glocke = { vorher: await badge() };
  const t0 = await jetzt(page); await page.evaluate(() => { window.__fremd = true; });
  const imCache = () => page.evaluate(async () => { const { queryClient } = await import("/src/data/queryClient.js");
    return queryClient.getQueriesData({ queryKey: ["notifications"] }).some(([, d]) => Array.isArray(d) && d.some((n) => n && n.id === "r9-fremd-1061b")); });
  let gesehen = null; o.glocke.inDerGlockeNachSek = null; for (let s = 1; s <= 26; s++) { await page.waitForTimeout(1000);
    if (o.glocke.inDerGlockeNachSek == null && await imCache()) o.glocke.inDerGlockeNachSek = s;
    const b = await badge(); if (b !== o.glocke.vorher) { gesehen = s; o.glocke.nach = b; break; } }
  o.glocke.sichtbarNachSek = gesehen; o.glocke.fensterSek = 26;
  o.glocke.cache = await page.evaluate(async () => { const { queryClient } = await import("/src/data/queryClient.js");
    return queryClient.getQueriesData({ queryKey: ["notifications"] }).map(([k, d]) => [JSON.stringify(k).slice(0, 60), Array.isArray(d) ? d.length : typeof d, Array.isArray(d) && d.some((n) => n && n.id === "r9-fremd-1061b")]); });
  // 3 · lectures par minute, onglet visible, sans geste (canal SUBSCRIBED)
  const s0 = await jetzt(page); await page.waitForTimeout(60000); o.lesungenProMinute = await zaehlen(page, s0);
  o.lesungenProMinute.total = Object.values(o.lesungenProMinute).reduce((a, b) => a + b, 0);
  // 4 · onglet caché 40 s : aucune lecture de la cloche ni des tables
  await page.evaluate(() => { Object.defineProperty(document, "hidden", { configurable: true, get: () => true }); Object.defineProperty(document, "visibilityState", { configurable: true, get: () => "hidden" }); document.dispatchEvent(new Event("visibilitychange")); });
  const v0 = await jetzt(page); await page.waitForTimeout(40000); o.verstecktLesungen40s = await zaehlen(page, v0);
  o.fehler = fehler.length; o.fehlerText = fehler.slice(0, 3); o.extern = extern.length;
  res.modes[`${m}-${w}`] = o; await ctx.close();
}
fs.writeFileSync(OUT, JSON.stringify(res, null, 1)); await browser.close(); await server.close(); console.log("ok");
