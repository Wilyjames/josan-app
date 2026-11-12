// =============================================================================
//  M3.audit-admin · 12.11.2026 — PILOTE DES MODALES ET TIROIRS du profil Admin.
//  Même mesure que la sonde (scripts/m3-css/messen.js), même format de ligne,
//  view = « <écran>⧉<modale> ». Deux modes :
//    node pilote-modales.mjs --decouvrir [--views a,b,c]     → liste les ouvreurs qui font apparaître un voile
//    node pilote-modales.mjs --mesurer --cibles cibles.json --out x.jsonl
//  Local seulement : clés Supabase bidon forcées AVANT vite (comme la sonde @444a8ce680),
//  page.route ET ctx.routeWebSocket coupent tout ce qui n'est pas 127.0.0.1.
// =============================================================================
import { createServer } from "vite";
import { chromium } from "playwright";
import fs from "node:fs";
import { messen } from "./scripts/m3-css/messen.js";
// 12.11 — L'ABRI commun (M3.chef-css @71a27ead9a) : clés bidon posées à l'import, AVANT createServer ;
// pruefe() arrête si vite a lu une vraie adresse ; abriter() coupe HTTP ET WebSocket hors 127.0.0.1.
import { pruefe, abriter, weltPruefen } from "./scripts/m3-css/abri.mjs";

// 12.11 · DÉCISION A …1mqz (via M3 …d9qz) : un navigateur ne se lance QUE par vitest (setupFiles de la
// garde @6dfaaf9adb), jamais par `node`. Lancement : scripts/m3-css/instrument.test.js.
if (!process.env.VITEST) { console.error("INTERDIT : instrument navigateur hors vitest — passe par scripts/m3-css/instrument.test.js (A …1mqz)"); process.exit(2); }
const ARGV = globalThis.__M3_ARGS || process.argv;
const arg = (k, d) => { const i = ARGV.indexOf("--" + k); return i > 0 ? ARGV[i + 1] : d; };
const liste = (k, d) => (arg(k, d) || "").split(",").map((s) => s.trim()).filter(Boolean);
const DECOUVRIR = ARGV.includes("--decouvrir");
const OUT = arg("out", "modales.jsonl");
const BREITEN = liste("breiten", "320,360,390,412,768,820,1180,1280,1440,1920").map(Number);
const THEMES = liste("themes", "hell,dunkel");
const HOEHE = (b) => (b < 500 ? 780 : b < 900 ? 1024 : b < 1300 ? 820 : 900);
const TOUCH_MAX = 1180;

