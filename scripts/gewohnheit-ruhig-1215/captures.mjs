// ============================================================
//  hotfix:gewohnheit_ruhig_1215 — captures du Wochenplan (Einsatzleitung) : prod d'aujourd'hui (clé AUS, avec
//  einsatz_ruhig AN) / clé AN, même monde factice. (Copie de scripts/einsatz-ruhig-1215/captures.mjs.)
//  L'app réelle (vite dev, harnais ?dev=dispo), carte des clés de prod après la pose d (carte-prod-d1215.json). Seul écart :
//  `rechte:menue_erst_nach_tabelle` est retirée (le monde factice n'a pas de table role_permissions). Horloge figée :
//  mardi 15.12.2026, 14:30 Europe/Berlin. Aucune requête hors 127.0.0.1. Données inventées.
//  Mesures : la position du Wochenplan (`[data-anker=plan]`) en rem, AUS et AN ; le diff HTML de la page :
//  <main> AN moins la carte Gewohnheit = <main> AUS moins la carte Gewohnheit (ids React neutralisés).
//  Usage : node scripts/gewohnheit-ruhig-1215/captures.mjs [sortie]   (défaut docs/captures/gewohnheit-ruhig-1215)
// ============================================================
import { createServer } from "vite";
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";

const WURZEL = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
const OUT = path.resolve(process.argv[2] || path.join(WURZEL, "docs/captures/gewohnheit-ruhig-1215"));
const NUR = process.env.NUR ? new RegExp(process.env.NUR) : null;
const HISTORIE = process.env.HISTORIE === "1";
const basisKarte = JSON.parse(fs.readFileSync(path.join(WURZEL, "src/__tests__/gewohnheit-ruhig-1215/fixtures/carte-prod-d1215.json"), "utf8"));
delete basisKarte["rechte:menue_erst_nach_tabelle"];
const karteFuer = (an) => ({ ...basisKarte, ...(an ? { "hotfix:gewohnheit_ruhig_1215": "an" } : {}) });

