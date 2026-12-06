// M40-W2 (06.12) — captures du geste C4-D6a (TrackerLos, clé CLIENT projekte:ln_zeile_korrigieren_1204).
// Lancer depuis la racine du dépôt : node <ce fichier> --dist <dossier> --bilder <dossier> [--nur an|aus]
// Monde : harnais du circuit Offenbach (PGlite, double PostgREST, réseau bloqué hors 127.0.0.1). DONNÉES INVENTÉES (LN X-2026-02xx).
import fs from "node:fs";
import path from "node:path";
const WURZEL = process.cwd();
const H = path.join(WURZEL, "src/__tests__/offenbach-circuit-1204");
const { weltStarten, bauen, PROJEKTE, projektId, SCHLUESSEL_PROD } = await import(path.join(H, "offenbach-circuit-1204-browser-welt.mjs"));
const arg = (n) => { const i = process.argv.indexOf("--" + n); return i > 0 ? process.argv[i + 1] : null; };
const DIST = path.resolve(arg("dist")); const BILDER = path.resolve(arg("bilder"));
fs.mkdirSync(BILDER, { recursive: true });
bauen(DIST, WURZEL);
const warten = (ms) => new Promise((r) => setTimeout(r, ms));
const w = await weltStarten({ dist: DIST, schluessel: SCHLUESSEL_PROD });
const neu0 = w.browser.newContext.bind(w.browser);
w.browser.newContext = (o = {}) => neu0({ ...o, deviceScaleFactor: 2 });
const KEY = "projekte:ln_zeile_korrigieren_1204";
const F = PROJEKTE.find((p) => p.buchstabe === "F"); const K = PROJEKTE.find((p) => p.buchstabe === "K");
const liste = await w.kvLesen("state:projekte");
await w.kv("state:projekte", liste.map((p) => {
  const n = p.id === projektId(F.pnr) ? 1 : p.id === projektId(K.pnr) ? 2 : 0; if (!n) return p;
  const los = { ...p.lose[0], abrufe: [
    { ln: `X-2026-02${n}1`, datum: "2026-11-20", rechnungNr: `RE-W2-${n}1`, rechnungBrutto: 1200, bezahltAm: "2026-11-30", mengen: { "01.01.0010": 24, "01.02.0010": 16 } },
    { ln: `X-2026-02${n}2`, datum: "2026-11-27", rechnungNr: "", mengen: { "01.01.0010": 8.5, "01.01.0020": 1 } },
    { ln: `X-2026-02${n}3`, datum: "2026-12-04", rechnungNr: "", mengen: { "01.02.0010": 40 } }] };
  return { ...p, ...(n === 2 ? { nachtragModell: true } : {}), lose: [los] };
}));
async function schalter(z) {
  if (z === "aus") await w.sqlLesen("update public.app_config set value = value - $1 where key = 'read_from'", [KEY]);
  else await w.sqlLesen("update public.app_config set value = value || $1::jsonb where key = 'read_from'", [JSON.stringify({ [KEY]: "an" })]);
  return (await w.sqlLesen("select value->>$1 v from public.app_config where key = 'read_from'", [KEY]))[0].v;
}
const klick = (page, sel) => page.evaluate((s) => { const e = document.querySelector(s); if (!e) return false; e.scrollIntoView({ block: "center" }); e.click(); return true; }, sel);
const klickText = (page, text, tags, wurzel = "body") => page.evaluate(({ text, tags, wurzel }) => {
  const r0 = document.querySelector(wurzel) || document.body; const t = (e) => (e.innerText || "").replace(/\s+/g, " ").trim();
  const vis = [...r0.querySelectorAll(tags)].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; });
  const el = vis.find((e) => t(e) === text) || vis.find((e) => t(e).includes(text));
  if (el) { el.scrollIntoView({ block: "center" }); el.click(); return t(el); } return false; }, { text, tags, wurzel });
