// ============================================================
//  SIM5-2026-10-21 · DIAGNOSTIC DE LA PORTE — POURQUOI « le formulaire TIENT ».
//
//  CONSIGNES-SIM5.md §4 : « Quatre causes rendent la même phrase "le
//  formulaire est encore là" : mot de passe refusé, adresse inconnue, quota
//  de sécurité, fenêtre trop pressée. Lis le bandeau .jg-err / [role=alert]
//  et attends jusqu'à 45 s par demi-seconde avant de conclure. »
//
//  porte.mjs ne lit les messages QUE DANS les <form> (texteDuFormulaires) :
//  un bandeau rendu HORS du formulaire ne lui parvient pas, et il rend alors
//  le verdict générique de gemeinsam.mjs. Cet outil lit le bandeau LÀ OÙ IL
//  EST (document entier), et relève le STATUT HTTP de /auth/v1/token — le
//  seul fait qui sépare « mot de passe/adresse refusés » (400) de « quota »
//  (429) de « fenêtre trop pressée » (200 mais session non posée).
//
//  Il ne remplace pas l'essai de fumée : il explique son échec.
//
//  NE JOURNALISE JAMAIS LE SECRET — ni sa valeur, ni un en-tête, ni un corps
//  de réponse : méthode, chemin et statut seulement (CONSIGNES §4 et §7).
//
//  Usage : node diag-porte.mjs --konten master,chefin,verwaltung
// ============================================================
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { chromium } from "@playwright/test";
import { resoudreCheminChromium, STAGING, mondeDuCompte } from "./comptes.mjs";
import { gardeJeuPoser, supabaseHosts } from "./garde-reseau.mjs";
import { connecter } from "./porte.mjs";
import { kontoMail } from "../../../../../../scripts/v10/lauf4/ecran/konten.mjs";

const ICI = fileURLToPath(new URL(".", import.meta.url));
const RUN_DIR = join(ICI, "..", "..");

/** Tous les bandeaux de refus de la page, où qu'ils soient — pas seulement
 *  dans un <form>. Ancres de la maison : .jg-err puis [role=alert]. */
function bandeauxInDerSeite() {
  const vu = new Set();
  const pris = [];
  for (const sel of [".jg-err", "[role=alert]", ".jg-alert", ".error, .fehler"]) {
    for (const el of document.querySelectorAll(sel)) {
      const t = (el.innerText || "").replace(/\s+/g, " ").trim();
      if (t && !vu.has(t)) { vu.add(t); pris.push({ selecteur: sel, texte: t.slice(0, 300) }); }
    }
  }
  return pris;
}