const kartePlugin = { name: "karte-banc", enforce: "pre", transform(code, id) {
  if (id.endsWith("/src/data/backendFlag.js")) return code + "\n;if(typeof window!=='undefined'&&window.__KARTE__)_readFromFuerBank(window.__KARTE__);\n";
  // HISTORIE=1 : le monde factice reçoit 7 semaines passées de plus (clones de la semaine en cours, une Schicht par
  // personne, plus une « Baustelle Alt (erfunden) » qui ne tourne plus cette semaine) — pour que la carte Gewohnheit
  // ait une Gewohnheit à comparer, comme sur la capture de la propriétaire. Clé AUS et AN : le MÊME monde.
  if (HISTORIE && id.endsWith("/src/lib/demoData.js")) return code + `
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
  const top = (s) => { const e = document.querySelector(s); return e ? (e.getBoundingClientRect().top + scrollY) / rem : null; };
  const hoch = (s) => { const e = document.querySelector(s); return e ? e.getBoundingClientRect().height / rem : null; };
  const text = (s) => { const e = document.querySelector(s); return e ? e.innerText.replace(/\s+/g, " ").trim() : null; };
  // le <main> sans la carte Gewohnheit, ids React neutralisés
  const m = (document.querySelector("main") || document.body).cloneNode(true);
  for (const a of ["zwilling.plan-auffaellig"]) { const e = m.querySelector(`[data-anker="${a}"]`); if (e) e.remove(); }
  // le compteur « +N » du JosanBand bouge d'un cran entre deux ouvertures (semence asynchrone, AUS comme AN) : neutralisé
  const html = m.outerHTML.replace(/ (id|aria-controls|aria-labelledby|aria-describedby|for)="[^"]*"/g, "").replace(/(data-anker="josan-band-weitere">)\+\d+/g, "$1+N");
  return { rem, planTopRem: top("[data-anker=plan]"), gewohnheitRem: hoch("[data-anker='zwilling.plan-auffaellig']"), gewohnheitTopRem: top("[data-anker='zwilling.plan-auffaellig']"),
    gewohnheit: text("[data-anker='zwilling.plan-auffaellig'] .zer-z") || text("[data-anker='zwilling.plan-auffaellig'] .zvh-kopf, [data-anker='zwilling.plan-auffaellig'] .zvh-ruhig-t"),
    gewohnheitTitel: text("[data-anker='zwilling.plan-auffaellig'] .zvh-titel"), alleZeigen: text("[data-anker='zwilling.plan-auffaellig'] .zvh-mehr"),
    sw: document.scrollingElement.scrollWidth, iw: innerWidth, html };
});

fs.mkdirSync(OUT, { recursive: true });
const zeilen = [];
for (const breite of [1440, 390]) for (const dunkel of [false, true]) {
  const name = `plan-${breite}-${dunkel ? "sombre" : "clair"}`;
  if (NUR && !NUR.test(name)) continue;
  // le compteur « +N » du JosanBand (monde factice, semence asynchrone) bouge parfois d'un cran entre deux ouvertures,
  // clé AUS comme AN : la paire est refaite (au plus 3 fois) et chaque essai est noté.
  let mass = {}; const versuche = [];
  for (let versuch = 0; versuch < 3; versuch++) {
  mass = {};
  for (const an of [false, true]) {
    const { ctx, page } = await oeffnen({ breite, dunkel, an });
    await page.screenshot({ path: path.join(OUT, `${name}-${an ? "an" : "aus"}.png`) });
    mass[an ? "an" : "aus"] = await messen(page);
    if (an && !dunkel) {   // le détail ouvert (Gewohnheit seulement), pour la relecture
      for (const a of ["zwilling.plan-auffaellig"]) {
        await page.evaluate((x) => { const b = document.querySelector(`[data-anker="${x}-details"]`); if (b) b.click(); }, a);
        await page.waitForTimeout(400);
      }
      mass.anOffen = await page.evaluate(() => { const e = document.querySelector("[data-anker='zwilling.plan-auffaellig'] .zvh-titel"); return e ? e.innerText : null; });
      await page.evaluate(() => { const e = document.querySelector("[data-anker='zwilling.plan-auffaellig']"); if (e) e.scrollIntoView({ block: "start" }); });
      await page.waitForTimeout(400);
      await page.screenshot({ path: path.join(OUT, `${name}-an-details-offen.png`) });
    }
    await ctx.close();
  }
  versuche.push(mass.aus.html === mass.an.html ? "gleich" : (() => { const a = mass.aus.html.split(/(?=<)/), b = mass.an.html.split(/(?=<)/); const i = a.findIndex((x, j) => x !== b[j]); return `anders: ${(a[i] || "").slice(0, 80)} | ${(b[i] || "").slice(0, 80)}`; })());
  if (mass.aus.html === mass.an.html) break;
  }
  const gleich = mass.aus.html === mass.an.html;
  if (!gleich) {
    fs.writeFileSync(path.join(OUT, `${name}-aus-ohne-karten.html`), mass.aus.html);
    fs.writeFileSync(path.join(OUT, `${name}-an-ohne-karten.html`), mass.an.html);
  }
  const z = { name, breite, dunkel, htmlGleich: gleich, versuche, htmlLaenge: mass.aus.html.length, planAufRem: +(mass.aus.planTopRem - mass.an.planTopRem).toFixed(2) };
  for (const k of ["aus", "an"]) { const { html, ...rest } = mass[k]; void html; z[k] = rest; }
  z.anDetailsTitel = mass.anOffen || null;
  zeilen.push(z);
  console.log(name, JSON.stringify({ ...z, aus: { ...z.aus }, an: { ...z.an } }));
}
// côte à côte : avant | après (1440 clair)
if (fs.existsSync(path.join(OUT, "plan-1440-clair-aus.png"))) {
  const page = await browser.newPage({ viewport: { width: 2940, height: 960 }, deviceScaleFactor: 1 });
  const b64 = (f) => "data:image/png;base64," + fs.readFileSync(path.join(OUT, f)).toString("base64");
  await page.setContent(`<body style="margin:0;background:#f4efe4;font:600 18px Inter,sans-serif;color:#2a2418;display:flex;gap:20px;padding:10px">
    <figure style="margin:0"><figcaption style="padding:6px 0">Avant — prod (hotfix:gewohnheit_ruhig_1215 AUS)</figcaption><img src="${b64("plan-1440-clair-aus.png")}" width="1440"></figure>
    <figure style="margin:0"><figcaption style="padding:6px 0">Après — hotfix:gewohnheit_ruhig_1215 AN</figcaption><img src="${b64("plan-1440-clair-an.png")}" width="1440"></figure></body>`);
  await page.screenshot({ path: path.join(OUT, "cote-a-cote-plan-1440-clair.png"), fullPage: true });
  await page.close();
}
fs.writeFileSync(path.join(OUT, "mesures.json"), JSON.stringify({ fremd, zeilen }, null, 1));
console.log("fremd", fremd.length);
await browser.close(); await server.close();