const da = (page, sel) => page.evaluate((s) => { const e = document.querySelector(s); if (!e) return false; const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; }, sel);
async function zumLos(page, reiter) {
  const p = reiter === "heute" ? F : K;
  const sel = '[data-anker="menue-eintrag-projekte"]';
  for (let i = 0; i < 40 && !(await page.$(sel)); i++) await warten(500);
  await klick(page, sel); await warten(2500);
  if (await page.$('[data-anker="projekte.zurueck"]')) { await klick(page, '[data-anker="projekte.zurueck"]'); await warten(1000); }
  let r = null; for (let i = 0; i < 8 && !r; i++) { r = await klickText(page, p.titel, "[role=button],button"); if (!r) await warten(1500); }
  if (!r) throw new Error("projet introuvable " + p.titel);
  await warten(2500);
  for (let i = 0; i < 5 && !(await da(page, '[data-testid="lv-lose"],[data-testid="nachtrag-modell"]')); i++) { await klickText(page, "LV & Lose", "button,[role=button],[role=tab],a,summary"); await warten(2000); }
  if (reiter === "heute") { for (let i = 0; i < 5 && !(await da(page, '[data-testid="trl-erfassung"]')); i++) { await klick(page, '[data-testid^="trk-reiter-los:"]'); await warten(1500); } }
  else { for (let i = 0; i < 5 && !(await da(page, '[data-testid="trl-erfassung"]')); i++) { await klickText(page, "Los ", "[role=tab],button", '[data-testid="nm-ansichten"]'); await warten(1500); } }
  if (!(await da(page, '[data-testid="trl-erfassung"]'))) throw new Error("table Erfassung introuvable (" + reiter + ")");
}
const releve = (page) => page.evaluate(() => {
  const vw = document.documentElement.clientWidth;
  const rgb = (c) => { const m = (c || "").match(/[\d.]+/g); return m ? m.map(Number) : null; };
  const lum = ([r, g, b]) => { const f = (x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const fond = (el) => { for (let x = el; x; x = x.parentElement) { const c = rgb(getComputedStyle(x).backgroundColor); if (c && (c.length < 4 || c[3] > 0.5)) return c.slice(0, 3); } return [255, 255, 255]; };
  const kontrast = (el) => { const a = lum(rgb(getComputedStyle(el).color).slice(0, 3)), f = lum(fond(el)); return Math.round(((Math.max(a, f) + 0.05) / (Math.min(a, f) + 0.05)) * 100) / 100; };
  const besch = (x) => `${x.tagName.toLowerCase()}${x.dataset.testid ? "[" + x.dataset.testid + "]" : x.className ? "." + String(x.className).split(" ")[0] : ""}`;
  const out = { overflowSeite: document.documentElement.scrollWidth - vw, theme: document.documentElement.getAttribute("data-theme") || "hell" };
  out.aktion = !!document.querySelector('[data-testid^="trl-korrigieren-"]');
  const k = document.querySelector('[data-testid="trl-korrektur"]');
  const neu = [...document.querySelectorAll('[data-testid^="trl-korrigieren-"]'), ...(k ? [k, ...k.querySelectorAll("*")] : [])];
  out.cibles = [...document.querySelectorAll('[data-testid^="trl-korrigieren-"]'), ...(k ? k.querySelectorAll("button,input") : [])].map((x) => { const r = x.getBoundingClientRect(); return { el: besch(x), w: Math.round(r.width), h: Math.round(r.height) }; });
  out.ciblesSous44 = out.cibles.filter((c) => c.h < 44 && c.w > 0);
  out.horsEcran = k ? [k, ...k.querySelectorAll("*")].filter((x) => { const r = x.getBoundingClientRect(); return r.width > 0 && (r.right > vw + 1 || r.left < -1); }).map(besch).slice(0, 8) : [];
  const textEls = neu.filter((x) => [...x.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) && x.getBoundingClientRect().width > 0);
  out.kontrastMin = textEls.map((x) => ({ el: besch(x), txt: x.textContent.trim().slice(0, 30), k: kontrast(x) })).sort((a, c) => a.k - c.k).slice(0, 3);
  out.namen = /erfunden\)|Person [A-Z]/.test(document.body.innerText);
  return out;
});
async function schuss(page, sel, name) {
  for (let i = 0; i < 5; i++) {
    await page.evaluate((s) => { document.documentElement.style.scrollBehavior = "auto"; const e = document.querySelector(s); const y = e.getBoundingClientRect().top + window.scrollY - 120; window.scrollTo({ top: y, behavior: "instant" }); }, sel);
    await warten(600);
    const top = await page.evaluate((s) => document.querySelector(s).getBoundingClientRect().top, sel);
    if (top > 40 && top < 400) break;
  }
  await page.screenshot({ path: path.join(BILDER, name + ".png"), fullPage: false });
}
const ERG = [];
for (const z of (arg("nur") ? [arg("nur")] : ["aus", "an"])) {
  const cfg = await schalter(z);
  for (const reiter of ["heute", "modell"]) for (const breite of [390, 1280]) for (const dunkel of [false, true]) {
    const name = `d6a-${reiter}-${z}-${breite}-${dunkel ? "dunkel" : "hell"}`;
    const e = { name, zustand: z, read_from: cfg, reiter, breite, dunkel };
    let s = null;
    try {
      s = await w.anmelden("chefin", { breite, hoehe: breite <= 500 ? 844 : 900, dunkel });
      await zumLos(s.page, reiter);
      if (dunkel) await s.page.evaluate(() => document.documentElement.setAttribute("data-theme", "dark"));
      await warten(1200);
      e.ruhe = await releve(s.page);
      await schuss(s.page, '[data-testid="trl-erfassung"]', name + "-tabelle");
      if (e.ruhe.aktion) {
        await klick(s.page, '[data-testid="trl-korrigieren-1"]'); await warten(800);
        e.offen = await releve(s.page);
        await schuss(s.page, '[data-testid="trl-korrektur"]', name + "-korrektur");
        await klick(s.page, '[data-testid="trl-korr-entfernen"]'); await warten(600);
        e.frage = await releve(s.page);
        await schuss(s.page, '[data-testid="trl-korr-frage"]', name + "-entfernen");
      }
      e.pageerrors = s.konsole.filter((x) => x.startsWith("pageerror")); e.konsoleFehler = s.konsole.filter((x) => !x.startsWith("pageerror") && !x.startsWith("[planFolger]")).slice(0, 6);
      e.netzFremd = s.fremd.length;
    } catch (err) { e.fehler = String((err && err.message) || err).slice(0, 300); if (s) { try { await s.page.screenshot({ path: path.join(BILDER, name + "-FEHLER.png"), fullPage: true }); } catch {} } }
    if (s) await s.ctx.close();
    ERG.push(e); console.log(JSON.stringify(e).slice(0, 600));
  }
}
fs.writeFileSync(path.join(BILDER, "releve.json"), JSON.stringify({ ERG }, null, 1));
await w.schliessen();
console.log("FINI");
