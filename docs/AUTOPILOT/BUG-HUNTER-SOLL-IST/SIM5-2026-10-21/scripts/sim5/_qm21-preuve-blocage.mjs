// SIM5-2026-10-21 · TRAIN QM (chapitres 21, 22) · preuve d'ecran du blocage
// commun : aucune Baustelle A/B/C (KUNDE-MUSTER) n'existe encore sur le
// staging, et le registre Abweichungen & Massnahmen est entierement vide.
// Capture DEUX preuves (element seul, jamais toute la page avec une liste de
// vraies personnes) :
//   1. evidence/S105-S107-BLOCKED/postfach-kunde-muster-keine-treffer.png
//      (recherche "KUNDE-MUSTER" dans Baustellen-Postfach -> 0 resultat)
//   2. evidence/S109-S111-BLOCKED/abweichungen-registre-vide.png
//      (filtres "Alle 0" : aucun dossier, quel que soit le client)
import { chromium } from "@playwright/test";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { hausInDerSeite } from "./aides.mjs";
import { dossierPreuve } from "./aides.mjs";
import { join } from "node:path";

(async () => {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  let c;
  try {
    c = await ouvrirCompte(browser, "p-rolle-qm", { pfad: "/postfach" });
    let h = await c.page.evaluate(hausInDerSeite);
    let deadline = Date.now() + 60000;
    while (!h.haus && !h.formular && Date.now() < deadline) { await c.page.waitForTimeout(1000); h = await c.page.evaluate(hausInDerSeite); }
    const champ = c.page.locator('input[placeholder*="Baustelle"]').first();
    await champ.fill("KUNDE-MUSTER");
    await c.page.waitForTimeout(600);
    const toolbar = c.page.locator(".plan-toolbar").first();
    const dir1 = dossierPreuve("S105-S107-BLOCKED");
    await toolbar.screenshot({ path: join(dir1, "postfach-kunde-muster-keine-treffer.png") });
    console.log("preuve 1 ecrite");

    await fermerCompte(c).catch(() => {});
    c = await ouvrirCompte(browser, "p-rolle-qm", { pfad: "/abweichungen" });
    h = await c.page.evaluate(hausInDerSeite);
    deadline = Date.now() + 60000;
    while (!h.haus && !h.formular && Date.now() < deadline) { await c.page.waitForTimeout(1000); h = await c.page.evaluate(hausInDerSeite); }
    await c.page.waitForTimeout(1200);
    const filtreNav = c.page.locator('[data-anker="nk.filter"]').first();
    const dir2 = dossierPreuve("S109-S111-BLOCKED");
    await filtreNav.screenshot({ path: join(dir2, "abweichungen-registre-vide-filtres.png") });
    const leer = c.page.locator('[data-anker="nk.leer"]').first();
    await leer.screenshot({ path: join(dir2, "abweichungen-registre-vide-message.png") }).catch(() => {});
    console.log("preuve 2 ecrite");
  } finally {
    if (c) await fermerCompte(c).catch(() => {});
    await browser.close().catch(() => {});
  }
})().catch((e) => { console.error("ERREUR:", e.message); process.exit(1); });
