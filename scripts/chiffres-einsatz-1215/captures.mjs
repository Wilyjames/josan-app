// ============================================================
//  hotfix:chiffres_einsatz_1215 — captures du Wochenplan (Einsatzleitung) : prod d'aujourd'hui (clé AUS) / clé AN, même
//  monde factice. (Copie réduite de scripts/einsatz-ruhig-1215/captures.mjs ; carte : la prod du 15.12 après la pose de
//  gewohnheit_ruhig — einsatz_ruhig et gewohnheit_ruhig AN ; 7 semaines passées inventées comme scripts/gewohnheit-ruhig-1215.)
//  Horloge figée : mardi 15.12.2026, 14:30 Europe/Berlin. Aucune requête hors 127.0.0.1. Données inventées.
//  Mesures : les textes de la bande et des deux cartes, et la hauteur de la page avant le Wochenplan (en rem) :
//  la clé ne change que des valeurs et des libellés, pas la mise en page.
//  Usage : node scripts/chiffres-einsatz-1215/captures.mjs [sortie]   (défaut docs/captures/chiffres-einsatz-1215)
// ============================================================
import { createServer } from "vite";
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";

const WURZEL = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
const OUT = path.resolve(process.argv[2] || path.join(WURZEL, "docs/captures/chiffres-einsatz-1215"));
const basisKarte = JSON.parse(fs.readFileSync(path.join(WURZEL, "src/__tests__/gewohnheit-ruhig-1215/fixtures/carte-prod-d1215.json"), "utf8"));
delete basisKarte["rechte:menue_erst_nach_tabelle"];
const karteFuer = (an) => ({ ...basisKarte, "hotfix:einsatz_ruhig_1215": "an", "hotfix:gewohnheit_ruhig_1215": "an", "plan:nicht_gesendet_hinweis": "an", ...(an ? { "hotfix:chiffres_einsatz_1215": "an" } : {}) });

const kartePlugin = { name: "karte-banc", enforce: "pre", transform(code, id) {
  if (id.endsWith("/src/data/backendFlag.js")) return code + "\n;if(typeof window!=='undefined'&&window.__KARTE__)_readFromFuerBank(window.__KARTE__);\n";
  // HISTORIE=1 : le monde factice reçoit 7 semaines passées de plus (clones de la semaine en cours, une Schicht par
  // personne, plus une « Baustelle Alt (erfunden) » qui ne tourne plus cette semaine) — pour que la carte Gewohnheit
  // ait une Gewohnheit à comparer, comme sur la capture de la propriétaire. Clé AUS et AN : le MÊME monde.
  if (id.endsWith("/src/lib/demoData.js")) return code + `
;{const __alt=demoData;demoData=function(){const d=__alt();try{const ws=d.weeks,cur=ws[ws.length>1?1:0],m0=new Date(cur.monday);
const tagVon=(m)=>{const p=(x)=>String(x).padStart(2,"0"),s=new Date(m);s.setDate(s.getDate()+6);return p(m.getDate())+"."+p(m.getMonth()+1)+"-"+p(s.getDate())+"."+p(s.getMonth()+1)+"."+String(s.getFullYear()).slice(2);};
for(let k=2;k<=8;k++){const w=JSON.parse(JSON.stringify(cur));const m=new Date(m0);m.setDate(m.getDate()-7*k);w.monday=m.toISOString();w.tag=tagVon(m);
const schon=new Set();for(const b of w.blocks){for(const p of b.pers||[]){(p.perDay||[]).forEach((x,i)=>{if(x&&x.gemeldet){if(schon.has(x.gemeldet))p.perDay[i]={};else schon.add(x.gemeldet);}});}for(const t of b.days||[]){if(t){t.sid="";t.shareId="";}}}
const alt=JSON.parse(JSON.stringify(w.blocks[0]));alt.titles=alt.titles.map((t,i)=>i<3?"Baustelle Alt (erfunden)":"");alt.addr="(erfunden)";alt.days=alt.days.map((t,i)=>i<3?{...t,uhrzeit:"07:00-19:00",status:"Erfolgreich",sid:"",shareId:""}:t);alt.pers=[{perDay:alt.days.map((t,i)=>i<3?{funktion:"100 SiPo",gemeldet:"Person Alt (erfunden)",abgerechnet:"",maId:""}:{})}];
w.blocks.push(alt);ws.push(w);if(k===8&&ws[0]!==cur)ws[0].blocks.push(JSON.parse(JSON.stringify(alt)));}}catch(e){console.warn("[historie]",e);}return d;};}
`;
  return null; } };
