// ============================================================
//  SIM5-2026-10-21 · RE-MESURE 24.10 · LIGNE S1C (p-sim5-m04, p-sim5-m05)
//
//  Lecture seule : visite les six écrans salarié que le périmètre S1C exige
//  (profil, plan, antr, heute, material, chat), un compte à la fois, capture
//  build_servi + un écran + le texte visible + les refus éventuels. Aucune
//  écriture volontaire (hors ce que l'app fait d'elle-même au chargement).
//
//  Usage : node remesure-s1c.mjs --konto p-sim5-m04
// ============================================================
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "@playwright/test";
import { ouvrirCompte, fermerCompte, STAGING, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, refusGelesen, journalEcrituresPoser, hausInDerSeite, wiederholtPruefen } from "./aides.mjs";
import { navigieren } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";
import { supabaseHosts } from "./garde-reseau.mjs";

const RUN_DIR = join(new URL(".", import.meta.url).pathname, "..", "..");

function lireBuild(page) {
  return page.evaluate(() => {
    const scripts = Array.from(document.querySelectorAll("script[src]")).map((s) => s.getAttribute("src"));
    const idx = scripts.find((s) => /index-.*\.js/.test(s || ""));
    return idx ? idx.replace(/^.*\//, "") : null;
  }).catch(() => null);
}

const ECRANS = [
  { id: "profil", pfad: "/profil" },
  { id: "plan", pfad: "/ma/plan" },
  { id: "antr", pfad: "/antr" },
  { id: "heute", pfad: "/heute" },
  { id: "material", pfad: "/material" },
  { id: "chat", pfad: "/chat" },
];

async function main(argv) {
  const arg = (n, d = null) => { const i = argv.indexOf(`--${n}`); return i >= 0 && argv[i + 1] ? argv[i + 1] : d; };
  const konto = arg("konto");
  if (!konto) { console.error("remesure-s1c.mjs : --konto p-sim5-m0x requis"); return 2; }
  const hotes = supabaseHosts();
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const R = { konto, quand: new Date().toISOString(), staging: STAGING, ecrans: {} };
  let c;
  try {
    c = await ouvrirCompte(browser, konto, { pfad: "/profil" });
    R.build_servi = await lireBuild(c.page);
    const maison = await wiederholtPruefen(async () => { const h = await c.page.evaluate(hausInDerSeite); return { ok: h.haus || h.profilwahl, ...h }; }, { timeoutMs: 90000, taktMs: 500 });
    R.maison_posee = maison;
    if (maison.profilwahl && !maison.haus) {
      if (maison.tiles === 1) { await c.page.locator("button.pw-tile").first().click(); await c.page.waitForTimeout(1500); }
    }
    const ecritures = [];
    journalEcrituresPoser(c.context, ecritures, { hoteStagingSupabase: hotes.staging });
    for (const { id, pfad } of ECRANS) {
      const dir = dossierPreuve(`remesure-24-10-S1C-${konto}-${id}`);
      const row = { pfad };
      try {
        row.navigation = await navigieren(c.page, pfad, { haltenMs: 2500 });
        await c.page.waitForTimeout(1500);
        row.url = await c.page.evaluate(() => location.pathname).catch(() => null);
        row.refus = await refusGelesen(c.page).catch(() => null);
        const texte = await c.page.evaluate(() => (document.querySelector(".maapp") || document.body).innerText).catch(() => "");
        row.texte_releve = texte.replace(/\s+/g, " ").trim().slice(0, 6000);
        const capture = join(dir, `${id}.png`);
        await c.page.screenshot({ path: capture, fullPage: true }).catch((e) => { row.capture_erreur = e.message; });
        row.capture = capture;
        // onglets de la coque Mitarbeiter visibles à cet écran
        row.onglets = await c.page.evaluate(() => Array.from(document.querySelectorAll('[data-anker^="ma-tab-"]')).map((e) => ({ anker: e.getAttribute("data-anker"), actif: e.className.includes("on"), texte: (e.innerText || "").trim() }))).catch(() => []);
      } catch (e) {
        row.erreur = e.message;
      }
      R.ecrans[id] = row;
      console.log(`  ${konto} ${id} : ${row.navigation?.ok ? "ok" : row.erreur || row.navigation?.grund}`);
    }
    R.ecritures_total = ecritures.length;
  } catch (e) {
    R.erreur_ouverture = e.message;
  } finally {
    if (c) await fermerCompte(c).catch(() => {});
    await browser.close().catch(() => {});
  }
  const dir = join(RUN_DIR, "REMESURE-24-10", "S1C", "ist");
  mkdirSync(dir, { recursive: true });
  const out = join(dir, `${konto}.json`);
  writeFileSync(out, JSON.stringify(R, null, 2) + "\n");
  console.log(`${konto} : rapport écrit -> ${out}`);
  return 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main(process.argv.slice(2)).then((c) => process.exit(c)).catch((e) => { console.error(`remesure-s1c.mjs : ${e.message}`); process.exit(2); });
}
