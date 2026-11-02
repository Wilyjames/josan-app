// ============================================================
//  WORTLAUT 484 (08.10.2026) — L'INVENTAIRE DE LA DÉMO, ÉCRAN PAR ÉCRAN.
//  « les donnèes demo doivent expliquer tt l app ».
//
//  Même parcours que `abdeckung-455-live.mjs` (harnais `?dev=dispo`, chaque
//  tuile de « Profil wählen », chaque entrée du menu, 1280 x 900, puis
//  `?dev=ma&mid=<id>` et les onglets du Mitarbeiter), mais ce qu'il relève
//  n'est pas « l'écran a-t-il du texte » : c'est « l'écran montre-t-il un CAS ».
//  Par écran : la longueur du texte hors titre, les PHRASES DE SOL VIDE qu'il
//  affiche (« Noch kein… », « Keine … vorhanden », « nicht gemessen »,
//  « nicht gelesen », « Für diesen Horizont steht nichts an »), et un verdict :
//  REMPLI, PARTIEL (un cas et au moins un sol vide), VIDE (rien que des sols
//  vides ou presque pas de texte), BLOQUE ou ERREUR. Par profil, à l'arrivée :
//  le compte de la cloche, les sept dimensions de la Lage (chiffre ou « nicht
//  gemessen ») et les piles des dossiers ; et le débordement horizontal de
//  chaque écran (`scrollWidth > clientWidth`).
//
//  AUCUN NOM DE PERSONNE n'entre dans le relevé : les phrases de sol vide sont
//  des textes de l'app, et le Mitarbeiter est lu dans le fichier de démo.
//
//  Usage : node scripts/v10/demo-484-inventar.mjs [--base http://localhost:5259]
//          [--out docs/AUTOPILOT/DEMO-484/vorher.json] [--profil Administrator]
// ============================================================
import puppeteer from "puppeteer-core";
import { writeFileSync, mkdirSync, readFileSync } from "node:fs";
import { dirname } from "node:path";
import { nimmWennFrei, gib } from "./moteur/schleuse.mjs";

const arg = (n, d) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : d; };
const BASE = arg("--base", "http://localhost:5259");
const OUT = arg("--out", "docs/AUTOPILOT/DEMO-484/vorher.json");
const NUR = arg("--profil", null);
// Reprise après une pause imposée (la suite complète d une autre chaîne) : on
// repart de la tuile n, les précédentes sont déjà relevées dans un autre fichier.
const VON = Number(arg("--von", 0)) || 0;
const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const LADEN = /Wird geladen|Chargement|Loading/;
const LEER_GRENZE = 60;
// Les phrases par lesquelles l'app dit qu'elle n'a rien à montrer.
const SOL = /(Noch (?:kein|keine|nichts)[^.!?·]{0,60}|Keine[rsn]? [A-ZÄÖÜ][^.!?·]{0,50}?(?:vorhanden|erfasst|gefunden|offen|angelegt|hinterlegt|eingegangen|gespeichert|da|geplant|zugeordnet|bekannt)\b|Kein[e]? Einträge?[^.!?·]{0,30}|Nichts (?:zu|offen|vorhanden|anstehend)[^.!?·]{0,40}|nicht gemessen|nicht gelesen|steht nichts an|Liste ist leer|ist leer)/g;

const MOI = `demo-484-inventar-${process.pid}`;
const j = await nimmWennFrei("CHROME", MOI, { maxWartenMs: 30 * 60000 });
if (!j.genommen) { console.error("Écluse CHROME non obtenue : " + (j.grund || "occupée")); process.exit(2); }
process.on("exit", () => gib("CHROME", MOI, j.marke));

const browser = await puppeteer.launch({
  executablePath: CHROME, headless: true,
  args: ["--no-sandbox", "--disable-gpu", "--disable-extensions", "--js-flags=--max-old-space-size=512"],
  defaultViewport: { width: 1280, height: 900 },
});
const page = await browser.newPage();
let fehler = [];
page.on("console", (m) => { if (m.type() === "error") fehler.push(m.text().slice(0, 300)); });
page.on("pageerror", (e) => fehler.push("pageerror: " + String(e.message || e).slice(0, 300)));
const warte = (ms) => new Promise((r) => setTimeout(r, ms));

