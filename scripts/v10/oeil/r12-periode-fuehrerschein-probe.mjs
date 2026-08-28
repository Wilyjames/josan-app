// ============================================================
//  V10 · R12 — LA DEUXIÈME PORTE DU WORTLAUT 170, REJOUÉE À L'ÉCRAN.
//
//  Le BAUJOURNAL du 28.08 (tick R12 mort avant de committer) a joué la
//  porte Zuordnung SOFORT (refus vert, Daniel Hebinger sans permis, sur
//  DA-AB 1350) et laissé EXPLICITEMENT comme reste : « les deux autres
//  portes n'ont pas été rejouées séparément […] une preuve d'écran sur
//  UNE porte […] reste moins qu'une preuve d'écran par porte ». Cette
//  sonde ferme la DEUXIÈME porte : « Neue Periode (von–bis) »
//  (periodeSpeichern, FuhrparkBereich.jsx l.438), qui appelle la MÊME
//  fsRefus que la porte SOFORT (l.440) — mais ne l'avait encore jamais
//  été observée en train de refuser, à l'écran, en production.
//
//  Geste : sélectionner Daniel Hebinger (sans permis au dossier) comme
//  « Fahrer für Periode » sur DA-AB 1350, cliquer « Periode speichern »,
//  lire le toast, et compter les écritures réseau non-GET déclenchées —
//  fsRefus rend AVANT tout appel à zuordnenPeriode : zéro écriture
//  attendue, exactement comme la porte SOFORT.
//
//  Usage : node scripts/v10/oeil/r12-periode-fuehrerschein-probe.mjs
// ============================================================
import puppeteer from "puppeteer-core";
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { homedir } from "node:os";
import process from "node:process";
import { chromePfad, klickText, wartenAufMenue } from "../gemeinsam.mjs";
import { ROLLEN } from "./rollen-konten.mjs";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const COFFRE = join(homedir(), "JosanV10", "rollen-konten.credential.xml");
const KENNZEICHEN = "DA-AB 1350";
const FAHRER_TEXTE = "Daniel Hebinger";

function geheimnis() {
  const pw = execFileSync("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-Command",
    "$c = Import-Clixml '" + COFFRE + "'; " +
    "$b = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($c.Password); " +
    "try { [Console]::Out.Write([Runtime.InteropServices.Marshal]::PtrToStringBSTR($b)) } " +
    "finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($b) }"], { encoding: "utf8" }).trim();
  if (!pw) throw new Error("coffre des comptes de role vide - rejouer rollen-konten.mjs");
  return pw;
}

const pw = geheimnis();
const master = ROLLEN.find((r) => r.drole === "master");
if (!master) throw new Error("compte de role 'master' introuvable");

const nav = await puppeteer.launch({
  executablePath: chromePfad(), headless: "new",
  args: ["--no-first-run", "--no-sandbox"], defaultViewport: { width: 1440, height: 1000 },
});

