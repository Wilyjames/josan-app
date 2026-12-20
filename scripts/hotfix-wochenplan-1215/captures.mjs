// ============================================================
//  hotfix:wochenplan_karten_1215 + hotfix:rund_um_die_uhr_1215 — captures du Wochenplan (Einsatzleitung), clé AUS / AN,
//  390 et 1440, clair et sombre. L'app réelle (vite dev, harnais ?dev=dispo) ; carte des clés : la prod la plus récente
//  du dépôt (gewohnheit-ruhig-1215/fixtures/carte-prod-d1215.json) + gewohnheit_ruhig et uhrzeit_lesen AN (les 4 lignes
//  de la capture), sans `rechte:menue_erst_nach_tabelle` (le monde factice n'a pas de table role_permissions).
//  DONNÉES INVENTÉES : les semaines du monde démo sont REMPLACÉES (aucun lieu, aucun client réels) par trois Baustellen
//  « (erfunden) » : Bergfeld (forme Mühlberg, MO–SO rund um die Uhr), Hafenkante (forme Kaiserlei, Früh en deux
//  équipes), Ostring (une Schicht simple). Horloge figée : mardi 15.12.2026, 14:30 Europe/Berlin. Rien hors 127.0.0.1.
//  Mesures : nombre d'étiquettes « ⚠ » / du résumé ; le saut « Baustellen ▾ » → Bergfeld : l'en-tête sous la barre
//  des jours ? ; le <main> AUS (ids React neutralisés) écrit pour la comparaison à 8483d8f83e (WURZEL_APP=<arbre de la base>).
//  Usage : node scripts/hotfix-wochenplan-1215/captures.mjs [sortie]   (WURZEL_APP : racine servie ; NUR : filtre ; NUR_AUS=1)
// ============================================================
import { createServer } from "vite";
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";

const HIER = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
const WURZEL = path.resolve(process.env.WURZEL_APP || HIER);
const OUT = path.resolve(process.argv[2] || path.join(HIER, "docs/captures/hotfix-wochenplan-1215"));
const NUR = process.env.NUR ? new RegExp(process.env.NUR) : null;
const basisKarte = { ...JSON.parse(fs.readFileSync(path.join(HIER, "src/__tests__/gewohnheit-ruhig-1215/fixtures/carte-prod-d1215.json"), "utf8")), "hotfix:gewohnheit_ruhig_1215": "an", "hotfix:uhrzeit_lesen_1215": "an" };
delete basisKarte["rechte:menue_erst_nach_tabelle"];
const karteFuer = (an) => ({ ...basisKarte, ...(an ? { "hotfix:wochenplan_karten_1215": "an", "hotfix:rund_um_die_uhr_1215": "an" } : {}) });

// le monde démo, ses semaines remplacées par des Baustellen inventées
const plugin = { name: "banc-wp1215", enforce: "pre", transform(code, id) {
  if (id.endsWith("/src/data/backendFlag.js")) return code + "\n;if(typeof window!=='undefined'&&window.__KARTE__)_readFromFuerBank(window.__KARTE__);\n";
  if (id.endsWith("/src/lib/demoData.js")) {
    if (!code.includes("export function demoData(){")) throw new Error("demoData introuvable");
    return code.replace("export function demoData(){", "function __demoData1215(){") + "\nexport function demoData(){const d=__demoData1215();if(typeof window!=='undefined'&&window.__WELT1215__)window.__WELT1215__(d);return d;}\n";
  }
  return null; } };

