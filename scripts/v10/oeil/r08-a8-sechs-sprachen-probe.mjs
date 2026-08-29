// ============================================================
//  V10 · R08 — A8 : LES SIX LANGUES. Rubrique A8 du dossier R08 exige
//  explicitement : « les motifs de refus de la porte traduits (le
//  sperrText existe en six langues, le prouver) ». La porte de l'entree
//  171 (n343) refuse un nom qui ne designe aucun salarie enregistre --
//  ce tick tape un tel nom dans la cellule "Name…" (gemeldet) du plan,
//  lit le toast d'erreur EXACT (`.toasts .toast`, jamais le body entier),
//  et le refait dans les cinq autres langues du selecteur global
//  (select.mbt-lang, App.jsx l.1617), meme mecanisme que K-0228 (R07-A8).
//
//  Le refus lui-meme (Wortlaut 171) est deja mesure et confirme par
//  K-0139..K-0145 -- ce tick ne rejoue PAS cette preuve, il verifie que
//  le MEME refus change de mot selon la langue.
//
//  LECTURE SEULE POUR LES DONNEES : le champ "Name…" est efface apres
//  chaque frappe, aucun bouton "planifier"/"anlegen" n'est touche,
//  aucune ligne fantome ne survit au tick. Le SEUL etat modifie est la
//  preference de langue de la session (app:ui), remise a "de" en bloc
//  finally quoi qu'il arrive (precedent K-0219/K-0228).
//
//  Connexion directe compte de role "einsatzleiter" (coffre DPAPI),
//  meme mecanisme que r08-porte-schicht-probe.mjs.
//
//  Usage : node scripts/v10/oeil/r08-a8-sechs-sprachen-probe.mjs
// ============================================================
import puppeteer from "puppeteer-core";
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { homedir } from "node:os";
import { chromePfad } from "../gemeinsam.mjs";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const COFFRE = join(homedir(), "JosanV10", "rollen-konten.credential.xml");
const MAIL = "p-rolle-einsatzleiter@josan-test.invalid";
const NOM_TEST = "P-R08-BAUSTELLE";
const NOM_INCONNU = "R08-A8-Unbekannt-Zzz";

function geheimnis() {
  const pw = execFileSync("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-Command", `
    $c = Import-Clixml '${COFFRE}'
    $b = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($c.Password)
    try { [Console]::Out.Write([Runtime.InteropServices.Marshal]::PtrToStringBSTR($b)) }
    finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($b) }`], { encoding: "utf8" }).trim();
  if (!pw) throw new Error("coffre des comptes de role vide — rejouer rollen-konten.mjs");
  return pw;
}

const warten = (ms) => new Promise((r) => setTimeout(r, ms));
const bild = (p, datei) => p.screenshot({ path: join(repo, datei), type: "jpeg", quality: 78 });
async function texte(p) { return p.evaluate(() => document.body.innerText); }

async function klickTexte(p, txt, { tag = "button, a, [role=button], [role=tab], li, div[onclick], summary, label" } = {}) {
  return p.evaluate((txt, tag) => {
    const els = [...document.querySelectorAll(tag)].filter((e) => {
      const t = (e.innerText || e.textContent || "").trim();
      return t && t.includes(txt);
    }).sort((a, b) => (a.innerText || "").length - (b.innerText || "").length);
    if (!els[0]) return false;
    els[0].scrollIntoView({ block: "center" }); els[0].click(); return true;
  }, txt, tag);
}

async function champNomEffacer(page) {
  await page.evaluate(() => {
    const inp = document.querySelector('#k2-detail input[list="k2-manames"]') || document.querySelector('input[list="k2-manames"]');
    if (!inp) return;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(inp, ""); inp.dispatchEvent(new Event("input", { bubbles: true }));
  });
}

async function champNomTaper(page, valeur) {
  for (const car of valeur) {
    await page.evaluate((car) => {
      const inp = document.querySelector('#k2-detail input[list="k2-manames"]') || document.querySelector('input[list="k2-manames"]');
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
      setter.call(inp, inp.value + car);
      inp.dispatchEvent(new Event("input", { bubbles: true }));
    }, car);
  }
}

async function toastLire(page) {
  return page.evaluate(() => {
    const els = [...document.querySelectorAll(".toasts .toast")];
    return els.length ? els[els.length - 1].textContent.trim() : null;
  });
}

// SOLL — traductions deja publiees par le catalogue (src/i18n.auto.js),
// verifiees ICI a l'ecran, jamais recopiees en aveugle du code.
const ATTENDU = {
  fr: { motif: "Aucun collaborateur de ce nom", verbe: "ne peut pas être planifié" },
  en: { motif: "No employee with this name", verbe: "cannot be planned" },
  tr: { motif: "Bu isimde çalışan yok", verbe: "planlanamaz" },
  pl: { motif: "Brak pracownika o tym nazwisku", verbe: "nie da się zaplanować" },
  ro: { motif: "Niciun angajat cu acest nume", verbe: "nu poate fi planificat" },
};
const DE_MOTIF = "Kein Mitarbeiter mit diesem Namen";
const DE_VERBE = "kann nicht eingeplant werden";

const pw = geheimnis();
const nav = await puppeteer.launch({
  executablePath: chromePfad(), headless: "new",
  args: ["--no-first-run", "--no-sandbox"], defaultViewport: { width: 1600, height: 1100 },
});

