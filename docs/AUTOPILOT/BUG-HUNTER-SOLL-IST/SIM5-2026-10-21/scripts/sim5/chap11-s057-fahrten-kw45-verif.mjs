// ============================================================
//  SIM5-2026-10-21 · CHAPITRE 11 · Vérification (lecture seule) du
//  rattachement des véhicules aux chantiers A/B/C sur la KW45.
//
//  Aucune écriture : ce script navigue vers « Fahrten je Fahrzeug » (section
//  déjà visible sous p-rolle-fuhrpark), pose le filtre sur la semaine du
//  02-06.11.2026 (KW45) pour chaque véhicule SIM5-VA/VB/VC, et lit ce qui
//  s'affiche. Le rattachement est AUTOMATIQUE (logic.js#fahrtenJeFahrzeug) :
//  il dépend d'un Einsatz « mit Auto » posé par S1-planung (chapitre 6,
//  branche sim5/kap-06-planung, instance S028) sur les chantiers A/B/C —
//  rien à créer du côté Fuhrpark, seulement à confirmer que ça apparaît.
// ============================================================
import { writeFileSync, mkdirSync, readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "@playwright/test";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium, nouveauGeste } from "./comptes.mjs";
import { navigieren, wiederholtPruefen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";
import { dossierPreuve } from "./aides.mjs";

const RUN_DIR = join(new URL(".", import.meta.url).pathname.replace(/^\/([A-Za-z]):/, "$1:"), "..", "..");
const pfadJournal = join(RUN_DIR, "evidence", "chap11-journal", "s057-fahrten-kw45-verif.json");
const journal = [];
const noter = (etape, ok, detail) => { journal.push({ etape, ok, detail, t: new Date().toISOString() }); console.log(`${ok ? "OK  " : "ECH "} ${etape} :: ${detail || ""}`); };

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const c = await ouvrirCompte(browser, "p-rolle-fuhrpark");
  const { page } = c;
  const dir = dossierPreuve("S057-fahrten-kw45");
  try {
    nouveauGeste("S057-fahrten-kw45-verif");
    await navigieren(page, "/fzfahrten");
    await page.reload({ waitUntil: "load" });
    await wiederholtPruefen(async () => ({ ok: (await page.evaluate(() => document.body.innerText.length)) > 300 }), { timeoutMs: 15000, taktMs: 500 });
    await page.waitForTimeout(600);

    const texteComplet = await page.evaluate(() => document.body.innerText);
    noter("page-chargee", /Fahrten je Fahrzeug|Fahrzeug/.test(texteComplet), `longueur=${texteComplet.length}`);

    // Chercher un sélecteur de semaine/mois/date s'il existe, pour viser KW45
    // (02-06.11.2026). On lit d'abord SANS filtrer, pour voir ce qu'il y a
    // par défaut (probablement la semaine courante).
    await page.screenshot({ path: join(dir, "01-defaut.png"), fullPage: true }).catch(() => {});

    for (const plaque of ["SIM5-VA", "SIM5-VB", "SIM5-VC"]) {
      const carte = page.locator(".kf-item, .fz-fahrten-item, [class*='fahrten']", { hasText: plaque }).first();
      const n = await page.locator("body", { hasText: plaque }).count();
      const texteVehicule = await page.evaluate((p) => {
        const body = document.body.innerText;
        const idx = body.indexOf(p);
        return idx >= 0 ? body.slice(idx, idx + 600) : "(introuvable dans la page)";
      }, plaque);
      noter(`texte-${plaque}`, texteVehicule !== "(introuvable dans la page)", texteVehicule.replace(/\n+/g, " | "));
    }

    // Lire l'intégralité des commandes de filtre (Tag/Woche/Monat, sélecteur
    // de date) pour savoir comment viser explicitement la KW45 une prochaine
    // fois, sans deviner.
    const filtres = await page.evaluate(() => {
      const boutons = Array.from(document.querySelectorAll("button")).map((b) => b.innerText.trim()).filter(Boolean);
      const selects = Array.from(document.querySelectorAll("input[type='date'], .jw-knopf")).map((e) => e.outerHTML.slice(0, 150));
      return { boutons: boutons.slice(0, 40), selects };
    });
    noter("filtres-disponibles", true, JSON.stringify(filtres).slice(0, 2000));

    await fermerCompte(c);
  } catch (e) {
    noter("ERREUR", false, e.stack || e.message);
    await page.screenshot({ path: join(dir, "99-erreur.png") }).catch(() => {});
    await fermerCompte(c).catch(() => {});
  } finally {
    await browser.close().catch(() => {});
  }
  mkdirSync(join(RUN_DIR, "evidence", "chap11-journal"), { recursive: true });
  const avantJ = existsSync(pfadJournal) ? JSON.parse(readFileSync(pfadJournal, "utf8")) : [];
  writeFileSync(pfadJournal, JSON.stringify([...avantJ, ...journal], null, 2) + "\n");
  console.log("journal ecrit:", pfadJournal);
}
main().catch((e) => { console.error(e.stack || e.message); process.exit(2); });