function weltErsetzen(d) {
  const ma = (d.stammdaten.mitarbeiter || []).slice(0, 12);
  const wer = (i) => { const m = ma[i % Math.max(1, ma.length)] || {}; return { name: m.name || `Person ${i + 1} (erfunden)`, id: m.id || "" }; };
  const MO_SO = [0, 1, 2, 3, 4, 5, 6], MO_FR = [0, 1, 2, 3, 4];
  let n = 0;
  const kasten = (zeile, titel, spur, uhr, aktiv, leute) => ({
    ...(zeile ? { zeile } : {}), ...(spur ? { spur } : {}), addr: "", rechnr: "",
    titles: Array.from({ length: 7 }, (_, i) => (aktiv.includes(i) ? titel : "")),
    days: Array.from({ length: 7 }, (_, i) => (aktiv.includes(i) ? { uhrzeit: typeof uhr === "function" ? uhr(i) : uhr, kunde: "Kunde Muster (erfunden)", anr: "A-0000", ln: "", lo: "", re: "", status: "Erfolgreich", kritisch: "", tp: "", ap: "", pnr: "", shareId: "", sap: "", sid: `wp1215-${n++}` } : { uhrzeit: "", kunde: "", anr: "", ln: "", lo: "", re: "", status: "", kritisch: "", tp: "", ap: "", pnr: "", shareId: "", sap: "", sid: "" })),
    pers: leute.map((p) => ({ perDay: Array.from({ length: 7 }, (_, i) => (aktiv.includes(i) ? { funktion: "100 SiPo", gemeldet: p.name, abgerechnet: "", maId: p.id } : {})) })),
  });
  const B = "zl-bergfeld-1215", BT = "Bergfeld Nord (erfunden)", H = "zl-hafenkante-1215", HT = "Hafenkante Süd (erfunden)";
  const kw51 = [
    kasten(B, BT, "T", "07:00-18:00", MO_SO, [wer(0)]), kasten(B, BT, "T", "07:00-18:00", MO_SO, [wer(1)]), kasten(B, BT, "T", "07:00-18:00", MO_FR, [wer(2)]),
    kasten(B, BT, "N", (d2) => (d2 < 5 ? "18:00-06:30" : "19:00-07:00"), MO_SO, [wer(3)]),
    kasten(H, HT, "F", "06:00-14:00", MO_FR, [wer(4)]), kasten(H, HT, "F", "06:00-14:00", MO_FR, [wer(5)]),
    kasten(H, HT, "S", (d2) => (d2 === 3 ? "13:30-22:00" : "14:00-22:00"), MO_FR, [wer(6)]), kasten(H, HT, "N", "22:00-06:00", MO_FR, [wer(7)]),
    kasten(null, null, null, (d2) => (d2 === 2 ? "08:00" : "08:00-16:30"), [1, 2], [wer(8)]),   // mercredi : l'heure de fin manque (« Uhrzeit fehlt »)
  ];
  kw51[8].titles = kw51[8].titles.map((t) => (t ? "Ostring Mitte (erfunden)" : ""));
  for (const w of d.weeks) {
    if (/^14\.12/.test(w.tag)) w.blocks = kw51;
    else if (/^21\.12/.test(w.tag)) w.blocks = [kasten(null, null, null, "07:00-15:00", [0], [{ name: "", id: "" }])].map((b) => ({ ...b, titles: b.titles.map((t) => (t ? "Ostring Mitte (erfunden)" : "")) }));
    else w.blocks = [kasten(null, null, null, "07:00-15:00", [0, 1], [wer(9)])].map((b) => ({ ...b, titles: b.titles.map((t) => (t ? "Ostring Mitte (erfunden)" : "")) }));
  }
}

const server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false }, plugins: [plugin] });
await server.listen();
const basis = "http://127.0.0.1:" + server.httpServer.address().port;
const browser = await chromium.launch();
const fremd = [];
const HOEHE = { 390: 844, 1440: 900 };