const rapport = { am: new Date().toISOString(), fehler: null };
const ecrituresNonGet = [];
try {
  const ctx = await nav.createBrowserContext();
  const page = await ctx.newPage();
  page.setDefaultNavigationTimeout(60000);
  page.on("request", (r) => {
    const m = r.method();
    if (m !== "GET" && m !== "OPTIONS" && /supabase\.co/.test(r.url())) ecrituresNonGet.push(`${m} ${r.url()}`);
  });
  const console_ = [];
  page.on("console", (m) => { if (m.type() === "error") console_.push(m.text().slice(0, 300)); });

  await page.goto("https://josan-cockpit.de/", { waitUntil: "domcontentloaded" });
  await new Promise((s) => setTimeout(s, 2500));
  await page.focus("input[type=email]");
  await page.keyboard.sendCharacter(master.mail);
  await page.focus("input[type=password]");
  await page.keyboard.sendCharacter(pw);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  let dedans = false;
  for (let i = 0; i < 25 && !dedans; i++) {
    await new Promise((s) => setTimeout(s, 900));
    dedans = await page.evaluate(() => !document.querySelector("input[type=password]"));
  }
  if (!dedans) throw new Error("la connexion master n'aboutit pas");
  await wartenAufMenue(page, 60);

  const surFuhrpark = await klickText(page, "Auto ↔ Mitarbeiter");
  if (!surFuhrpark) throw new Error("menu 'Auto ↔ Mitarbeiter' introuvable au menu");
  let vues = 0;
  for (let i = 0; i < 20 && vues === 0; i++) {
    await new Promise((s) => setTimeout(s, 700));
    vues = await page.evaluate(() => document.querySelectorAll(".kf-item").length);
  }
  rapport.cartesVuesApresAttente = vues;
  if (vues === 0) {
    rapport.diagnosticTitre = await page.evaluate(() => document.body.innerText.split("\n").map((s) => s.trim()).filter(Boolean).slice(0, 12));
  }

  // Avant écriture : combien de POST/PATCH/DELETE ont déjà eu lieu au
  // chargement de l'écran (bruit normal de lecture) — sert de repère,
  // pas de plafond : la sonde compte SEULEMENT ce qui suit le clic.
  const avant = ecrituresNonGet.length;

  const avantGeste = await page.evaluate((kennzeichen, fahrerTexte) => {
    const cartes = [...document.querySelectorAll(".kf-item")];
    const carte = cartes.find((c) => (c.querySelector(".kf-item-t")?.innerText || "").includes(kennzeichen));
    if (!carte) return { ok: false, motif: `carte véhicule '${kennzeichen}' introuvable (${cartes.length} carte(s) rendue(s))` };
    const ouvrir = [...carte.querySelectorAll("button.linkbtn")].find((b) => b.innerText.includes("Neue Periode"));
    if (!ouvrir) return { ok: false, motif: "bouton 'Neue Periode' introuvable sur cette carte" };
    ouvrir.scrollIntoView({ block: "center" });
    ouvrir.click();
    return { ok: true };
  }, KENNZEICHEN, FAHRER_TEXTE);
  if (!avantGeste.ok) throw new Error(avantGeste.motif);
  await new Promise((s) => setTimeout(s, 500));

  const selection = await page.evaluate((kennzeichen, fahrerTexte) => {
    const cartes = [...document.querySelectorAll(".kf-item")];
    const carte = cartes.find((c) => (c.querySelector(".kf-item-t")?.innerText || "").includes(kennzeichen));
    const sel = carte && carte.querySelector(".fp-periode-form select.inp");
    if (!sel) return { ok: false, motif: "select 'Fahrer für Periode' introuvable (le formulaire s'est-il ouvert ?)" };
    const opt = [...sel.options].find((o) => o.text.includes(fahrerTexte));
    if (!opt) return { ok: false, motif: `option contenant '${fahrerTexte}' introuvable`, options: [...sel.options].map((o) => o.text).slice(0, 10) };
    sel.value = opt.value;
    sel.dispatchEvent(new Event("change", { bubbles: true }));
    return { ok: true, optionTexte: opt.text };
  }, KENNZEICHEN, FAHRER_TEXTE);
  if (!selection.ok) throw new Error(selection.motif + (selection.options ? " · options vues: " + selection.options.join(" | ") : ""));
  rapport.optionSelectionnee = selection.optionTexte;
  await new Promise((s) => setTimeout(s, 300));

  const geste = await page.evaluate((kennzeichen) => {
    const cartes = [...document.querySelectorAll(".kf-item")];
    const carte = cartes.find((c) => (c.querySelector(".kf-item-t")?.innerText || "").includes(kennzeichen));
    const btn = carte && [...carte.querySelectorAll("button.btn-mini.gruen")].find((b) => b.innerText.includes("Periode speichern"));
    if (!btn) return { ok: false, motif: "bouton 'Periode speichern' introuvable" };
    btn.click();
    return { ok: true };
  }, KENNZEICHEN);
  if (!geste.ok) throw new Error(geste.motif);
  await new Promise((s) => setTimeout(s, 1500));

  const toastTexte = await page.evaluate(() => {
    const t = document.querySelector(".toast, [class*=toast]");
    return t ? t.innerText.trim() : null;
  });
  await page.screenshot({ path: join(repo, "l216-A-periode-refus-daniel-hebinger.jpeg"), type: "jpeg", quality: 85 });

  rapport.toast = toastTexte;
  rapport.ecrituresNonGetApresGeste = ecrituresNonGet.slice(avant);
  rapport.erreursConsole = console_.slice(0, 20);
  rapport.verdict = toastTexte && /Führerschein|permis/i.test(toastTexte) && rapport.ecrituresNonGetApresGeste.length === 0
    ? "VERT — refus au toast, aucune écriture déclenchée"
    : "ROUGE — voir toast et écritures";
} catch (e) {
  rapport.fehler = String(e && e.message || e);
} finally {
  await nav.close();
}

const cible = join(repo, "docs", "AUTOPILOT", "V10", "R12-PERIODE-FUEHRERSCHEIN-PROBE.json");
writeFileSync(cible, JSON.stringify(rapport, null, 1), "utf8");
console.log(JSON.stringify(rapport, null, 1));
