// =============================================================================
//  INVENTAIRE SOMBRE (12.11.2026, M2.smart-f3) — sonde navigateur de CONFIRMATION.
//  Pour chaque ligne de inventaire.json (fond ou trait figé en clair, sans règle
//  sombre au relevé statique), elle ouvre l'app en thème SOMBRE forcé, à 375 px,
//  parcourt les vues des profils, et lit getComputedStyle des éléments VISIBLES
//  qui portent le sélecteur. Verdict par ligne :
//    « confirmé »  : la couleur claire figée est bien celle qui est peinte ;
//    « couvert »   : l'élément est vu, mais la valeur calculée est autre (une règle sombre gagne) ;
//    « non vu »    : aucun élément visible rencontré (reste « à vérifier »).
//  Instrument : vitest seulement (scripts/m3-css/instrument.test.js, sous scripts/m3-css/
//  lanceur-sur.sh), arbre gardé @6dfaaf9adb. Lancé par M2.chef-preuves, jamais par l'auteur.
//  Lecture seule : aucun clic qui écrit (on ne clique que les entrées du menu latéral).
// =============================================================================
import { pruefe, abriter, weltPruefen } from "../../../scripts/m3-css/abri.mjs";
import { createServer } from "vite";
import { chromium } from "playwright";
import fs from "node:fs";

if (!process.env.VITEST) { console.error("INTERDIT : instrument navigateur hors vitest"); process.exit(2); }
const ARGV = globalThis.__M3_ARGS || process.argv;
const arg = (k, d) => { const i = ARGV.indexOf("--" + k); return i > 0 ? ARGV[i + 1] : d; };
const OUT = arg("out", "");
const BREITE = Number(arg("breite", "375"));
const PROFILE = arg("profile", "Administrator,Geschäftsführung,Verwaltung,Einsatzleitung,Teamleiter").split(",");
const LISTE = JSON.parse(fs.readFileSync(new URL("./inventaire.json", import.meta.url), "utf8"));

function relever(liste) {
  const rgbHex = (v) => { const m = String(v).match(/[\d.]+/g); if (!m) return null; if (m.length > 3 && +m[3] < 0.95) return "transparent"; return "#" + m.slice(0, 3).map((x) => (+x).toString(16).padStart(2, "0")).join("").toUpperCase(); };
  const voll = (h) => (h && h.length === 4 ? "#" + h.slice(1).split("").map((c) => c + c).join("") : h);
  const peint = (e) => { if (!e.getClientRects().length) return false; const s = getComputedStyle(e); const r = e.getBoundingClientRect(); return s.visibility !== "hidden" && s.display !== "none" && +s.opacity !== 0 && r.width > 1 && r.height > 1 && !/inset\(50%\)/.test(s.clipPath); };
  const out = {};
  for (const l of liste) {
    let els = [];
    try { els = [...document.querySelectorAll(l.sel)].filter(peint); } catch { out[l.id] = { fehler: "sélecteur" }; continue; }
    if (!els.length) continue;
    const prop = l.prop.startsWith("background") ? "backgroundColor" : (l.prop === "border" ? "borderTopColor" : l.prop.replace(/-([a-z])/g, (m, c) => c.toUpperCase()) + (l.prop.endsWith("color") ? "" : "Color"));
    const werte = els.slice(0, 5).map((e) => rgbHex(getComputedStyle(e)[prop]));
    out[l.id] = { n: els.length, werte, figé: voll(l.hex), confirme: werte.some((w) => w === voll(l.hex)) };
  }
  return out;
}

const server = await createServer({ configFile: "vite.config.js", logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
await server.listen(); pruefe(server);
const basis = "http://127.0.0.1:" + server.httpServer.address().port;
const browser = await chromium.launch();
const fremd = [];
const vus = {};   // id → { n, confirme, werte:Set, ecrans:Set }

for (const profil of PROFILE) {
  const ctx = await browser.newContext({ hasTouch: true, viewport: { width: BREITE, height: 900 }, colorScheme: "dark", reducedMotion: "reduce" });
  await ctx.addInitScript(() => { try { localStorage.setItem("josan:anzeige", JSON.stringify({ theme: "dunkel", fsProzent: 100 })); } catch { /* refusé */ } });
  await abriter(ctx, fremd);
  const page = await ctx.newPage();
  page.setDefaultTimeout(30000);
  try {
    await page.goto(basis + "/?dev=dispo&welt=komm");
    await weltPruefen(page);
    await page.getByText(profil, { exact: true }).first().click({ timeout: 120000 });
    await page.waitForSelector(".side [data-view]", { state: "attached", timeout: 120000 });
    await page.waitForTimeout(1000);
    const theme = await page.evaluate(() => document.documentElement.getAttribute("data-theme"));
    if (theme !== "dark") { vus.__souci = (vus.__souci || []).concat(`${profil} : thème ${theme}, pas dark`); }
    const vues = await page.evaluate(() => [...document.querySelectorAll(".side [data-view]")].map((b) => b.getAttribute("data-view")));
    for (const v of vues) {
      const ok = await page.evaluate((x) => { const b = document.querySelector(`.side [data-view="${x}"]`); if (!b) return false; b.click(); return true; }, v);
      if (!ok) continue;
      await page.waitForTimeout(1200);
      let r = {};
      try { r = await page.evaluate(relever, LISTE); } catch { continue; }
      for (const [id, w] of Object.entries(r)) {
        const a = vus[id] || (vus[id] = { n: 0, confirme: false, werte: new Set(), ecrans: new Set() });
        if (w.fehler) { a.fehler = w.fehler; continue; }
        a.n += w.n; a.confirme = a.confirme || w.confirme; (w.werte || []).forEach((x) => a.werte.add(x)); a.ecrans.add(`${profil}/${v}`);
      }
    }
  } catch (e) { vus.__souci = (vus.__souci || []).concat(`${profil} : ${String(e.message || e).slice(0, 90)}`); }
  await ctx.close();
}
await browser.close(); await server.close();

const zeilen = LISTE.map((l) => { const a = vus[l.id]; return { ...l, verdict: !a ? "non vu" : a.fehler ? "sélecteur illisible" : a.confirme ? "confirmé" : "couvert", n: a ? a.n : 0, werte: a && a.werte ? [...a.werte].slice(0, 4) : [], ecrans: a && a.ecrans ? [...a.ecrans].slice(0, 4) : [] }; });
const resultat = { breite: BREITE, profile: PROFILE, soucis: vus.__souci || [], compte: ["confirmé", "couvert", "non vu", "sélecteur illisible"].map((v) => `${v} ${zeilen.filter((z) => z.verdict === v).length}`), zeilen };
if (OUT) fs.writeFileSync(OUT, JSON.stringify(resultat, null, 1) + "\n");
console.log("inventaire sombre : " + resultat.compte.join(" · ") + (resultat.soucis.length ? " · soucis : " + resultat.soucis.join(" | ") : ""));
globalThis.__M3_ERGEBNIS = { fremd: fremd.slice() };
