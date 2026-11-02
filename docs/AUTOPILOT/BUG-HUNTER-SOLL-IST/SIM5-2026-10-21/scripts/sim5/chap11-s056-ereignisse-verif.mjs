// ============================================================
//  SIM5-2026-10-21 · CHAPITRE 11 · S056 — vérification (lecture seule) :
//  un signalement de panne existe-t-il désormais (posé par un salarié,
//  déléguée DEMANDES-MA.jsonl) que le volet Fuhrpark pourrait reprendre ?
//  Aucune écriture : simple lecture de /fzereignis.
// ============================================================
import { writeFileSync, mkdirSync, readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "@playwright/test";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium, nouveauGeste } from "./comptes.mjs";
import { navigieren, wiederholtPruefen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";
import { dossierPreuve } from "./aides.mjs";

const RUN_DIR = join(new URL(".", import.meta.url).pathname.replace(/^\/([A-Za-z]):/, "$1:"), "..", "..");
const pfadJournal = join(RUN_DIR, "evidence", "chap11-journal", "s056-ereignisse-verif.json");
const journal = [];
const noter = (etape, ok, detail) => { journal.push({ etape, ok, detail, t: new Date().toISOString() }); console.log(`${ok ? "OK  " : "ECH "} ${etape} :: ${detail || ""}`); };

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const c = await ouvrirCompte(browser, "p-rolle-fuhrpark");
  const { page } = c;
  const dir = dossierPreuve("S056-ereignisse-verif");
  try {
    nouveauGeste("S056-ereignisse-verif");
    await navigieren(page, "/fzereignis");
    await page.reload({ waitUntil: "load" });
    await wiederholtPruefen(async () => ({ ok: (await page.evaluate(() => document.body.innerText.length)) > 200 }), { timeoutMs: 15000, taktMs: 500 });
    await page.waitForTimeout(600);
    const texte = await page.evaluate(() => document.body.innerText);
    noter("page-chargee", /Ereignis/i.test(texte), `longueur=${texte.length}`);
    const sim5Mentions = /SIM5-V[ABC]/.test(texte);
    noter("evenement-sim5-present", sim5Mentions, sim5Mentions ? "un texte SIM5-VA/VB/VC apparaît sur cette page" : "aucune mention SIM5-VA/VB/VC — pas de signalement à reprendre pour l'instant");
    await page.screenshot({ path: join(dir, "ereignisse.png"), fullPage: true }).catch(() => {});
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
