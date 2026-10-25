// SIM5-2026-10-21 · TRAIN QM · Diagnostic NON DESTRUCTIF (l'essai precedent,
// qui retirait une cle de localStorage, a ete refuse par le classificateur
// de cette session cloud comme « Irreversible Local Destruction » — pas de
// contournement tente). Variante : forcer une connexion FRAICHE du MEME
// compte p-rolle-qm (meme identifiants, meme « porte de la maison »), dans
// un dossier d'etat NEUF et SEPARE (rien supprime, rien ecrase), pour voir
// si un navigateur sans aucun cache local pour ce compte charge normalement
// malgre les echecs repetes sur l'etat deja enregistre.
import { chromium } from "@playwright/test";
import { join } from "node:path";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { hausInDerSeite } from "./aides.mjs";

(async () => {
  const dirNeuf = mkdtempSync(join(tmpdir(), "sim5-qm-diag-"));
  console.log("dossier d'etat neuf (separe, rien supprime ailleurs) :", dirNeuf);
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  let c;
  try {
    const t0 = Date.now();
    c = await ouvrirCompte(browser, "p-rolle-qm", { pfad: "/postfach", dir: dirNeuf });
    let h = await c.page.evaluate(hausInDerSeite);
    let deadline = Date.now() + 90000;
    while (!h.haus && !h.formular && Date.now() < deadline) { await c.page.waitForTimeout(1000); h = await c.page.evaluate(hausInDerSeite); }
    const secondes = Math.round((Date.now() - t0) / 1000);
    console.log("connexion fraiche : haus/formular atteint =", !!(h.haus || h.formular), "en", secondes, "s");
    const txt = (await c.page.locator("body").innerText()).replace(/\s+/g, " ").trim().slice(0, 400);
    console.log("EXTRAIT:", txt);
  } finally {
    if (c) await fermerCompte(c, { dir: dirNeuf }).catch(() => {});
    await browser.close().catch(() => {});
  }
})().catch((e) => { console.error("ERREUR:", e.message); process.exit(1); });