const server = await createServer({ configFile: "vite.config.js", logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
await server.listen();
pruefe(server);
const basis = "http://127.0.0.1:" + server.httpServer.address().port;
const browser = await chromium.launch();
const fremd = [];

// voile = modale ou tiroir principal ; la barre latérale mobile (.side-ov) n'en est pas un.
// 12.11 — SÉLECTEUR COMMUN AUX 5 PILOTES, arrêté par M3.chef-css :
//  · `.mx-sheet.on` — le Blatt du Mitarbeiter (maB3/Blatt.jsx:43), et NON « .on » seul : dans
//    src/styles.js « .on » marque un choix (.daychip.on, .chip-pick.on, .tabbar button.on…), et
//    le retenir ferait voir une modale ouverte sur presque chaque écran de l'Admin ;
//  · `[role="dialog"]` et `[aria-modal="true"]` seulement s'ils ne sont pas aria-hidden ;
//  · les six voiles maison, qui ne portent pas tous aria-modal (vérifié dans les sources).
// RÈGLE DE CALQUE (M3.audit-ma) : ouvert = peint ET haut de plus de 80 px — sans quoi un calque
// replié ou un voile à zéro hauteur fait croire à une modale ouverte.
const VOILE = '.mx-sheet.on,.modal-bg,[role="dialog"]:not([aria-hidden="true"]),[aria-modal="true"]:not([aria-hidden="true"]),.datei-vorschau-bg,.phc-voile,.kmo-voile,.k2-modal,.pa2-schleier,.tut-schleier';
const HAUT_MIN = 80;

// =============================================================================
//  12.11 — TROIS GARDE-FOUS (leçons de M3.audit-gf relayées par M3.chef-css, 07:43Z) :
//   (1) on ne clique JAMAIS un a[href] d'une autre origine, ni target=_blank, ni mailto:/tel:/
//       whatsapp: — le pilote de gf a cliqué un partage WhatsApp, l'abri l'a coupé, banc rouge ;
//   (2) on écarte les ouvreurs destructeurs SUR MOT ENTIER. Le piège est là : un motif « melden »
//       en sous-chaîne attrape « Abmelden » — non, l'inverse : il l'attrape ET il attrape tout
//       « …melden » légitime. On liste donc les libellés entiers, et on compare à la frontière de
//       lettre, pour que « Abmelden » tombe sans emporter « Krankmeldung » ni « Rückmelden ».
//   (3) après chaque clic, le menu latéral doit être encore là ; sinon la page est rouverte.
// =============================================================================
const GEFAEHRLICH = ["abmelden", "logout", "ausloggen", "profil wechseln", "löschen", "loeschen",
  "entfernen", "verwerfen", "zurücksetzen", "zuruecksetzen", "archivieren", "stornieren",
  "kündigen", "kuendigen", "endgültig löschen", "alle löschen", "konto löschen"];
const OUVREURS = 'main button,main [role="button"],main a[href],.inhalt button,.inhalt [role="button"]';

async function oeffnen(theme, touch) {
  const ctx = await browser.newContext({ hasTouch: !!touch, viewport: { width: touch ? 1180 : 1440, height: 900 }, colorScheme: theme === "dunkel" ? "dark" : "light", reducedMotion: "reduce" });
  await ctx.addInitScript((dunkel) => {
    try { if (dunkel) localStorage.setItem("josan:anzeige", JSON.stringify({ theme: "dunkel" })); } catch { /* stockage refusé */ }
    window.__cls = 0;
    try { new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: "layout-shift", buffered: true }); } catch { /* pas de layout-shift */ }
  }, theme === "dunkel");
  await abriter(ctx, fremd);                 // HTTP + WebSocket coupés hors 127.0.0.1, AVANT newPage
  const page = await ctx.newPage();
  page.setDefaultTimeout(30000);
  await page.goto(basis + "/?dev=dispo&welt=komm");
  await weltPruefen(page);   // le monde doit être staging à 127.0.0.1:9, sinon arrêt (code 3)
  await page.getByText("Administrator", { exact: true }).first().click({ timeout: 120000 });
  await page.waitForSelector(".side [data-view]", { state: "attached", timeout: 120000 });
  await page.waitForTimeout(1500);
  const ist = await page.evaluate(() => document.documentElement.dataset.theme);
  if ((theme === "dunkel") !== (ist === "dark")) throw new Error(`thème ${theme} non posé (data-theme=${ist})`);
  return { ctx, page };
}

// (3) le menu latéral doit survivre à chaque clic ; s'il a disparu, la page est rouverte.
const seiteOk = (page) => page.evaluate(() => !!document.querySelector(".side [data-view]"));
const heilen = async (page) => {
  await page.goto(basis + "/?dev=dispo&welt=komm");
  await weltPruefen(page);
  await page.getByText("Administrator", { exact: true }).first().click({ timeout: 120000 });
  await page.waitForSelector(".side [data-view]", { state: "attached", timeout: 120000 });
  await page.waitForTimeout(1200);
};

const gehe = async (page, view) => {
  const ok = await page.evaluate((v) => { const el = document.querySelector(`.side [data-view="${v}"]`); if (!el) return false; el.click(); return true; }, view);
  await page.waitForTimeout(900);
  await page.waitForLoadState("networkidle", { timeout: 8000 }).catch(() => {});
  return ok;
};
const voileLa = (page) => page.evaluate(([s, h]) => { const f = (sel, haut) => [...document.querySelectorAll(sel)].filter((e) => e.getClientRects().length && e.getBoundingClientRect().height > haut); return f(s, h).length > 0; }, [VOILE, HAUT_MIN]);
const zu = async (page) => {
  for (let i = 0; i < 3 && (await voileLa(page)); i++) {
    await page.keyboard.press("Escape").catch(() => {});
    await page.waitForTimeout(350);
    if (!(await voileLa(page))) break;
    await page.evaluate(([s, h]) => { const v = [...document.querySelectorAll(s)].filter((e) => e.getClientRects().length && e.getBoundingClientRect().height > h).pop(); if (!v) return; const x = v.querySelector('.modal-x,.m-x,[aria-label*="chließ" i],[aria-label*="lose" i],[data-anker*="schliessen"],[data-anker*="close"]'); if (x) x.click(); else v.click(); }, [VOILE, HAUT_MIN]);
    await page.waitForTimeout(350);
  }
  return !(await voileLa(page));
};

