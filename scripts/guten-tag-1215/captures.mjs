// ============================================================
//  hotfix:guten_tag_1215 — captures de la Lage : prod d'aujourd'hui (clé AUS) / clé AN, même monde factice.
//  (Copie réduite de scripts/entlasten-1215/captures.mjs ; carte : la prod du 15.12, entlasten « aus ».)
//  L'app réelle (vite dev, harnais ?dev=dispo / ?dev=ma), carte des clés de prod (carte-prod-zpkey-plus5.json, 1617 clés)
//  + les clés du train (machbarkeit_paar, lesbar, regler_messung = an). Seul écart : `rechte:menue_erst_nach_tabelle`
//  est retirée, car le monde factice n'a pas de table role_permissions (sans cela le menu de l'Einsatzleitung reste
//  vide ; en prod la table est lue). Horloge figée : mardi 15.12.2026, 14:30 Europe/Berlin. Aucune requête hors 127.0.0.1.
//  Prénom du profil connecté (Dispo) : « Maren (erfunden) » (posé à la place du libellé du monde factice, au service seulement). Le Mitarbeiter est celui du monde factice (Linus Tannreich).
//  Usage : node scripts/guten-tag-1215/captures.mjs [sortie]   (défaut docs/captures/guten-tag2-1215 ; v2 : la carte d'accueil)
// ============================================================
import { createServer } from "vite";
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";

const WURZEL = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
const OUT = path.resolve(process.argv[2] || path.join(WURZEL, "docs/captures/guten-tag2-1215"));
const NUR = process.env.NUR ? new RegExp(process.env.NUR) : null;
const basisKarte = JSON.parse(fs.readFileSync(process.env.KARTE || path.join(WURZEL, "src/__tests__/guten-tag-1215/fixtures/carte-prod-entlasten-aus-plus5.json"), "utf8"));
delete basisKarte["rechte:menue_erst_nach_tabelle"];
const karteFuer = (an) => ({ ...basisKarte, ...(an ? { "hotfix:guten_tag_1215": "an" } : {}) });

const kartePlugin = { name: "karte-banc", enforce: "pre", transform(code, id) {
  if (id.endsWith("/src/data/backendFlag.js")) return code + "\n;if(typeof window!=='undefined'&&window.__KARTE__)_readFromFuerBank(window.__KARTE__);\n";
  // le profil Dispo du harnais porte dans le monde factice le libellé « Proprietaire » : un prénom inventé à sa place
  if (id.endsWith("/src/lib/demoData.js")) return code.replace('"master@josan.local":{email:"master@josan.local",drole:"master",name:"Proprietaire"}', '"master@josan.local":{email:"master@josan.local",drole:"master",name:"Maren (erfunden)"}');
  return null; } };
const server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false }, plugins: [kartePlugin] });
await server.listen();
const basis = "http://127.0.0.1:" + server.httpServer.address().port;
const browser = await chromium.launch();
const fremd = [];
const WAHL = { gf: "Geschäftsführung", el: "Einsatzleitung" };
const HOEHE = { 390: 844, 1440: 900, 2560: 1080 };