async function diagUnCompte(browser, konto, hotes) {
  const mail = kontoMail(konto);
  const reponsesAuth = [];
  const mauvaises = [];
  const echouees = [];
  const context = await browser.newContext({ locale: "de-DE", timezoneId: "Europe/Berlin", viewport: { width: 1440, height: 900 } });
  const abandons = [];
  const garde = await gardeJeuPoser(context, { hotes, compte: konto, melde: (n) => abandons.push(n), geste: () => ({ id: `diag:${konto}` }) });
  if (!garde) { await context.close().catch(() => {}); return { konto, ok: false, grund: "garde réseau non posée" }; }
  const page = await context.newPage();
  // Statut seul — jamais un en-tête, jamais un corps (CONSIGNES §7).
  page.on("response", (r) => {
    try {
      const u = new URL(r.url());
      if (u.pathname.startsWith("/auth/v1/")) reponsesAuth.push({ chemin: u.pathname, methode: r.request().method(), statut: r.status() });
      // Toute reponse NON-2xx du staging : c'est elle qui explique un ecran
      // « Keine Verbindung zum Server » apres une authentification a 200.
      if ((u.host === hotes.staging || `${u.protocol}//${u.host}` === STAGING) && (r.status() < 200 || r.status() >= 300)) {
        mauvaises.push({ chemin: u.pathname, methode: r.request().method(), statut: r.status() });
      }
    } catch { /* adresse illisible : rien plutôt qu'une ligne fausse */ }
  });
  // Une requete qui n'aboutit a AUCUNE reponse (coupee, refusee, expiree) ne
  // passe pas par `response` : sans ceci, la cause resterait invisible.
  page.on("requestfailed", (req) => {
    try {
      const u = new URL(req.url());
      if (u.host === hotes.staging || `${u.protocol}//${u.host}` === STAGING) {
        echouees.push({ chemin: u.pathname, methode: req.method(), echec: (req.failure() || {}).errorText || "inconnu" });
      }
    } catch { /* adresse illisible */ }
  });
  try {
    await page.goto(STAGING, { waitUntil: "domcontentloaded", timeout: 90000 });
    const r = await connecter(page, { konto, mail, welt: mondeDuCompte(konto), sekunden: 45, nachSekunden: 45 });
    // Le bandeau peut n'apparaître qu'après la réponse : on relit jusqu'à 10 s.
    let bandeaux = [];
    for (let i = 0; i < 20 && !bandeaux.length; i++) {
      bandeaux = await page.evaluate(bandeauxInDerSeite).catch(() => []);
      if (!bandeaux.length) await page.waitForTimeout(500);
    }
    const monde = await page.evaluate(() => {
      const b = [...document.querySelectorAll("form button[data-welt]")];
      return { onglets: b.map((x) => ({ welt: x.getAttribute("data-welt"), actif: x.getAttribute("aria-pressed") === "true" })) };
    }).catch(() => ({ onglets: [] }));
    const dir = join(RUN_DIR, "evidence", "diag-porte");
    mkdirSync(dir, { recursive: true });
    let capture = null;
    try {
      capture = join(dir, `${konto}-formulaire.png`);
      await page.locator("form").first().screenshot({ path: capture });
    } catch { capture = null; }
    return { konto, ok: r.lebt, verdict_porte: r, bandeaux, onglets_monde: monde.onglets, reponses_auth: reponsesAuth,
      reponses_non_2xx: mauvaises, requetes_sans_reponse: echouees, abandons_garde: abandons, capture };
  } finally {
    await context.close().catch(() => {});
  }
}

async function main(argv) {
  const arg = (n, d = null) => { const i = argv.indexOf(`--${n}`); return i >= 0 && argv[i + 1] && !argv[i + 1].startsWith("--") ? argv[i + 1] : d; };
  const spec = arg("konten", "master");
  const konten = spec.split(",").map((s) => s.trim()).filter(Boolean).map((s) => (s.startsWith("p-rolle-") || s.startsWith("p-sim5-") ? s : `p-rolle-${s}`));
  const hotes = supabaseHosts();
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const resultats = [];
  try {
    for (const k of konten) {
      console.log(`  diagnostic : ${k}…`);
      const r = await diagUnCompte(browser, k, hotes).catch((e) => ({ konto: k, ok: false, grund: e.message }));
      resultats.push(r);
      const b = (r.bandeaux || []).map((x) => x.texte).join(" | ") || "(aucun bandeau)";
      const a = (r.reponses_auth || []).map((x) => `${x.methode} ${x.chemin} → ${x.statut}`).join(", ") || "(aucune réponse auth)";
      console.log(`  ${r.ok ? "ok   " : "ÉCHEC"} ${k}`);
      console.log(`        auth    : ${a}`);
      console.log(`        bandeau : ${b}`);
      const nm = [...new Set((r.reponses_non_2xx || []).map((x) => `${x.methode} ${x.chemin} -> ${x.statut}`))];
      const ne = [...new Set((r.requetes_sans_reponse || []).map((x) => `${x.methode} ${x.chemin} X ${x.echec}`))];
      console.log(`        non-2xx : ${nm.length ? nm.join(", ") : "(aucune)"}`);
      console.log(`        sans rep: ${ne.length ? ne.join(", ") : "(aucune)"}`);
    }
  } finally { await browser.close().catch(() => {}); }
  const dir = join(RUN_DIR, "evidence", "diag-porte");
  mkdirSync(dir, { recursive: true });
  const rapport = join(dir, `DIAG-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(rapport, JSON.stringify({ quand: new Date().toISOString(), staging: STAGING, resultats }, null, 2) + "\n");
  console.log(`Rapport : ${rapport}`);
  return 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main(process.argv.slice(2)).then((c) => process.exit(c)).catch((e) => { console.error(`diag-porte.mjs : ${e.message}`); process.exit(2); });
}