const server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false }, plugins: [kartePlugin] });
await server.listen();
const basis = "http://127.0.0.1:" + server.httpServer.address().port;
const browser = await chromium.launch();
const fremd = [];
const HOEHE = { 390: 844, 1440: 900 };

async function oeffnen({ breite, dunkel, an }) {
  const ctx = await browser.newContext({ viewport: { width: breite, height: HOEHE[breite] }, timezoneId: "Europe/Berlin", locale: "de-DE", reducedMotion: "reduce", deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  await page.clock.install({ time: new Date("2026-12-15T14:30:00+01:00") });
  await page.addInitScript((k) => { window.__KARTE__ = k; }, karteFuer(an));
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:") return r.continue(); fremd.push(u.href); return r.abort(); });
  await page.goto(basis + "/?dev=dispo");
  await page.getByText("Einsatzleitung", { exact: true }).first().click({ timeout: 120000 });
  await page.waitForSelector(".side [data-view]", { state: "attached", timeout: 120000 });
  await page.waitForTimeout(2500);
  const klick = (v) => page.evaluate((x) => { const b = document.querySelector(`.side [data-view="${x}"]`); if (b) b.click(); window.scrollTo(0, 0); }, v);
  await klick("lage"); await page.waitForTimeout(1200);
  await klick("plan"); await page.waitForTimeout(9000);
  await klick("lage"); await page.waitForTimeout(800);
  await klick("plan"); await page.waitForSelector("[data-anker=plan]", { timeout: 60000 }); await page.waitForTimeout(5000);
  if (dunkel) await page.evaluate(() => { document.documentElement.dataset.theme = "dark"; });
  await page.evaluate(() => { for (const b of document.querySelectorAll(".nbell-ruf-x")) try { b.click(); } catch { /* */ } window.scrollTo(0, 0); });
  await page.waitForTimeout(800);
  return { ctx, page };
}

const messen = (page) => page.evaluate(() => {
  const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
  const top = (s) => { const e = document.querySelector(s); return e ? +((e.getBoundingClientRect().top + scrollY) / rem).toFixed(2) : null; };
  const text = (s) => { const e = document.querySelector(s); return e ? e.innerText.replace(/\s+/g, " ").trim() : null; };
  return { planTopRem: top("[data-anker=plan]"), abdeckung: text("[data-anker='zwilling.plan-abdeckung']"), ablauf: text("[data-anker='zwilling.plan-ablauf']"),
    band: text("[data-anker='zwilling.modul-band.stunden']"), gewohnheit: text("[data-anker='zwilling.plan-auffaellig']"), nichtGesendet: text("[data-anker='plan.nicht-gesendet']"), pille: text(".conf-pill:not(button)"),
    sw: document.scrollingElement.scrollWidth, iw: innerWidth };
});

fs.mkdirSync(OUT, { recursive: true });
const zeilen = [];
for (const breite of [1440, 390]) for (const dunkel of [false]) {
  const name = `plan-${breite}-${dunkel ? "sombre" : "clair"}`;
  const z = { name };
  for (const an of [false, true]) {
    const { ctx, page } = await oeffnen({ breite, dunkel, an });
    await page.screenshot({ path: path.join(OUT, `${name}-${an ? "an" : "aus"}.png`) });
    z[an ? "an" : "aus"] = await messen(page);
    // la carte Gewohnheit, Details ouverts (clé AUS et AN) : le détail corrigé
    await page.evaluate(() => { const b = document.querySelector('[data-anker="zwilling.plan-auffaellig-details"]'); if (b) b.click(); });
    await page.waitForTimeout(500);
    const g = await page.$('[data-anker="zwilling.plan-auffaellig"]');
    if (g) await g.screenshot({ path: path.join(OUT, `${name}-${an ? "an" : "aus"}-gewohnheit-details.png`) });
    z[`${an ? "an" : "aus"}GewohnheitDetails`] = await page.evaluate(() => { const e = document.querySelector('[data-anker="zwilling.plan-auffaellig"]'); return e ? e.innerText.replace(/\s+/g, " ").trim().slice(0, 1200) : null; });
    await ctx.close();
  }
  zeilen.push(z);
  console.log(name, JSON.stringify(z));
}
fs.writeFileSync(path.join(OUT, "mesures.json"), JSON.stringify({ fremd, zeilen }, null, 1));
console.log("fremd", fremd.length);
await browser.close(); await server.close();
