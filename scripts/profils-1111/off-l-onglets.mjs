// ============================================================
//  PROFILS-1111 · off-l · SONDE 4 — LES ÉCRANS DU MENU, EN LIGNE (1re ouverture) PUIS HORS LIGNE (réouverture ET jamais ouverts).
//
//  App ouverte en ligne (SW actif, vorrat fini). Pour chaque entrée du menu (barre du Mitarbeiter, ou menu latéral) :
//   A. en ligne, 1re ouverture : clic → DOM calme (plus de mutation pendant 400 ms) ; chunks demandés au site, requêtes Supabase ;
//   B. HORS LIGNE (site coupé, double coupé, navigator.onLine faux), même onglet, mêmes écrans rouverts (--moitie : seule la
//      première moitié a été ouverte en ligne ; la seconde est ouverte hors ligne pour la PREMIÈRE fois) : temps, fichiers
//      refusés (504), tentatives Supabase, et ce que l'écran dit (« konnte nicht geladen werden », « Neue Version », « Kein Netz »).
//  node scripts/profils-1111/off-l-onglets.mjs --rolle mitarbeiter [--cpu 4] [--max 14] [--moitie] [--aus F.json]
//  Code : 0 mesuré ; 2 banc cassé. Aucune borne.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { arg, flag, warten, bauen, dienen, welt, starten, kontext, anmelden, cacheInhalt, maschine, offline, NAV , anonym } from "./off-l-lib.mjs";

const ROLLE = arg("rolle", "mitarbeiter"); const CPU = Number(arg("cpu", 1)); const MAX = Number(arg("max", 14));
const BREITE = Number(arg("breite", ROLLE === "mitarbeiter" ? 390 : 1440));
const DIST = path.resolve(arg("dist", path.join(process.env.BANK_TMP || "/tmp", "off-l-dist-A"))); const AUS = arg("aus", null);
const kaputt = (w, e) => { console.error(`BANK KAPUTT (${w}): ${e && e.stack ? e.stack : e}`); process.exit(2); };
const SEL = ROLLE === "mitarbeiter" || BREITE < 800 ? "nav.mx-tabbar button, nav.tabbar button" : "nav.side-nav button, nav.side-nav a";
const SPION = () => { const m = (window.__m = { mut: 0, letzte: 0, lang: [], commits: 0 }); const mo = new MutationObserver((l) => { m.mut += l.length; m.letzte = performance.now(); }); const an = () => mo.observe(document.documentElement, { childList: true, subtree: true, attributes: true, characterData: true }); if (document.documentElement) an(); else document.addEventListener("readystatechange", an, { once: true });
  try { new PerformanceObserver((l) => { for (const e of l.getEntries()) m.lang.push(Math.round(e.duration)); }).observe({ type: "longtask" }); } catch { /* */ }
  window.__REACT_DEVTOOLS_GLOBAL_HOOK__ = { supportsFiber: true, isDisabled: false, renderers: new Map(), inject() { return 1; }, onCommitFiberRoot() { m.commits++; }, onCommitFiberUnmount() {}, onPostCommitFiberRoot() {}, checkDCE() {} }; };

