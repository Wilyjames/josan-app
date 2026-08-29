// ============================================================
//  V10 · R07 — A8 : LES SIX LANGUES. Les motifs de blocage (« fehlt »,
//  « abgelaufen », deja retraduits pour n334 — le garder), les titres de
//  section (WER IST NICHT PLANBAR, LAEUFT DEMNAECHST AB, DOKUMENTTYPEN —
//  REGISTER) doivent changer de mot dans les SIX langues du selecteur
//  global (select.mbt-lang, App.jsx l.1617) — jamais rester en allemand,
//  jamais fuir une cle brute non traduite.
//
//  LECTURE SEULE POUR L'APPLICATION : aucun document, aucun type, aucun
//  Mitarbeiter touche. Le SEUL etat modifie est la preference de langue
//  de la session (app:ui, persistee via spiegelSchreiben — precedent
//  deja mesure et restaure par K-0219 sur ce meme mecanisme) : remise a
//  "de" en fin de sonde, quoi qu'il arrive (bloc finally).
//
//  CONTOURNEMENT ASSUME (K-0130, meme mecanisme que K-0142/K-0151/K-0166/
//  K-0176/K-0199/K-0215) : connexion directe (compte de role "master",
//  coffre DPAPI) dans un contexte EPHEMERE.
//
//  Usage : node scripts/v10/oeil/r07-a8-sechs-sprachen-probe.mjs
// ============================================================
import puppeteer from "puppeteer-core";
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { homedir } from "node:os";
import process from "node:process";
import { chromePfad } from "../gemeinsam.mjs";
import { ROLLEN } from "./rollen-konten.mjs";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const COFFRE = join(homedir(), "JosanV10", "rollen-konten.credential.xml");

function geheimnis() {
  const pw = execFileSync("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-Command",
    "$c = Import-Clixml '" + COFFRE + "'; " +
    "$b = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($c.Password); " +
    "try { [Console]::Out.Write([Runtime.InteropServices.Marshal]::PtrToStringBSTR($b)) } " +
    "finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($b) }"], { encoding: "utf8" }).trim();
  if (!pw) throw new Error("coffre des comptes de role vide - rejouer rollen-konten.mjs");
  return pw;
}

async function stabil(page, { maxS = 30, minMs = 800 } = {}) {
  await new Promise((r) => setTimeout(r, minMs));
  let avant = -1, calme = 0;
  for (let i = 0; i < maxS && calme < 2; i++) {
    const n = await page.evaluate(() => document.body.innerText.length).catch(() => -1);
    calme = (n === avant && n > 0) ? calme + 1 : 0;
    avant = n;
    if (calme < 2) await new Promise((r) => setTimeout(r, 1000));
  }
  return { laenge: avant, ruhig: calme >= 2 };
}

async function anmelden(page, mail, pw) {
  await page.goto("https://josan-cockpit.de/", { waitUntil: "domcontentloaded", timeout: 60000 });
  await new Promise((s) => setTimeout(s, 2500));
  await page.focus("input[type=email]");
  await page.keyboard.sendCharacter(mail);
  await page.focus("input[type=password]");
  await page.keyboard.sendCharacter(pw);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  let dedans = false;
  for (let i = 0; i < 25 && !dedans; i++) {
    await new Promise((s) => setTimeout(s, 900));
    dedans = await page.evaluate(() => !document.querySelector("input[type=password]"));
  }
  if (!dedans) throw new Error("la connexion n'aboutit pas");
  for (let i = 0; i < 60; i++) {
    const a = await page.evaluate(() => document.body.innerText.includes("Mein Konto"));
    if (a) break;
    await new Promise((s) => setTimeout(s, 1000));
  }
}

// SOLL — traductions deja publiees par le catalogue (src/i18n.auto.js),
// verifiees ICI a l'ecran, jamais recopiees en aveugle du code.
const ATTENDU = {
  fr: { titrePlanbar: "QUI NE PEUT PAS ÊTRE PLANIFIÉ", titreAb: "EXPIRE BIENTÔT", titreTypen: "TYPES DE DOCUMENTS — REGISTRES" },
  en: { titrePlanbar: "WHO CAN'T BE PLANNED", titreAb: "EXPIRES SOON", titreTypen: "DOCUMENT TYPES — REGISTERS" },
  tr: { titrePlanbar: "KİMLER PLANLANAMAZ", titreAb: "YAKINDA SÜRESİ BİTECEK", titreTypen: "BELGE TÜRLERİ — KAYITLAR" },
  pl: { titrePlanbar: "KOGO NIE DA SIĘ PLANOWAĆ", titreAb: "WKRÓTCE WYGASA", titreTypen: "RODZAJE DOKUMENTÓW – REJESTRY" },
  ro: { titrePlanbar: "CINE NU POATE FI PLANIFICAT", titreAb: "EXPIRĂ ÎN CURÂND", titreTypen: "TIPURI DE DOCUMENTE — REGISTRE" },
};

