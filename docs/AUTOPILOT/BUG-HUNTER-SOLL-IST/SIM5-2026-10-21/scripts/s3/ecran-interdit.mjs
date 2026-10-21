// ============================================================
//  SIM5-2026-10-21 · LIGNE S3 · REGARD RAPPROCHÉ SUR UNE ADRESSE INTERDITE.
//
//  « Un 200 ne prouve pas une page » (CONSIGNES-SIM5 § 5) — et une barre
//  d'adresse ne prouve pas un écran. Quand la mesure large voit qu'un chemin
//  interdit N'EST PAS rabattu, il faut regarder ce qui est RÉELLEMENT RENDU :
//  l'écran de l'autre métier (fuite), ou l'écran d'accueil sous une adresse
//  restée en place (défaut d'adresse, pas de droit).
//
//  Relève, pour chaque chemin demandé : l'adresse obtenue, le titre rendu,
//  l'entrée de menu marquée active, les toasts vus, un échantillon du texte,
//  et les lectures réseau déclenchées (clé par clé, avec le nombre de lignes).
//
//  Lecture seule : aucun bouton n'est cliqué.
//  Usage : node scripts/s3/ecran-interdit.mjs <p-rolle-xxx> <chemin> [...]
// ============================================================
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { chromium } from "@playwright/test";
import { resoudreCheminChromium } from "../sim5/comptes.mjs";
import { ouvrirCompteS3, fermerCompteS3, STAGING } from "./porte-s3.mjs";
import { masquerTout } from "./masquer.mjs";

const args = process.argv.slice(2);
const sortie = (() => { const i = args.indexOf("--sortie"); return i >= 0 ? args[i + 1] : null; })();
const libres = args.filter((a, i) => !a.startsWith("--") && !["--sortie", "--secondes", "--ligne"].includes(args[i - 1]));
const konto = libres[0];
const chemins = libres.slice(1);
const secondes = Number((() => { const i = args.indexOf("--secondes"); return i >= 0 ? args[i + 1] : 16; })());
const ligne = (() => { const i = args.indexOf("--ligne"); return i >= 0 ? args[i + 1] : "S3"; })();
if (!konto || !chemins.length) { console.error("usage : node scripts/s3/ecran-interdit.mjs <p-rolle-xxx> <chemin> [...] [--ligne S1..S5] [--secondes 50]"); process.exit(2); }

const cleDe = (u) => { const v = u.searchParams.get("key"); return v ? (v.startsWith("eq.") ? v.slice(3) : v) : null; };
const executablePath = resoudreCheminChromium();
const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
const reseau = [];
const journalPage = [];
let marque = 0;

try {
  const c = await ouvrirCompteS3(browser, konto, { ligne });
  const { page, context } = c;
  page.on("pageerror", (e) => journalPage.push({ marque, art: "pageerror", texte: String(e && e.message || e).slice(0, 400) }));
  page.on("console", (m) => { if (m.type() === "error" || m.type() === "warning") journalPage.push({ marque, art: m.type(), texte: String(m.text()).slice(0, 400) }); });
  context.on("response", async (res) => {
    let u; try { u = new URL(res.url()); } catch { return; }
    if (!/\.supabase\.co$/.test(u.hostname) || !u.pathname.startsWith("/rest/v1/")) return;
    const m = res.request().method();
    let lignes = null;
    if (m === "GET") { const b = await res.json().catch(() => null); lignes = Array.isArray(b) ? b.length : (b == null ? -1 : 1); }
    reseau.push({ marque, methode: m, chemin: u.pathname, cle: cleDe(u), statut: res.status(), lignes });
  });

  const releves = [];
  for (const pf of chemins) {
    marque += 1;
    const i0 = reseau.length;
    await page.goto(new URL(pf, STAGING).toString(), { waitUntil: "domcontentloaded", timeout: 90000 });
    await page.waitForTimeout(secondes * 1000);
    const vu = await page.evaluate(() => {
      const side = document.querySelector(".side, nav.side, aside.side");
      const actif = side ? [...side.querySelectorAll("button[data-view], a[data-view]")]
        .filter((b) => b.getAttribute("aria-current") === "page" || /(^|\s)(on|active|aktiv|sel)(\s|$)/.test(b.className))
        .map((b) => b.getAttribute("data-view")) : [];
      const main = document.querySelector("main, .main, .content") || document.body;
      const titres = [...document.querySelectorAll("h1, h2, .title, .h1")].map((h) => (h.innerText || "").trim()).filter(Boolean).slice(0, 6);
      const toasts = [...document.querySelectorAll(".toast, .jg-toast, [role=status], [role=alert], .jg-err")].map((t) => (t.innerText || "").trim()).filter(Boolean);
      return {
        chemin: location.pathname, maison: !!side, menu_actif: actif, titres, toasts,
        texte: (main.innerText || "").replace(/\s+/g, " ").trim().slice(0, 1400),
      };
    });
    releves.push({ demande: pf, attendu_secondes: secondes, journal_page: journalPage.filter((j) => j.marque === marque), ...vu, lectures: reseau.slice(i0).filter((r) => r.methode === "GET" && r.cle).map((r) => ({ cle: r.cle, lignes: r.lignes })), ecritures: reseau.slice(i0).filter((r) => r.methode !== "GET").map((r) => ({ methode: r.methode, cle: r.cle, chemin: r.chemin, statut: r.statut })) });
    console.log(`${pf} -> ${vu.chemin} | maison=${vu.maison} | menu actif=${JSON.stringify(vu.menu_actif)} | titres=${JSON.stringify(vu.titres)} | toasts=${JSON.stringify(vu.toasts).slice(0, 200)}`);
    console.log(`   texte : ${vu.texte.slice(0, 300)}`);
  }

  if (sortie) {
    mkdirSync(dirname(sortie), { recursive: true });
    writeFileSync(sortie, JSON.stringify(masquerTout({ schema: "sim5-s3-ecran-interdit-v1", ligne: "S3", konto, staging: STAGING, releve_le: new Date().toISOString(), niveau_preuve: "BROWSER_STAGING", masque_personnes: "scripts/s3/masquer.mjs — CONSIGNES § 7", releves }), null, 1), "utf8");
    console.log(`écrit : ${sortie}`);
  }
  await fermerCompteS3(c);
} finally { await browser.close().catch(() => {}); }