async function oeffnen({ breite, dunkel, an }) {
  const ctx = await browser.newContext({ viewport: { width: breite, height: HOEHE[breite] }, timezoneId: "Europe/Berlin", locale: "de-DE", reducedMotion: "reduce", deviceScaleFactor: 1, ...(breite < 500 ? { hasTouch: true, isMobile: true } : {}) });
  const page = await ctx.newPage();
  await page.clock.install({ time: new Date("2026-12-15T14:30:00+01:00") });
  await page.addInitScript(({ k, f }) => { window.__KARTE__ = k; window.__WELT1215__ = new Function("d", `(${f})(d)`); }, { k: karteFuer(an), f: weltErsetzen.toString() });
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:") return r.continue(); fremd.push(u.hostname); return r.abort(); });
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
  const m = (document.querySelector("main") || document.body).cloneNode(true);
  const html = m.outerHTML.replace(/ (id|aria-controls|aria-labelledby|aria-describedby|for)="[^"]*"/g, "");
  const top = (s) => { const e = document.querySelector(s); return e ? +((e.getBoundingClientRect().top + scrollY) / rem).toFixed(2) : null; };
  const zwilling = [...document.querySelectorAll("[data-ruhig1215]")].map((e) => e.querySelector(".zer-z") ? e.querySelector(".zer-z").innerText.replace(/\s+/g, " ").trim() : "");
  const band = (t) => { const s = [...document.querySelectorAll(".wm-linie")].find((x) => x.innerText.includes(t)); return s ? s.querySelector(".wm-band") : null; };
  const info = (t) => { const b = band(t); if (!b) return null; return { etiketten: b.querySelectorAll(".wm-zl-deckung").length, resuemee: (b.querySelector(".wrd > summary") || {}).innerText || "", zahl: (b.querySelector(".wrd") || { dataset: {} }).dataset.zahl || "", hoeheRem: +(b.getBoundingClientRect().height / rem).toFixed(2) }; };
  // contraste AA (WCAG) du texte neuf : couleur et fond effectif, convertis en sRGB par un canevas
  const cv = document.createElement("canvas"); cv.width = cv.height = 1; const cx = cv.getContext("2d", { willReadFrequently: true });
  const rgba = (c) => { cx.clearRect(0, 0, 1, 1); cx.fillStyle = "#fff"; cx.fillStyle = c; cx.fillRect(0, 0, 1, 1); const d = cx.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
  const fond = (e) => { const schichten = []; for (let x = e; x; x = x.parentElement) { const c = rgba(getComputedStyle(x).backgroundColor); if (c[3] > 0) { schichten.push(c); if (c[3] >= 1) break; } } let r = [255, 255, 255]; for (const c of schichten.reverse()) r = r.map((v, i) => v * (1 - c[3]) + c[i] * c[3]); return r; };
  const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
  const kontrast = {};
  for (const [k, sel] of [["resuemee", ".wrd > summary"], ["details", ".zwk .zer-k[data-leise]"], ["satz", ".zwk .zer-satz"], ["kontext", ".zwk .zer-kontext"], ["aktion", ".zwk .zer-gesten > .zer-k:not([data-leise])"], ["tagWas", ".wrd-was"]]) {
    const e = document.querySelector(sel); if (!e) continue; const f = rgba(getComputedStyle(e).color), b = fond(e); const fg = f.slice(0, 3).map((v, i) => v * f[3] + b[i] * (1 - f[3]));
    const [l1, l2] = [lum(fg), lum(b)].sort((x, y) => y - x); kontrast[k] = +((l1 + 0.05) / (l2 + 0.05)).toFixed(2);
  }
  return { rem, kontrast, planTopRem: top("[data-anker=plan]"), karten: document.querySelectorAll(".zwk").length, zwilling, bergfeld: info("Bergfeld"), hafenkante: info("Hafenkante"), sw: document.scrollingElement.scrollWidth, iw: innerWidth, html };
});