// --------------------------------------------------------------- découverte
if (DECOUVRIR) {
  const { ctx, page } = await oeffnen("hell", false);
  let views = liste("views", "");
  if (!views.length) views = await page.evaluate(() => [...new Set([...document.querySelectorAll(".side [data-view]")].map((e) => e.getAttribute("data-view")))]);
  const trouve = [];
  for (const view of views) {
    if (!(await gehe(page, view))) { console.log(`- ${view} : introuvable`); continue; }
    const ouvreurs = await page.evaluate(([sel, gef]) => { const sur = (e) => { if (e.tagName === "A") { if (e.target === "_blank") return false; let u; try { u = new URL(e.getAttribute("href") || "", location.href); } catch { return false; } if (u.origin !== location.origin || !/^https?:$/.test(u.protocol)) return false; } const lab = (e.textContent || e.getAttribute("aria-label") || e.getAttribute("title") || "").replace(/\s+/g, " ").trim().toLowerCase(); return !gef.some((g) => new RegExp("(?<![\\p{L}])" + g.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(?![\\p{L}])", "u").test(lab)); }; return [...document.querySelectorAll(sel)]
      .filter((e) => e.getClientRects().length && !e.closest(".side") && !e.disabled && !e.getAttribute("role")?.startsWith("tab") && sur(e, gef))
      .map((e) => (e.textContent || e.getAttribute("aria-label") || e.getAttribute("title") || "").replace(/\s+/g, " ").trim().slice(0, 40))
      .filter(Boolean).filter((t, i, a) => a.indexOf(t) === i).slice(0, 30); }, [OUVREURS, GEFAEHRLICH]);
    const ici = [];
    for (const label of ouvreurs) {
      try {
        if (await voileLa(page)) { if (!(await zu(page))) { await gehe(page, view); } }
        const ok = await page.evaluate(([lab, sel, gef]) => { const sur = (e) => { if (e.tagName === "A") { if (e.target === "_blank") return false; let u; try { u = new URL(e.getAttribute("href") || "", location.href); } catch { return false; } if (u.origin !== location.origin || !/^https?:$/.test(u.protocol)) return false; } const lab = (e.textContent || e.getAttribute("aria-label") || e.getAttribute("title") || "").replace(/\s+/g, " ").trim().toLowerCase(); return !gef.some((g) => new RegExp("(?<![\\p{L}])" + g.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(?![\\p{L}])", "u").test(lab)); }; const el = [...document.querySelectorAll(sel)].find((e) => e.getClientRects().length && !e.closest(".side") && sur(e, gef) && (e.textContent || e.getAttribute("aria-label") || e.getAttribute("title") || "").replace(/\s+/g, " ").trim().slice(0, 40) === lab); if (!el) return false; el.click(); return true; }, [label, OUVREURS, GEFAEHRLICH]);
        if (!ok) continue;
        await page.waitForTimeout(800);
        if (!(await seiteOk(page))) { console.log(`  ! ${view} : le menu a disparu après «${label}» — page rouverte`); await heilen(page); await gehe(page, view); continue; }
        if (await voileLa(page)) {
          const quoi = await page.evaluate(([s, h]) => { const v = [...document.querySelectorAll(s)].filter((e) => e.getClientRects().length && e.getBoundingClientRect().height > h).pop(); const t = v.querySelector(".modal-h,h2,h3,header"); return { cls: (typeof v.className === "string" ? v.className : "") || v.tagName, titre: ((t && t.textContent) || v.textContent || "").replace(/\s+/g, " ").trim().slice(0, 50) }; }, [VOILE, HAUT_MIN]);
          ici.push({ view, label, ...quoi });
          if (!(await zu(page))) await gehe(page, view);
        }
      } catch { /* ouvreur qui part en vrille : on passe */ await gehe(page, view).catch(() => {}); }
    }
    if (ici.length) { console.log(`- ${view} : ${ici.length} → ` + ici.map((x) => `«${x.label}»`).join(" ")); trouve.push(...ici); }
  }
  fs.writeFileSync(arg("out", "decouverte.json"), JSON.stringify(trouve, null, 1));
  console.log(`DÉCOUVERTE : ${trouve.length} ouvreurs de voile sur ${views.length} écrans → ${arg("out", "decouverte.json")}`);
  await ctx.close(); await browser.close(); await server.close();
  globalThis.__M3_ERGEBNIS = { fremd };
} else {

// ----------------------------------------------------------------- mesure
const cibles = JSON.parse(fs.readFileSync(arg("cibles", "cibles.json"), "utf8"));
const schreib = fs.createWriteStream(OUT, { flags: "a" });
const bT = BREITEN.filter((b) => b <= TOUCH_MAX), bM = BREITEN.filter((b) => b > TOUCH_MAX);
const t0 = Date.now();
for (const theme of THEMES) {
  for (const [touch, breiten] of [[true, bT], [false, bM]]) {
    if (!breiten.length) continue;
    let { ctx, page } = await oeffnen(theme, touch);
    for (const c of cibles) {
      const name = `${c.view}⧉${c.nom}`;
      const fait = new Set();
      try {
        await page.setViewportSize({ width: touch ? 1180 : 1440, height: 900 });
        if (await voileLa(page)) await zu(page);
        if (!(await gehe(page, c.view))) throw new Error("écran introuvable");
        // 12.11 (ORDRE M3) : un voile peut demander un CHEMIN NOMMÉ À LA MAIN — une ligne ouverte
        // d'abord, une icône sans libellé, une touche. `pas` est cette suite d'étapes, jouée dans
        // l'ordre. Le reste de la boucle (largeurs, thèmes, erreurs écrites par largeur) ne change
        // pas : une case dont le chemin échoue reste ÉCRITE en erreur, donc la couverture se prouve.
        let ok;
        if (Array.isArray(c.pas)) {
          for (const pa of c.pas) {
            if (pa.touche) { await page.keyboard.press(pa.touche); ok = true; }
            else if (pa.clic) ok = await page.evaluate((s) => { const e = document.querySelector(s); if (!e || !e.getClientRects().length) return false; e.click(); return true; }, pa.clic);
            else if (pa.texte) ok = await page.evaluate((x) => { const e = [...document.querySelectorAll('button,[role="button"],a[href],summary')].find((n) => n.getClientRects().length && !n.closest(".side") && (n.textContent || n.getAttribute("aria-label") || n.getAttribute("title") || "").replace(/\s+/g, " ").trim() === x); if (!e) return false; e.click(); return true; }, pa.texte);
            else ok = false;
            if (!ok) throw new Error("pas introuvable : " + (pa.clic || pa.texte || pa.touche));
            await page.waitForTimeout(700);
          }
        } else {
          ok = await page.evaluate((lab) => { const el = [...document.querySelectorAll('main button,main [role="button"],main a[href],.inhalt button,.inhalt [role="button"]')].find((e) => e.getClientRects().length && !e.closest(".side") && (e.textContent || e.getAttribute("aria-label") || e.getAttribute("title") || "").replace(/\s+/g, " ").trim().slice(0, 40) === lab); if (!el) return false; el.click(); return true; }, c.label);
          if (!ok) throw new Error("ouvreur introuvable : " + c.label);
        }
        await page.waitForTimeout(900);
        if (!(await voileLa(page))) throw new Error("voile non ouvert");
        for (const breite of breiten) {
          await page.setViewportSize({ width: breite, height: HOEHE(breite) });
          await page.evaluate(() => { window.__cls = 0; window.scrollTo(0, 0); });
          await page.waitForTimeout(500);
          if (!(await voileLa(page))) throw new Error("voile refermé à " + breite);
          const m = await page.evaluate(messen, { max: 12, vars: breite === breiten[0], dunkel: theme === "dunkel" });
          const cls = await page.evaluate(() => Math.round(window.__cls * 1000) / 1000);
          const pfad = await page.evaluate(() => location.pathname);
          schreib.write(JSON.stringify({ profil: "admin", theme, view: name, pfad, breite, touch, cls, ...m }) + "\n");
          fait.add(breite);
        }
        await zu(page);
      } catch (e) {
        for (const breite of breiten) if (!fait.has(breite)) schreib.write(JSON.stringify({ profil: "admin", theme, view: name, breite, touch, fehler: String(e.message || e).slice(0, 200) }) + "\n");
        try { await ctx.close(); } catch { /* déjà fermé */ }
        ({ ctx, page } = await oeffnen(theme, touch));
      }
    }
    await ctx.close();
    console.log(`[${theme}/${touch ? "tactile" : "souris"}] ${cibles.length} voiles faits`);
  }
}
schreib.end();
await browser.close(); await server.close();
console.log(`fini en ${Math.round((Date.now() - t0) / 1000)} s`);
globalThis.__M3_ERGEBNIS = { fremd };
}