let srv, w, browser;
try { await bauen(DIST); srv = await dienen(DIST); w = await welt({ log: (s) => console.error(s) }); browser = await starten(); } catch (e) { kaputt("montage", e); }
const zeilen = [];
try {
  const { ctx, netz } = await kontext(browser, { netz: w.netz, ...srv, breite: BREITE, mobil: BREITE < 800 });
  await ctx.addInitScript(SPION);
  let page = await ctx.newPage(); await page.goto(srv.APP, { waitUntil: "load" }); await anmelden(page, ROLLE);
  await page.waitForFunction(() => navigator.serviceWorker && navigator.serviceWorker.controller, null, { timeout: 60000 });
  await page.close(); page = await ctx.newPage(); const cdp = await ctx.newCDPSession(page); if (CPU > 1) await cdp.send("Emulation.setCPUThrottlingRate", { rate: CPU });
  const fehlt = []; page.on("response", (r) => { if (r.status() === 504) fehlt.push(new URL(r.url()).pathname); });
  await page.goto(srv.APP, { waitUntil: "load" }); await page.waitForSelector(NAV);
  { let vor = -1, seit = Date.now(); const ab = Date.now(); while (Date.now() - ab < 90000) { await warten(1000); const n = (await cacheInhalt(page)).length; if (n !== vor) { vor = n; seit = Date.now(); } else if (Date.now() - seit >= 12000) break; } }
  const namen = await page.$$eval(SEL, (els) => els.map((e, i) => ({ i, text: (e.innerText || e.getAttribute("aria-label") || e.title || "").replace(/\s+/g, " ").trim().slice(0, 30), sichtbar: !!(e.offsetWidth || e.offsetHeight) })).filter((x) => x.sichtbar && x.text));
  const ziele = namen.slice(0, MAX); const halb = flag("moitie") ? Math.ceil(ziele.length / 2) : ziele.length;
  const klick = async (z) => {
    srv.zustand.log.length = 0; netz.supa.length = 0; fehlt.length = 0;
    const vor = await page.evaluate(() => ({ mut: window.__m.mut, lang: window.__m.lang.length, commits: window.__m.commits }));
    const t = await page.evaluate(async ({ SEL, i }) => { const el = document.querySelectorAll(SEL)[i]; if (!el) return null; const t0 = performance.now(); window.__m.letzte = t0; el.click(); const ende = t0 + 15000; while (performance.now() < ende) { await new Promise((r) => setTimeout(r, 100)); if (performance.now() - window.__m.letzte >= 400) break; } return Math.round(window.__m.letzte - t0); }, { SEL, i: z.i });
    await warten(300);
    const nach = await page.evaluate(() => ({ mut: window.__m.mut, lang: window.__m.lang.slice(), commits: window.__m.commits, text: document.body.innerText.replace(/\s+/g, " ") }));
    const sagt = (/konnte nicht geladen werden|Neue Version verf|noch nicht gespeichert|Keine Verbindung — dieser Bereich|Das Laden dauert/.exec(nach.text) || [null])[0];
    return { ms: t, mutations: nach.mut - vor.mut, commits: nach.commits - vor.commits, longues_ms: nach.lang.slice(vor.lang).reduce((a, b) => a + b, 0), site_n: srv.zustand.log.length, site_octets: srv.zustand.log.reduce((a, r) => a + r.bytes, 0), supa: netz.supa.length, refuses504: [...new Set(fehlt)].length, dit: sagt };
  };
  const online = {};
  for (const z of ziele.slice(0, halb)) online[z.i] = await klick(z);
  await page.evaluate((SEL) => { const el = document.querySelectorAll(SEL)[0]; if (el) el.click(); }, SEL); await warten(1500);
  await offline(ctx, srv, w, true); await cdp.send("Network.emulateNetworkConditions", { offline: true, latency: 0, downloadThroughput: -1, uploadThroughput: -1 }); await warten(1500);
  for (const z of ziele) { const o = await klick(z); zeilen.push({ ecran: z.text, ouvertEnLigne: z.i in online, enLigne: online[z.i] || null, horsLigne: o }); console.error(`${z.text} : en ligne ${online[z.i] ? online[z.i].ms + " ms, " + online[z.i].site_n + " fichier(s), " + online[z.i].supa + " req." : "—"} · hors ligne ${o.ms} ms, 504×${o.refuses504}${o.dit ? " « " + o.dit + " »" : ""}`); }
  await ctx.close();
} catch (e) { await browser.close(); srv.server.close(); await w.zu(); kaputt("parcours", e); }
await browser.close(); srv.server.close(); await w.zu();
const bilan = { sonde: "off-l-onglets", commande: "node " + process.argv.slice(1).map((a) => a.replace(process.cwd() + "/", "")).join(" "), machine: await maschine(), rolle: ROLLE, largeur: BREITE, cpu: CPU, ecrans: zeilen };
console.log("| écran | en ligne, 1re ouverture (ms · fichiers · Ko · req. Supabase) | hors ligne (ms · 504 · tentatives) | l'écran dit |\n|---|---|---|---|");
for (const z of zeilen) console.log(`| ${z.ecran} | ${z.enLigne ? `${z.enLigne.ms} · ${z.enLigne.site_n} · ${Math.round(z.enLigne.site_octets / 1024)} · ${z.enLigne.supa}` : "jamais ouvert en ligne"} | ${z.horsLigne.ms} · ${z.horsLigne.refuses504} · ${z.horsLigne.supa} | ${z.horsLigne.dit || "—"} |`);
if (AUS) { fs.mkdirSync(path.dirname(AUS), { recursive: true }); fs.writeFileSync(AUS, await anonym(JSON.stringify(bilan, null, 1))); console.error("écrit : " + AUS); }
process.exit(0);
