// ============================================================
//  WORTLAUT 455 (08.10.2026) — LE TEST EN TEMPS RÉEL DE CHAQUE ÉCRAN.
//  « teste en temps reel » : l'app locale (Vite, harnais `?dev=dispo`), chaque
//  tuile de « Profil wählen », et pour chaque profil chaque entrée du menu de
//  gauche, à 1280 x 900. Puis `?dev=ma&mid=<id>` et les onglets du Mitarbeiter.
//
//  Ce qu'il note par écran : l'adresse atteinte, si `.content` rend du texte
//  au-delà du titre, s'il reste sur « Wird geladen » plus de 15 s, les erreurs
//  de la console, et le sol vide. Le relevé se lit sur `.content`, jamais sur
//  le corps (le menu vient d'abord dans le DOM).
//
//  Usage : node scripts/v10/abdeckung-455-live.mjs [--base http://localhost:5237]
//          [--out docs/AUTOPILOT/ABDECKUNG-455/SCHIRME-LIVE.json] [--profil master]
// ============================================================
import puppeteer from "puppeteer-core";
import { writeFileSync, mkdirSync, readFileSync } from "node:fs";
import { dirname } from "node:path";
import { nimmWennFrei, gib } from "./moteur/schleuse.mjs";

const arg = (n, d) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : d; };
const BASE = arg("--base", "http://localhost:5237");
const OUT = arg("--out", "docs/AUTOPILOT/ABDECKUNG-455/SCHIRME-LIVE.json");
const NUR = arg("--profil", null);
const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const LADEN = /Wird geladen|Chargement|Loading|Yükleniyor|Wczytywanie|Se încarcă/;
const LEER_GRENZE = 60; // caractères de texte au-delà du titre

// UN SEUL CHROME À LA FOIS (banc v10.ecluse-navigateur) : la prise avant le
// lancement, le rendu à la sortie du processus, quoi qu il arrive.
const MOI = `abdeckung-455-live-${process.pid}`;
const j = await nimmWennFrei("CHROME", MOI, { maxWartenMs: 20 * 60000 });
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

async function inhalt(sel = ".content") {
  return page.evaluate((sel) => {
    const c = document.querySelector(sel);
    if (!c) return { da: false, text: "", titel: "" };
    const k = c.cloneNode(true);
    k.querySelectorAll("style,script,noscript").forEach((e) => e.remove());
    const h = k.querySelector("h1,h2,.ph-title,.page-title");
    const titel = h ? h.textContent.trim().slice(0, 80) : "";
    const text = k.textContent.replace(/\s+/g, " ").trim();
    return { da: true, text, titel };
  }, sel);
}

async function bereit(sekunden = 15, sel = ".content") {
  const t0 = Date.now();
  let i = await inhalt(sel);
  while (Date.now() - t0 < sekunden * 1000) {
    if (i.da && !LADEN.test(i.text.slice(0, 400)) && i.text.length > 0) return { i, s: (Date.now() - t0) / 1000, laedt: false };
    await warte(400);
    i = await inhalt(sel);
  }
  return { i, s: sekunden, laedt: i.da ? LADEN.test(i.text.slice(0, 400)) : true };
}

function urteil(r) {
  const fatal = r.erreurs.some((e) => /pageerror|Uncaught|is not defined|Cannot read|is not a function|Minified React error|The above error/.test(e));
  if (r.laedt) return "BLOQUE_WIRD_GELADEN";
  if (r.grenzfehler) return "ERREUR_ECRAN";
  if (fatal) return "ERREUR_CONSOLE";
  if (r.texteHorsTitre < LEER_GRENZE) return "SOL_VIDE";
  return "CONTENU";
}

async function oeffne(url) {
  await page.goto(url, { waitUntil: "domcontentloaded", timeout: 90000 });
}

const ergebnis = { erzeugtAm: new Date().toISOString(), quelle: "scripts/v10/abdeckung-455-live.mjs", klausel: 455, base: BASE, fenster: "1280x900", profile: [], zeilen: [], mitarbeiter: [] };

// 1. Profil wählen : les tuiles
await oeffne(BASE + "/?dev=dispo");
await page.waitForSelector(".pw-tile, .side-grp-items, .content", { timeout: 120000 });
await warte(1500);
let kacheln = await page.$$eval(".pw-tile .pw-role", (a) => a.map((e) => e.textContent.trim()));
ergebnis.profilwahl = { tuiles: kacheln.length, vue: kacheln.length > 0 };
if (!kacheln.length) {
  // Sans écran de choix : passer par le menu « Profil wechseln » si présent.
  const k = await page.$(".side-wechsel");
  if (k) { await k.evaluate((e) => e.click()); await page.waitForSelector(".pw-tile", { timeout: 20000 }).catch(() => {}); }
  kacheln = await page.$$eval(".pw-tile .pw-role", (a) => a.map((e) => e.textContent.trim()));
  ergebnis.profilwahl = { tuiles: kacheln.length, vue: kacheln.length > 0, par: "Profil wechseln" };
}
console.log("tuiles:", kacheln.length, kacheln.join(" | "));