function lireEcran(page) {
  return page.evaluate(() => {
    const secTitre = (motDe) => {
      const el = [...document.querySelectorAll(".sec-t")].find((e) => (e.textContent || "").length > 0);
      return el ? el.textContent.trim() : null;
    };
    const titres = [...document.querySelectorAll(".sec-t")].map((e) => e.textContent.trim());
    const gesperrtSec = [...document.querySelectorAll(".sec")].find((s) => /planbar|planifi|planned|planlanamaz|planowa|planificat/i.test(s.querySelector(".sec-t")?.textContent || ""));
    const premierMotif = gesperrtSec ? (gesperrtSec.querySelector(".kf-item-g")?.textContent || "").trim() : null;
    return { titres, premierMotif, langSelect: document.querySelector("select.mbt-lang")?.value || null };
  });
}

const pw = geheimnis();
const master = ROLLEN.find((r) => r.drole === "master");
if (!master) throw new Error("compte de role 'master' introuvable");

const nav = await puppeteer.launch({
  executablePath: chromePfad(), headless: "new",
  args: ["--no-first-run", "--no-sandbox"], defaultViewport: { width: 1440, height: 1000 },
});

const rapport = { am: new Date().toISOString(), fehler: null, langues: {}, console: [], restaure_de: null };
let page = null;
try {
  const ctx = await nav.createBrowserContext();
  page = await ctx.newPage();
  page.on("console", (m) => { if (m.type() === "error") rapport.console.push(m.text().slice(0, 300)); });
  page.on("pageerror", (e) => rapport.console.push("PAGEERROR " + String(e).slice(0, 300)));

  await anmelden(page, master.mail, pw);

  const okNav = await page.evaluate(() => {
    const els = [...document.querySelectorAll("button,a,li,div,span")];
    const cible = els.find((e) => (e.innerText || "").trim() === "Dokumente & Scheine");
    if (!cible) return false;
    cible.click();
    return true;
  });
  if (!okNav) throw new Error("onglet 'Dokumente & Scheine' introuvable au menu");
  await stabil(page);

  const avant = await lireEcran(page);
  rapport.langues.de_baseline = avant;
  if (!/WER IST NICHT PLANBAR/.test(avant.titres.join(" | ")))
    throw new Error("baseline allemande introuvable (WER IST NICHT PLANBAR absent) — titres lus: " + JSON.stringify(avant.titres));
  await page.screenshot({ path: join(repo, "r07-a8-de-baseline.jpeg"), type: "jpeg", quality: 70 });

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
    await stabil(page, { maxS: 15 });
    const lu = await lireEcran(page);
    const att = ATTENDU[lg];
    const titrePlanbarVu = lu.titres.some((t) => t.includes(att.titrePlanbar));
    const titreAbVu = lu.titres.some((t) => t.includes(att.titreAb));
    const titreTypenVu = lu.titres.some((t) => t.includes(att.titreTypen));
    const encoreAllemand = lu.titres.some((t) => t.includes("WER IST NICHT PLANBAR") || t.includes("LÄUFT DEMNÄCHST AB") || t.includes("DOKUMENTTYPEN — REGISTER"));
    rapport.langues[lg] = {
      selectVaut: lu.langSelect, titres: lu.titres, premierMotif: lu.premierMotif,
      titrePlanbarTraduit: titrePlanbarVu, titreAbTraduit: titreAbVu, titreTypenTraduit: titreTypenVu,
      resteAllemandAuLieuDeTraduire: encoreAllemand,
      vert: titrePlanbarVu && titreAbVu && titreTypenVu && !encoreAllemand,
    };
    if (lg === "fr") await page.screenshot({ path: join(repo, "r07-a8-fr.jpeg"), type: "jpeg", quality: 70 });
  }
} catch (e) {
  rapport.fehler = String(e && e.message || e);
} finally {
  try {
    if (page) {
      await page.evaluate(() => {
        const sel = document.querySelector("select.mbt-lang");
        if (!sel) return;
        const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
        setter.call(sel, "de");
        sel.dispatchEvent(new Event("change", { bubbles: true }));
      });
      await stabil(page, { maxS: 10 });
      const revenu = await page.evaluate(() => document.querySelector("select.mbt-lang")?.value || null);
      rapport.restaure_de = revenu === "de";
    }
  } catch { /* meilleur effort de restauration, deja consigne */ }
  await nav.close();
}

const cible = join(repo, "docs", "AUTOPILOT", "V10", "R07-A8-SECHS-SPRACHEN.json");
writeFileSync(cible, JSON.stringify(rapport, null, 1), "utf8");
console.log(JSON.stringify(rapport, null, 1));
console.log("ecrit : " + cible);