async function lesen(sel) {
  return page.evaluate((sel, solQuelle) => {
    const c = document.querySelector(sel);
    if (!c) return { da: false, text: "", titel: "", sole: [], ueber: false };
    // Les <details> fermés comptent : leur texte est dans le DOM sans être lu.
    const k = c.cloneNode(true);
    k.querySelectorAll("style,script,noscript").forEach((e) => e.remove());
    const h = k.querySelector("h1,h2,.ph-title,.page-title");
    const titel = h ? h.textContent.trim().slice(0, 80) : "";
    const text = k.textContent.replace(/\s+/g, " ").trim();
    const re = new RegExp(solQuelle, "g");
    const sole = [...new Set((text.match(re) || []).map((s) => s.trim().slice(0, 70)))];
    const ueber = document.documentElement.scrollWidth > document.documentElement.clientWidth + 2
      || c.scrollWidth > c.clientWidth + 2;
    return { da: true, text, titel, sole, ueber };
  }, sel, SOL.source);
}

async function bereit(sel, sekunden = 15) {
  const t0 = Date.now();
  let i = await lesen(sel);
  while (Date.now() - t0 < sekunden * 1000) {
    if (i.da && !LADEN.test(i.text.slice(0, 400)) && i.text.length > 0) return { i, laedt: false };
    await warte(400);
    i = await lesen(sel);
  }
  return { i, laedt: i.da ? LADEN.test(i.text.slice(0, 400)) : true };
}

function urteil(r) {
  if (r.laedt) return "BLOQUE";
  if (r.erreurs.some((e) => /pageerror|Uncaught|Cannot read|is not a function|Minified React/.test(e))) return "ERREUR";
  const rest = r.texteHorsTitre - r.sole.reduce((s, x) => s + x.length, 0);
  if (r.texteHorsTitre < LEER_GRENZE || (r.sole.length && rest < 120)) return "VIDE";
  if (r.sole.length) return "PARTIEL";
  return "REMPLI";
}

async function ankunft() {
  return page.evaluate(() => {
    const t = (e) => (e ? e.textContent.replace(/\s+/g, " ").trim() : "");
    const glocke = t(document.querySelector(".nbell-badge")) || "0";
    const dims = [...document.querySelectorAll('[data-anker="lage.dimension"]')].map((d) => ({
      wort: t(d.querySelector(".lage-dim-wort")),
      zahl: d.querySelector('[data-anker="lage.dimension.zahl"]') ? t(d.querySelector('[data-anker="lage.dimension.zahl"]')) : "nicht gemessen",
    }));
    const dossiers = [...document.querySelectorAll('[data-anker="lage.dossiers.oeffnen"]')].map((b) => ({
      stapel: b.getAttribute("data-stapel"), zahl: t(b.querySelector(".lage-dossier-zahl")) }));
    return { glocke, dims, dossiers };
  });
}

const ergebnis = { erzeugtAm: new Date().toISOString(), quelle: "scripts/v10/demo-484-inventar.mjs", klausel: 484,
  base: BASE, fenster: "1280x900", profile: [], zeilen: [], mitarbeiter: [] };

async function tuilen() {
  await page.goto(BASE + "/?dev=dispo", { waitUntil: "domcontentloaded", timeout: 90000 });
  await page.waitForSelector(".pw-tile, .side-wechsel", { timeout: 120000 }).catch(() => {});
  if (!(await page.$(".pw-tile"))) {
    const k = await page.$(".side-wechsel");
    if (k) { await k.evaluate((e) => e.click()); await page.waitForSelector(".pw-tile", { timeout: 20000 }).catch(() => {}); }
  }
  return page.$$eval(".pw-tile .pw-role", (a) => a.map((e) => e.textContent.trim()));
}