for (let ki = 0; ki < kacheln.length; ki++) {
  const name = kacheln[ki];
  if (NUR && name !== NUR) continue;
  await oeffne(BASE + "/?dev=dispo");
  await page.waitForSelector(".pw-tile, .side-wechsel", { timeout: 60000 }).catch(() => {});
  if (!(await page.$(".pw-tile"))) {
    const k = await page.$(".side-wechsel");
    if (k) { await k.evaluate((e) => e.click()); await page.waitForSelector(".pw-tile", { timeout: 20000 }).catch(() => {}); }
  }
  const tiles = await page.$$(".pw-tile");
  if (!tiles[ki]) { ergebnis.profile.push({ profil: name, verdict: "TUILE_ABSENTE" }); continue; }
  fehler = [];
  await tiles[ki].evaluate((e) => e.click());
  await page.waitForSelector("[data-view]", { timeout: 30000 }).catch(() => {});
  const start = await bereit(20);
  const eintraege = await page.$$eval(".side-grp-items [data-view]", (a) => a.map((e) => ({ id: e.getAttribute("data-view"), label: (e.getAttribute("aria-label") || e.textContent).trim() })));
  ergebnis.profile.push({ profil: name, start: page.url().replace(BASE, ""), eintraege: eintraege.length, startFehler: fehler.slice(0, 5) });
  console.log(`\n== ${name} : ${eintraege.length} entrées, arrivée ${page.url().replace(BASE, "")}`);
  for (const e of eintraege) {
    fehler = [];
    const ok = await page.evaluate((id) => { const b = document.querySelector(`.side-grp-items [data-view="${id}"]`); if (!b) return false; b.click(); return true; }, e.id);
    await warte(300);
    const b = await bereit(15);
    await warte(600); // laisse les effets parler à la console
    const i = await inhalt();
    const grenz = /Dieser Bereich konnte nicht geladen werden|Etwas ist schiefgelaufen|Fehler beim Laden des Moduls|Something went wrong/.test(i.text.slice(0, 600));
    const rest = i.text.replace(i.titel, "").trim();
    const r = {
      profil: name, entree: e.label, vue: e.id, clic: ok,
      adresse: page.url().replace(BASE, ""),
      titre: i.titel, texteHorsTitre: rest.length, laedt: b.laedt, secondes: Math.round(b.s * 10) / 10,
      grenzfehler: grenz, erreurs: [...new Set(fehler)].slice(0, 6),
    };
    r.verdict = urteil(r);
    ergebnis.zeilen.push(r);
    console.log(`  ${r.verdict.padEnd(20)} ${e.id.padEnd(16)} ${r.adresse.padEnd(28)} ${r.texteHorsTitre} ${r.erreurs.length ? "ERR " + r.erreurs[0].slice(0, 90) : ""}`);
  }
}

// 2. Le Mitarbeiter : ?dev=ma&mid=<id>
// Le premier Mitarbeiter des données de démo, lu dans le fichier : aucun nom
// de personne n'est écrit dans ce script (captures-masquage).
const demoMid = (() => { try { const m = readFileSync("src/lib/demoData.js", "utf8").match(/mitarbeiter:\[[\s\S]*?id:"([^"]+)"/); return m ? m[1] : ""; } catch { return ""; } })();
const mids = [arg("--mid", demoMid)];
for (const m of mids) {
  fehler = [];
  await oeffne(BASE + "/?dev=ma" + (m ? "&mid=" + encodeURIComponent(m) : ""));
  await page.waitForSelector('[data-anker="ma-tabbar"], .content', { timeout: 60000 }).catch(() => {});
  await warte(2500);
  const tabs = await page.evaluate(() => {
    const cand = [...document.querySelectorAll('[data-anker^="ma-tab-"]')];
    return cand.map((b, i) => ({ i, label: b.textContent.replace(/\s+/g, " ").trim().slice(0, 40), tab: b.getAttribute("data-anker") }));
  });
  console.log(`\n== Mitarbeiter (démo) : ${tabs.length} onglets`);
  for (const t of tabs) {
    fehler = [];
    await page.evaluate((i) => { const cand = [...document.querySelectorAll('[data-anker^="ma-tab-"]')]; cand[i] && cand[i].click(); }, t.i);
    await warte(300);
    const b = await bereit(15, ".macontent");
    await warte(600);
    const txt = await page.evaluate(() => {
      const c = document.querySelector(".macontent, .content, #root");
      if (!c) return "";
      const k = c.cloneNode(true); k.querySelectorAll("style,script,noscript,.tabbar").forEach((e) => e.remove());
      return k.textContent.replace(/\s+/g, " ").trim();
    });
    const r = { mid: m ? "demo" : "(défaut)", onglet: t.label, ancre: t.tab, adresse: page.url().replace(BASE, "").replace(/mid=[^&]*/, "mid=<demo>"), texte: txt.length, laedt: b.laedt, erreurs: [...new Set(fehler)].slice(0, 6) };
    r.verdict = r.laedt ? "BLOQUE_WIRD_GELADEN" : r.erreurs.some((e) => /pageerror|Uncaught|Cannot read|is not a function|Minified React/.test(e)) ? "ERREUR_CONSOLE" : txt.length < LEER_GRENZE ? "SOL_VIDE" : "CONTENU";
    ergebnis.mitarbeiter.push(r);
    console.log(`  ${r.verdict.padEnd(20)} ${t.label.padEnd(20)} ${r.texte} ${r.erreurs.length ? "ERR " + r.erreurs[0].slice(0, 90) : ""}`);
  }
}

const summe = {};
for (const z of ergebnis.zeilen) summe[z.verdict] = (summe[z.verdict] || 0) + 1;
ergebnis.summe = { ecrans: ergebnis.zeilen.length, ...summe, profils: ergebnis.profile.length, ongletsMitarbeiter: ergebnis.mitarbeiter.length };
mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, JSON.stringify(ergebnis, null, 1) + "\n");
console.log("\nSUMME", JSON.stringify(ergebnis.summe));
await browser.close();
