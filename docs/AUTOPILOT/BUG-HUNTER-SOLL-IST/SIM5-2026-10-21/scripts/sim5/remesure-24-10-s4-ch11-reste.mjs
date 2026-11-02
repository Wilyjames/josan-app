// Complément chapitre 11 (S055-S057) : Fahrzeugpostfach, ADAC, TÜV & Wartung,
// Ereignisse, Versicherung — filtré aux 3 véhicules SIM5 pour la vie privée.
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";

const ICI = fileURLToPath(new URL(".", import.meta.url));
const RUN_DIR = join(ICI, "..", "..");
const OUT_DIR = join(RUN_DIR, "RUN", "REMESURE-24-10", "S4");
mkdirSync(OUT_DIR, { recursive: true });

async function attendreTout(page) {
  const { hausInDerSeite, wiederholtPruefen } = await import("../../../../../../scripts/v10/lauf4/ecran/seite.mjs");
  await wiederholtPruefen(async () => {
    const h = await page.evaluate(hausInDerSeite).catch(() => ({ haus: false }));
    return { ok: h.haus };
  }, { timeoutMs: 60000, taktMs: 500 });
  const depart = Date.now();
  while (Date.now() - depart < 40000) {
    const t = await page.evaluate(() => document.body.innerText).catch(() => "");
    if (!/Wird geladen/i.test(t)) return;
    await new Promise((r) => setTimeout(r, 1000));
  }
}

/** Lignes de tableau/carte contenant SIM5 (véhicule), ou des compteurs
 *  globaux sans nom de personne — jamais le texte complet de la page. */
async function extraireSIM5EtCompteurs(page) {
  return page.evaluate(() => {
    const texteComplet = document.body.innerText;
    const lignesSIM5 = texteComplet.split("\n").filter((l) => /SIM5/i.test(l));
    const enTetes = (document.querySelector("h1, h2, .sec-t, [class*=titel]") || {}).innerText || "";
    return { lignesSIM5, enTetePremiereSection: enTetes.slice(0, 200) };
  });
}

(async () => {
  const { chromium } = await import("@playwright/test");
  const { navigieren } = await import("../../../../../../scripts/v10/lauf4/ecran/seite.mjs");
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const r = {};
  try {
    const { context, page, konto } = await ouvrirCompte(browser, "p-rolle-fuhrpark", { pfad: "/fzpostfach" });
    try {
      for (const [cle, pfad] of [["fzpostfach", "/fzpostfach"], ["fzadac", "/fzadac"], ["fzwartung", "/fzwartung"], ["fzereignis", "/fzereignis"], ["fzversicherung", "/fzversicherung"]]) {
        if (pfad !== "/fzpostfach") { const nav = await navigieren(page, pfad); r[`nav_${cle}`] = nav; }
        await attendreTout(page);
        const comptage = await page.evaluate(() => {
          const m = document.body.innerText.match(/\((\d+)\)/g) || [];
          return m.slice(0, 5);
        });
        r[`${cle}_compteurs`] = comptage;
        r[cle] = await extraireSIM5EtCompteurs(page);
        // PAS de capture plein écran ici : ces écrans (Fahrzeugpostfach,
        // Ereignisse notamment) exposent des demandes/signalements de
        // personnes réelles du staging partagé. Seules les lignes filtrées
        // SIM5 (ci-dessus) et les compteurs globaux sont conservés.
      }
    } finally { await fermerCompte({ context, konto }); }
  } finally { await browser.close().catch(() => {}); }
  const out = join(OUT_DIR, `remesure-ch11-reste-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(out, JSON.stringify(r, null, 2));
  console.log("ÉCRIT:", out);
  console.log("EXIT=0");
})().catch((e) => { console.error(e.message); console.log("EXIT=1"); process.exit(1); });