const kacheln = await tuilen();
console.log("tuiles:", kacheln.length);
for (let ki = 0; ki < kacheln.length; ki++) {
  const name = kacheln[ki];
  if (NUR && name !== NUR) continue;
  if (ki < VON) continue;
  if (ki > VON || NUR) await tuilen();
  const tiles = await page.$$(".pw-tile");
  if (!tiles[ki]) { ergebnis.profile.push({ profil: name, verdict: "TUILE_ABSENTE" }); continue; }
  fehler = [];
  await tiles[ki].evaluate((e) => e.click());
  await page.waitForSelector("[data-view]", { timeout: 30000 }).catch(() => {});
  await bereit(".content", 20);
  await warte(4000); // les semis de la démo et les lectures de la Lage
  const an = await ankunft();
  const eintraege = await page.$$eval(".side-grp-items [data-view]", (a) => a.map((e) => ({ id: e.getAttribute("data-view"), label: (e.getAttribute("aria-label") || e.textContent).replace(/\s+/g, " ").trim().slice(0, 50) })));
  ergebnis.profile.push({ profil: name, eintraege: eintraege.length, ...an });
  console.log(`\n== ${name} : ${eintraege.length} entrées · cloche ${an.glocke} · Lage ${an.dims.map((d) => d.zahl).join("/")} · dossiers ${an.dossiers.map((d) => d.zahl).join("/")}`);
  for (const e of eintraege) {
    fehler = [];
    const ok = await page.evaluate((id) => { const b = document.querySelector(`.side-grp-items [data-view="${id}"]`); if (!b) return false; b.click(); return true; }, e.id);
    await warte(300);
    const b = await bereit(".content", 8);
    await warte(900);
    const i = await lesen(".content");
    const r = { profil: name, entree: e.label, vue: e.id, clic: ok, adresse: page.url().replace(BASE, ""),
      texteHorsTitre: i.text.replace(i.titel, "").trim().length, sole: i.sole, ueber: i.ueber, laedt: b.laedt,
      erreurs: [...new Set(fehler)].slice(0, 4) };
    r.verdict = urteil(r);
    ergebnis.zeilen.push(r);
    console.log(`  ${r.verdict.padEnd(8)} ${e.id.padEnd(18)} ${String(r.texteHorsTitre).padStart(6)} ${r.ueber ? "DEBORDE " : ""}${r.sole.slice(0, 3).join(" | ")}`);
  }
}

// Le Mitarbeiter de la démo, lu dans le fichier (aucun nom dans ce script).
const demoMid = (() => { try { const m = readFileSync("src/lib/demoData.js", "utf8").match(/mitarbeiter:\[[\s\S]*?id:"([^"]+)"/); return m ? m[1] : ""; } catch { return ""; } })();
if (!NUR) {
  fehler = [];
  await page.goto(BASE + "/?dev=ma&mid=" + encodeURIComponent(demoMid), { waitUntil: "domcontentloaded", timeout: 90000 });
  await page.waitForSelector('[data-anker="ma-tabbar"], .content', { timeout: 60000 }).catch(() => {});
  await warte(4000);
  const glocke = await page.evaluate(() => { const e = document.querySelector(".nbell-badge"); return e ? e.textContent.trim() : "0"; });
  const tabs = await page.evaluate(() => [...document.querySelectorAll('[data-anker^="ma-tab-"]')]
    .map((b, i) => ({ i, label: b.textContent.replace(/\s+/g, " ").trim().slice(0, 40), tab: b.getAttribute("data-anker") })));
  ergebnis.mitarbeiterGlocke = glocke;
  console.log(`\n== Mitarbeiter : ${tabs.length} onglets · cloche ${glocke}`);
  for (const t of tabs) {
    fehler = [];
    await page.evaluate((i) => { const c = [...document.querySelectorAll('[data-anker^="ma-tab-"]')]; c[i] && c[i].click(); }, t.i);
    await warte(300);
    const b = await bereit(".macontent, .content", 8);
    await warte(900);
    const i = await lesen(".macontent, .content");
    const r = { onglet: t.label, ancre: t.tab, texteHorsTitre: i.text.length, sole: i.sole, ueber: i.ueber, laedt: b.laedt,
      erreurs: [...new Set(fehler)].slice(0, 4) };
    r.verdict = urteil(r);
    ergebnis.mitarbeiter.push(r);
    console.log(`  ${r.verdict.padEnd(8)} ${t.tab.padEnd(18)} ${String(r.texteHorsTitre).padStart(6)} ${r.ueber ? "DEBORDE " : ""}${r.sole.slice(0, 3).join(" | ")}`);
  }
}

const summe = {};
for (const z of [...ergebnis.zeilen, ...ergebnis.mitarbeiter]) summe[z.verdict] = (summe[z.verdict] || 0) + 1;
ergebnis.summe = { ecrans: ergebnis.zeilen.length, onglets: ergebnis.mitarbeiter.length,
  debordements: [...ergebnis.zeilen, ...ergebnis.mitarbeiter].filter((z) => z.ueber).length, ...summe };
mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, JSON.stringify(ergebnis, null, 1) + "\n");
console.log("\nSUMME", JSON.stringify(ergebnis.summe));
await browser.close();