const rapport = { am: new Date().toISOString(), fehler: null, de_baseline: null, langues: {}, console: [], restaure_de: null };
let page = null;
try {
  const ctx = await nav.createBrowserContext();
  page = await ctx.newPage();
  page.on("console", (m) => { if (m.type() === "error") rapport.console.push(m.text().slice(0, 300)); });
  page.on("pageerror", (e) => rapport.console.push("PAGEERROR " + String(e).slice(0, 300)));

  await page.goto("https://josan-cockpit.de/", { waitUntil: "domcontentloaded" });
  await warten(2500);
  await page.focus("input[type=email]");
  await page.keyboard.sendCharacter(MAIL);
  await page.focus("input[type=password]");
  await page.keyboard.sendCharacter(pw);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());

  let dedans = false;
  for (let i = 0; i < 30 && !dedans; i++) {
    await warten(1000);
    dedans = await page.evaluate(() => document.body.innerText.includes("Mein Konto") && document.body.innerText.includes("Showroom"));
  }
  if (!dedans) throw new Error("connexion einsatzleiter : le menu ne s'est jamais rendu");

  await klickTexte(page, "PLANUNG");
  await warten(600);
  await klickTexte(page, "Wochenplan");
  await warten(1200);
  const t1 = await texte(page);
  if (!/Wochenplan|KW /.test(t1)) throw new Error("l'ecran Wochenplan ne s'est pas rendu");

  const okSearch = await page.evaluate((placeholderBit, valeur) => {
    const inp = [...document.querySelectorAll("input")].find((i) => (i.placeholder || "").includes(placeholderBit));
    if (!inp) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(inp, valeur);
    inp.dispatchEvent(new Event("input", { bubbles: true }));
    return true;
  }, "Suchen — Baustelle", NOM_TEST);
  if (!okSearch) throw new Error("champ de recherche introuvable");
  await warten(1200);

  const ouverte = await page.evaluate((nom) => {
    const cartes = [...document.querySelectorAll(".wm-card")].filter((c) => (c.innerText || "").includes(nom));
    const avecHeure = cartes.find((c) => /\d{1,2}:\d{2}\s*-\s*\d{1,2}:\d{2}/.test(c.innerText || ""));
    const cible = avecHeure || cartes[0];
    if (!cible) return false;
    cible.click(); return true;
  }, NOM_TEST);
  if (!ouverte) throw new Error("impossible d'ouvrir le detail de la Baustelle");
  await warten(1000);
  await bild(page, "r08-a8-a-detail-ouvert.jpeg");

  const dejaLigne = await page.evaluate(() => !!document.querySelector('input[list="k2-manames"]'));
  if (!dejaLigne) {
    await klickTexte(page, "+ Mitarbeiter");
    await warten(800);
  }
  const champNom = await page.evaluate(() => !!(document.querySelector('#k2-detail input[list="k2-manames"]') || document.querySelector('input[list="k2-manames"]')));
  if (!champNom) throw new Error("aucun champ de nom (k2-manames) trouve dans le detail");

  // ---------- BASELINE ALLEMANDE ----------
  await champNomEffacer(page);
  await champNomTaper(page, NOM_INCONNU);
  await warten(900);
  const toastDe = await toastLire(page);
  rapport.de_baseline = {
    toast: toastDe,
    contientMotif: !!toastDe && toastDe.includes(DE_MOTIF),
    contientVerbe: !!toastDe && toastDe.includes(DE_VERBE),
  };
  await bild(page, "r08-a8-b-toast-de.jpeg");
  if (!rapport.de_baseline.contientMotif || !rapport.de_baseline.contientVerbe)
    throw new Error("baseline allemande introuvable — toast lu : " + JSON.stringify(toastDe));
  await champNomEffacer(page);
  await warten(500);

  // ---------- CINQ LANGUES ----------
  for (const lg of ["fr", "en", "tr", "pl", "ro"]) {
    const bascule = await page.evaluate((lg) => {
      const sel = document.querySelector("select.mbt-lang");
      if (!sel) return false;
      const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
      setter.call(sel, lg);
      sel.dispatchEvent(new Event("change", { bubbles: true }));
      return true;
    }, lg);
    if (!bascule) throw new Error("select.mbt-lang introuvable pour basculer vers " + lg);
    await warten(900);

    await champNomEffacer(page);
    await champNomTaper(page, NOM_INCONNU);
    await warten(900);
    const toastLg = await toastLire(page);
    const att = ATTENDU[lg];
    const motifTraduit = !!toastLg && toastLg.includes(att.motif);
    const verbeTraduit = !!toastLg && toastLg.includes(att.verbe);
    const resteAllemand = !!toastLg && (toastLg.includes(DE_MOTIF) || toastLg.includes(DE_VERBE));
    rapport.langues[lg] = {
      toast: toastLg, motifTraduit, verbeTraduit, resteAllemandAuLieuDeTraduire: resteAllemand,
      vert: motifTraduit && verbeTraduit && !resteAllemand,
    };
    if (lg === "fr") await bild(page, "r08-a8-c-toast-fr.jpeg");
    await champNomEffacer(page);
    await warten(400);
  }
} catch (e) {
  rapport.fehler = String(e && e.message || e);
} finally {
  try {
    if (page) {
      await champNomEffacer(page).catch(() => {});
      await page.evaluate(() => {
        const sel = document.querySelector("select.mbt-lang");
        if (!sel) return;
        const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
        setter.call(sel, "de");
        sel.dispatchEvent(new Event("change", { bubbles: true }));
      });
      await warten(800);
      const revenu = await page.evaluate(() => document.querySelector("select.mbt-lang")?.value || null);
      rapport.restaure_de = revenu === "de";
    }
  } catch { /* meilleur effort de restauration, deja consigne */ }
  await nav.close();
}

const cible = join(repo, "docs", "AUTOPILOT", "V10", "R08-A8-SECHS-SPRACHEN.json");
writeFileSync(cible, JSON.stringify(rapport, null, 1), "utf8");
console.log(JSON.stringify(rapport, null, 1));
console.log("ecrit : " + cible);
