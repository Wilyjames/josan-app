// ============================================================
//  V10 · R07 — A9 : L'ECRAN. Matrice de l'Oeil sur le registre
//  (WER IST NICHT PLANBAR, LAEUFT DEMNAECHST AB, ÜBERSICHT MA x TYPEN),
//  et la grille des 69 qui DEFILE DANS SON CADRE au telephone.
//
//  CONTOURNEMENT ASSUME (K-0130) : le couloir profil-R07 (session
//  persistee, JOSAN_V10_PROFIL) est SANS SESSION depuis le 27.08 14:26 --
//  seul Wilfrid peut le reparer (fenetre-anmeldung.mjs sur le profil
//  MAITRE, jamais par ce moteur). Ce script ne touche NI le couloir NI
//  le maitre : il fait sa PROPRE connexion directe (email+mdp du compte
//  de role "master", coffre DPAPI) dans un contexte EPHEMERE, exactement
//  le geste deja prouve par r07-ecran.mjs (08:15 ce jour, VERT). AUCUNE
//  ECRITURE : lecture d'ecran et captures seulement.
//
//  Usage : node scripts/v10/oeil/r07-a9-ecran-matrice-probe.mjs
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

const pw = geheimnis();
const master = ROLLEN.find((r) => r.drole === "master");
if (!master) throw new Error("compte de role 'master' introuvable");

const nav = await puppeteer.launch({
  executablePath: chromePfad(), headless: "new",
  args: ["--no-first-run", "--no-sandbox"], defaultViewport: { width: 1440, height: 1000 },
});