// le saut « Baustellen ▾ » → Bergfeld : l'en-tête est-il sous ce qui colle ?
async function springen(page) {
  await page.evaluate(() => { const d = document.querySelector(".wm-inhalt"); if (d) d.open = true; });
  await page.waitForTimeout(300);
  await page.evaluate(() => { const b = [...document.querySelectorAll(".wm-inhalt-liste button")].find((x) => x.innerText.includes("Bergfeld")); if (b) b.click(); });
  await page.waitForTimeout(800);
  return page.evaluate(() => {
    const l = [...document.querySelectorAll(".wm-linie")].find((x) => x.innerText.includes("Bergfeld"));
    const name = l && l.querySelector(".wm-zl-name");
    const st = [...document.querySelectorAll(".wm-tage-leiste, .wm-kopfzeile")].filter((e) => { const s = getComputedStyle(e); return s.display !== "none" && s.position === "sticky"; });
    const unten = st.reduce((m, e) => Math.max(m, e.getBoundingClientRect().bottom), 0);
    const r = name ? name.getBoundingClientRect() : null;
    return { nameOben: r ? Math.round(r.top) : null, klebtBis: Math.round(unten), verdeckt: r ? r.top < unten - 1 : null };
  });
}

fs.mkdirSync(OUT, { recursive: true });
const zeilen = [];
const NUR_AUS = process.env.NUR_AUS === "1";
for (const breite of [1440, 390]) for (const dunkel of [false, true]) {
  const name = `plan-${breite}-${dunkel ? "sombre" : "clair"}`;
  if (NUR && !NUR.test(name)) continue;
  for (const an of NUR_AUS ? [false] : [false, true]) {
    const { ctx, page } = await oeffnen({ breite, dunkel, an });
    const tag = an ? "an" : "aus";
    if (!NUR_AUS) await page.screenshot({ path: path.join(OUT, `${name}-${tag}.png`) });
    if (!NUR_AUS) {   // la zone des cartes du Zwilling (au téléphone, elle est sous le pli) : amenée en haut, puis la vue
      await page.evaluate(() => { const a = document.querySelector("[data-anker='zwilling.plan-karten'], [data-anker='zwilling.plan-abdeckung']"); if (a) window.scrollTo(0, a.getBoundingClientRect().top + scrollY - 130); });
      await page.waitForTimeout(400);
      await page.screenshot({ path: path.join(OUT, `${name}-${tag}-karten.png`) });
      await page.evaluate(() => window.scrollTo(0, 0)); await page.waitForTimeout(300);
    }
    const mass = await messen(page);
    fs.writeFileSync(path.join(OUT, `.main-${name}-${tag}.html`), mass.html);
    let sprung = null;
    if (!NUR_AUS) {
      sprung = await springen(page);
      await page.screenshot({ path: path.join(OUT, `${name}-${tag}-bergfeld.png`) });
      if (an) {
        await page.evaluate(() => { const l = [...document.querySelectorAll(".wm-linie")].find((x) => x.innerText.includes("Bergfeld")); const d = l && l.querySelector(".wrd"); if (d) d.open = true; });
        await page.waitForTimeout(400);
        await page.screenshot({ path: path.join(OUT, `${name}-an-bergfeld-offen.png`) });
        mass.kontrastOffen = (await messen(page)).kontrast;
        await page.evaluate(() => { window.scrollTo(0, 0); for (const b of document.querySelectorAll("[data-anker$='-details']")) b.click(); });
        await page.waitForTimeout(400);
        if (!dunkel) await page.screenshot({ path: path.join(OUT, `${name}-an-details-offen.png`) });
      }
    }
    const { html, ...rest } = mass; void html;
    const z = { name, an, ...rest, sprung };
    zeilen.push(z);
    console.log(JSON.stringify(z));
    await ctx.close();
  }
}
fs.writeFileSync(path.join(OUT, NUR_AUS ? ".mesures-aus.json" : "mesures.json"), JSON.stringify({ wurzel: path.basename(WURZEL), fremd: [...new Set(fremd)], zeilen }, null, 1));
console.log("fremd", fremd.length);
await browser.close(); await server.close();
