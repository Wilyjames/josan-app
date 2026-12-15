// ============================================================
//  hotfix:entlasten_1215 — captures AVANT (clé AUS) / APRÈS (clé AN), même monde factice.
//  L'app réelle (vite dev, harnais ?dev=dispo / ?dev=ma), carte des clés de prod (carte-prod-zpkey-plus5.json, 1617 clés)
//  + les clés du train (machbarkeit_paar, lesbar, regler_messung = an). Seul écart : `rechte:menue_erst_nach_tabelle`
//  est retirée, car le monde factice n'a pas de table role_permissions (sans cela le menu de l'Einsatzleitung reste
//  vide ; en prod la table est lue). Horloge figée : mardi 15.12.2026, 14:30 Europe/Berlin. Aucune requête hors 127.0.0.1.
//  Prénom du profil connecté (Dispo) : « Maren (erfunden) » (posé à la place du libellé du monde factice, au service seulement). Le Mitarbeiter est celui du monde factice (Linus Tannreich).
//  Usage : node scripts/entlasten-1215/captures.mjs [sortie]   (défaut docs/captures/entlasten-1215)
// ============================================================
import { createServer } from "vite";
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";

const WURZEL = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
const OUT = path.resolve(process.argv[2] || path.join(WURZEL, "docs/captures/entlasten-1215"));
const NUR = process.env.NUR ? new RegExp(process.env.NUR) : null;
const basisKarte = JSON.parse(fs.readFileSync(process.env.KARTE || "/home/user/bus/travail/M4/controle/carte-prod-zpkey-plus5.json", "utf8"));
for (const k of ["hotfix:machbarkeit_paar_1215", "hotfix:lesbar_1215", "hotfix:regler_messung_1215"]) basisKarte[k] = "an";
delete basisKarte["rechte:menue_erst_nach_tabelle"];
const karteFuer = (an) => ({ ...basisKarte, ...(an ? { "hotfix:entlasten_1215": "an" } : {}) });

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

const SCHIRME = [
  { key: "lage", profil: "gf", view: "lage", titel: "Lage + accueil (Geschäftsführung)", full: true },
  { key: "wochenplan", profil: "el", view: "plan", titel: "Wochenplan (Einsatzleitung)", full: true },
  { key: "ma", ma: true, titel: "Accueil du Mitarbeiter (téléphone)", full: false },
];
const BREITEN = { lage: [390, 1440, 2560], wochenplan: [390, 1440, 2560], ma: [390, 1440] };
fs.mkdirSync(path.join(OUT, "avant"), { recursive: true });
fs.mkdirSync(path.join(OUT, "apres"), { recursive: true });
const zeilen = [];
for (const s of SCHIRME) for (const breite of BREITEN[s.key]) for (const dunkel of [false, true]) {
  const name = `${s.key}-${breite}-${dunkel ? "sombre" : "clair"}.png`;
  if (NUR && !NUR.test(name)) continue;
  const mass = {};
  for (const an of [false, true]) {
    const { ctx, page } = await oeffnen({ ...s, breite, dunkel, an });
    await page.screenshot({ path: path.join(OUT, an ? "apres" : "avant", name), fullPage: s.full });
    mass[an ? "an" : "aus"] = await page.evaluate(() => ({ h: document.scrollingElement.scrollHeight, sw: document.scrollingElement.scrollWidth, iw: innerWidth,
      gruss: (document.querySelector("[data-anker='entlasten.gruss.text']") || document.querySelector("[data-anker='ma-kopf-datum']") || {}).textContent || "",
      falten: document.querySelectorAll("[data-anker='entlasten.falte.knopf']").length }));
    await ctx.close();
  }
  zeilen.push({ name, ...s, breite, dunkel, mass });
  console.log(name, JSON.stringify(mass));
}

// Un bloc replié puis déplié (APRÈS seulement) : le détail du Leitstand et la Planungsqualität, 1440, clair et sombre.
const FALTEN = [
  { key: "lage-falte", profil: "gf", view: "lage", falte: "leitstand.detail" },
  { key: "wochenplan-falte", profil: "el", view: "plan", falte: "plan.qualitaet.planungsqualität" },
];
for (const f of FALTEN) for (const dunkel of [false, true]) {
  const base = `${f.key}-1440-${dunkel ? "sombre" : "clair"}`;
  if (NUR && !NUR.test(base)) continue;
  const { ctx, page } = await oeffnen({ ...f, breite: 1440, dunkel, an: true });
  const sel = `[data-falte="${f.falte}"]`;
  const da = await page.$(sel);
  if (!da) { console.log("fehlt", sel); await ctx.close(); continue; }
  await page.evaluate((sel) => { const e = document.querySelector(sel); window.scrollTo(0, Math.max(0, e.getBoundingClientRect().top + scrollY - 260)); }, sel);
  await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(OUT, "apres", `${base}-replie.png`) });
  await page.click(`${sel} > .ef-kopf`);
  await page.waitForTimeout(900);
  await page.evaluate((sel) => { const e = document.querySelector(sel); window.scrollTo(0, Math.max(0, e.getBoundingClientRect().top + scrollY - 260)); }, sel);
  await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(OUT, "apres", `${base}-deplie.png`) });
  zeilen.push({ name: base, falte: f.falte, dunkel });
  console.log(base, "ok");
  await ctx.close();
}
fs.writeFileSync(path.join(OUT, "mesures.json"), JSON.stringify({ fremd, zeilen }, null, 1));
console.log("fremd", fremd.length);
await browser.close(); await server.close();