const rapport = { am: new Date().toISOString(), fehler: null, desktop: null, telephone: null, console: [] };
try {
  const ctx = await nav.createBrowserContext();
  const page = await ctx.newPage();
  page.on("console", (m) => { if (m.type() === "error") rapport.console.push(m.text().slice(0, 300)); });
  page.on("pageerror", (e) => rapport.console.push("PAGEERROR " + String(e).slice(0, 300)));

  await anmelden(page, master.mail, pw);

  const okNav = await page.evaluate(() => {
    const clic = (lbl) => {
      const els = [...document.querySelectorAll("button,a,li,div,span")];
      const cible = els.find((e) => (e.innerText || "").trim() === lbl);
      if (!cible) return false;
      cible.click();
      return true;
    };
    return clic("Dokumente & Scheine");
  });
  if (!okNav) throw new Error("onglet 'Dokumente & Scheine' introuvable au menu");
  await stabil(page);

  // --- DESKTOP : les trois sections attendues, comptees a l'ecran ---
  const desktop = await page.evaluate(() => {
    const t = document.body.innerText;
    const secTitres = [...document.querySelectorAll(".sec-t")].map((e) => e.textContent.trim());
    const wrap = document.querySelector(".table-scroll");
    const tbl = wrap ? wrap.querySelector("table.tbl") : null;
    const lignes = tbl ? tbl.querySelectorAll("tbody tr").length : 0;
    const colonnes = tbl ? tbl.querySelectorAll("thead th").length - 1 : 0;
    return {
      aWerIstNichtPlanbar: t.includes("WER IST NICHT PLANBAR"),
      aLaeuftDemnaechstAb: t.includes("LÄUFT DEMNÄCHST AB") || t.includes("LAEUFT DEMNAECHST AB"),
      aUebersicht: secTitres.some((s) => s.includes("ÜBERSICHT")),
      secTitres,
      lignesMatrice: lignes,
      colonnesTypen: colonnes,
      wrapClientWidth: wrap ? wrap.clientWidth : null,
      wrapScrollWidth: wrap ? wrap.scrollWidth : null,
      pageScrollWidth: document.documentElement.scrollWidth,
      viewportWidth: window.innerWidth,
    };
  });
  const desktopCapture = join(repo, "r07-a9-desktop-matrice.jpeg");
  await page.screenshot({ path: desktopCapture, type: "jpeg", quality: 70 });
  rapport.desktop = { ...desktop, capture: "r07-a9-desktop-matrice.jpeg" };

  // --- TELEPHONE : redimensionnement EN PLACE (un reload complet a expire
  //     a 30s sous la pression memoire de la machine partagee — pas rejoue).
  //     Re-navigation EXPLICITE par le burger apres le resize : ne JAMAIS
  //     supposer que la vue precedente survit au redimensionnement (la
  //     premiere tentative de ce tick a montre l'ecran atterrir sur
  //     "Datencenter" au lieu de "Dokumente & Scheine" apres un simple
  //     resize sans re-navigation). ---
  await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
  await stabil(page, { maxS: 15 });
  const brgOk = await page.evaluate(() => {
    const b = document.querySelector("button.burger");
    if (!b) return false;
    b.click();
    return true;
  });
  if (!brgOk) {
    await page.screenshot({ path: join(repo, "r07-a9-diagnostic-echec-mobile.jpeg"), type: "jpeg", quality: 70 });
    const texte = await page.evaluate(() => document.body.innerText.slice(0, 800));
    throw new Error("bouton burger introuvable au rechargement mobile — texte rendu: " + texte);
  }
  await new Promise((s) => setTimeout(s, 500));
  const navMobOk = await page.evaluate(() => {
    const els = [...document.querySelectorAll("button,a,li,div,span")];
    const cible = els.find((e) => (e.innerText || "").trim() === "Dokumente & Scheine");
    if (!cible) return false;
    cible.click();
    return true;
  });
  if (!navMobOk) throw new Error("onglet 'Dokumente & Scheine' introuvable au menu mobile");
  await stabil(page, { maxS: 20 });
  const surLaBonnePage = await page.evaluate(() => document.body.innerText.includes("WER IST NICHT PLANBAR"));
  if (!surLaBonnePage) {
    await page.screenshot({ path: join(repo, "r07-a9-diagnostic-echec-mobile.jpeg"), type: "jpeg", quality: 70 });
    const titre = await page.evaluate(() => (document.querySelector("h1,h2,.topbar-title,.sec-t") || {}).textContent || "?");
    throw new Error("apres navigation mobile, l'ecran n'affiche PAS 'Dokumente & Scheine' (WER IST NICHT PLANBAR absent, titre lu: " + titre + ") — voir r07-a9-diagnostic-echec-mobile.jpeg");
  }
  const avantScroll = join(repo, "r07-a9-telephone-avant-scroll.jpeg");
  await page.screenshot({ path: avantScroll, type: "jpeg", quality: 70 });

  const mesureAvant = await page.evaluate(() => {
    const wrap = document.querySelector(".table-scroll");
    return {
      wrapClientWidth: wrap ? wrap.clientWidth : null,
      wrapScrollWidth: wrap ? wrap.scrollWidth : null,
      wrapScrollLeftAvant: wrap ? wrap.scrollLeft : null,
      pageScrollWidth: document.documentElement.scrollWidth,
      viewportWidth: window.innerWidth,
    };
  });

  const scrolled = await page.evaluate(() => {
    const wrap = document.querySelector(".table-scroll");
    if (!wrap) return false;
    wrap.scrollLeft = Math.max(200, Math.floor(wrap.scrollWidth / 2));
    return true;
  });
  await new Promise((s) => setTimeout(s, 400));
  const apresScroll = join(repo, "r07-a9-telephone-apres-scroll.jpeg");
  await page.screenshot({ path: apresScroll, type: "jpeg", quality: 70 });
  const mesureApres = await page.evaluate(() => {
    const wrap = document.querySelector(".table-scroll");
    return { wrapScrollLeftApres: wrap ? wrap.scrollLeft : null };
  });

  rapport.telephone = {
    ...mesureAvant, scrollTente: scrolled, ...mesureApres,
    grilleDeborde: mesureAvant.wrapScrollWidth != null && mesureAvant.wrapClientWidth != null
      && mesureAvant.wrapScrollWidth > mesureAvant.wrapClientWidth,
    pageResteDansSonCadre: mesureAvant.pageScrollWidth <= mesureAvant.viewportWidth + 2,
    scrollAEffectivementBouge: mesureApres.wrapScrollLeftApres > 0,
    captureAvant: "r07-a9-telephone-avant-scroll.jpeg",
    captureApres: "r07-a9-telephone-apres-scroll.jpeg",
  };
} catch (e) {
  rapport.fehler = String(e && e.message || e);
} finally {
  await nav.close();
}

const cible = join(repo, "docs", "AUTOPILOT", "V10", "R07-A9-ECRAN-MATRICE.json");
writeFileSync(cible, JSON.stringify(rapport, null, 1), "utf8");
console.log(JSON.stringify(rapport, null, 1));
console.log("ecrit : " + cible);