async function oeffnen({ profil, view, breite, dunkel, an, ma }) {
  const ctx = await browser.newContext({ viewport: { width: breite, height: HOEHE[breite] }, timezoneId: "Europe/Berlin", locale: "de-DE", reducedMotion: "reduce", deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  await page.clock.install({ time: new Date("2026-12-15T14:30:00+01:00") });
  await page.addInitScript((k) => { window.__KARTE__ = k; }, karteFuer(an));
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:") return r.continue(); fremd.push(u.href); return r.abort(); });
  if (ma) {
    await page.goto(basis + "/?dev=ma&mid=linus-tannreich&welt=ma");
    await page.waitForSelector("[data-anker=ma-kopf]", { timeout: 120000 });
    await page.waitForTimeout(6000);
  } else {
    await page.goto(basis + "/?dev=dispo");
    await page.getByText(WAHL[profil], { exact: true }).first().click({ timeout: 120000 });
    await page.waitForSelector(".side [data-view]", { state: "attached", timeout: 120000 });
    await page.waitForTimeout(2500);
    const zuerst = view === "lage" ? "konto" : "lage";
    await page.evaluate((v) => { const b = document.querySelector(`.side [data-view="${v}"]`); if (b) b.click(); }, zuerst);
    await page.waitForTimeout(1200);
    await page.evaluate((v) => { const b = document.querySelector(`.side [data-view="${v}"]`); if (b) b.click(); window.scrollTo(0, 0); }, view);
    await page.waitForTimeout(8000);
    // la semence du monde factice tourne sous l'acteur « Demo-Saat » : on attend qu'elle rende la main (sinon l'acteur du profil, « Maren (erfunden) », est reposé), puis l'écran est rouvert
    await page.waitForFunction(async () => { const m = await import("/src/lib/verlauf.js"); const a = m.verlaufAkteur(); return !!a && a.name && a.name !== "Demo-Saat"; }, null, { timeout: 12000, polling: 500 }).catch(() => {});
    await page.evaluate(async () => { const m = await import("/src/lib/verlauf.js"); const a = m.verlaufAkteur() || {}; if (!a.name || a.name === "Demo-Saat") m.setVerlaufAkteur({ ...a, name: "Maren (erfunden)" }); });
    await page.evaluate((v) => { const b = document.querySelector(`.side [data-view="${v}"]`); if (b) b.click(); }, zuerst);
    await page.waitForTimeout(800);
    await page.evaluate((v) => { const b = document.querySelector(`.side [data-view="${v}"]`); if (b) b.click(); window.scrollTo(0, 0); }, view);
    await page.waitForTimeout(3500);
  }
  if (dunkel) await page.evaluate(() => { document.documentElement.dataset.theme = "dark"; });
  // la pastille « Neue Benachrichtigung » passe au hasard du monde : on la ferme, pour que AVANT et APRÈS se comparent
  await page.evaluate(() => { for (const b of document.querySelectorAll(".nbell-ruf-x")) try { b.click(); } catch { /* */ } });
  await page.waitForTimeout(600);
  return { ctx, page };
}

fs.mkdirSync(OUT, { recursive: true });
const zeilen = [];
for (const breite of [390, 1440]) for (const dunkel of [false, true]) {
  const name = `lage-${breite}-${dunkel ? "sombre" : "clair"}`;
  if (NUR && !NUR.test(name)) continue;
  const mass = {};
  for (const an of [false, true]) {
    const { ctx, page } = await oeffnen({ profil: "gf", view: "lage", breite, dunkel, an });
    await page.screenshot({ path: path.join(OUT, `${name}-${an ? "an" : "prod"}.png`) });
    mass[an ? "an" : "prod"] = await page.evaluate(() => ({ h: document.scrollingElement.scrollHeight, sw: document.scrollingElement.scrollWidth, iw: innerWidth,
      gruss: (document.querySelector("[data-anker='entlasten.gruss']") || {}).textContent || "", falten: document.querySelectorAll("[data-anker='entlasten.falte']").length,
      // le titre d'accueil contre le plus grand texte du reste de la page (le héros « … Std. zu prüfen »)
      grussPx: (() => { const t = document.querySelector("[data-anker='entlasten.gruss.text']"); return t ? parseFloat(getComputedStyle(t).fontSize) : 0; })(),
      grussBox: (() => { const t = document.querySelector("[data-anker='entlasten.gruss']"); if (!t) return null; const r = t.getBoundingClientRect(); return { x: r.x, w: r.width, h: r.height }; })(),
      autreMax: (() => { let m = 0, w = ""; for (const e of document.querySelectorAll("body *")) { if (e.closest(".ef-gruss") || !e.getClientRects().length) continue; if (![...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue; const f = parseFloat(getComputedStyle(e).fontSize); if (f > m) { m = f; w = e.textContent.trim().slice(0, 40); } } return { px: m, texte: w }; })() }));
    await ctx.close();
  }
  zeilen.push({ name, breite, dunkel, mass });
  console.log(name, JSON.stringify(mass));
}
// Mitarbeiter (390, clair et sombre) : onglet Plan, la petite ligne au-dessus du titre
for (const dunkel of [false, true]) for (const an of [false, true]) {
  const name = `ma-390-${dunkel ? "sombre" : "clair"}-${an ? "an" : "prod"}`;
  if (NUR && !NUR.test(name)) continue;
  const { ctx, page } = await oeffnen({ ma: true, breite: 390, dunkel, an });
  await page.evaluate(() => { const b = [...document.querySelectorAll("button,a,[role=tab]")].find((x) => /^\s*Plan\s*$/.test(x.textContent)); if (b) b.click(); });
  await page.waitForTimeout(2500);
  await page.screenshot({ path: path.join(OUT, name + ".png") });
  const m = await page.evaluate(() => ({ sw: document.scrollingElement.scrollWidth, iw: innerWidth, ligne: (document.querySelector("[data-anker='ma-kopf-datum']") || {}).textContent || "" }));
  zeilen.push({ name, mass: m }); console.log(name, JSON.stringify(m));
  await ctx.close();
}
// côte à côte : prod d'aujourd'hui | nouvel accueil (1440 clair) ; et v1 (en cours de pose) | v2
for (const [datei, links, titelL] of [["cote-a-cote-lage-1440-clair.png", path.join(OUT, "lage-1440-clair-prod.png"), "Prod (hotfix:guten_tag_1215 AUS)"],
  ["cote-a-cote-v1-v2-lage-1440-clair.png", path.join(WURZEL, "docs/captures/guten-tag-1215/lage-1440-clair-an.png"), "v1 @2cff4576a9 (en cours de pose)"]]) {
  if (!fs.existsSync(links)) continue;
  const page = await browser.newPage({ viewport: { width: 2940, height: 960 }, deviceScaleFactor: 1 });
  const b64 = (f) => "data:image/png;base64," + fs.readFileSync(path.isAbsolute(f) ? f : path.join(OUT, f)).toString("base64");
  await page.setContent(`<body style="margin:0;background:#f4efe4;font:600 18px Inter,sans-serif;color:#2a2418;display:flex;gap:20px;padding:10px">
    <figure style="margin:0"><figcaption style="padding:6px 0">${titelL}</figcaption><img src="${b64(links)}" width="1440"></figure>
    <figure style="margin:0"><figcaption style="padding:6px 0">Nouvel accueil (hotfix:guten_tag_1215 AN, v2)</figcaption><img src="${b64("lage-1440-clair-an.png")}" width="1440"></figure></body>`);
  await page.screenshot({ path: path.join(OUT, datei), fullPage: true });
  await page.close();
}
fs.writeFileSync(path.join(OUT, "mesures.json"), JSON.stringify({ fremd, zeilen }, null, 1));
console.log("fremd", fremd.length);
await browser.close(); await server.close();
