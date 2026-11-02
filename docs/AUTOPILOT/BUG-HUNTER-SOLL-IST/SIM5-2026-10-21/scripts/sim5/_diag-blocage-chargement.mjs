import { chromium } from "@playwright/test";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve } from "./aides.mjs";
import { navigieren } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const R = { quand: new Date().toISOString() };
  const c = await ouvrirCompte(browser, "p-rolle-material", { pfad: "/material" });
  const pendants = new Map();
  const toutes = [];
  c.page.on("request", (req) => {
    if (!req.url().includes("supabase")) return;
    pendants.set(req.url() + req.method(), { methode: req.method(), url: req.url(), depart: Date.now() });
  });
  c.page.on("requestfinished", (req) => {
    const k = req.url() + req.method();
    const info = pendants.get(k);
    if (info) toutes.push({ ...info, duree_ms: Date.now() - info.depart, statut: "fini" });
    pendants.delete(k);
  });
  c.page.on("requestfailed", (req) => {
    const k = req.url() + req.method();
    const info = pendants.get(k);
    toutes.push({ methode: req.method(), url: req.url(), erreur: req.failure()?.errorText, statut: "echec" });
    pendants.delete(k);
  });
  try {
    await navigieren(c.page, "/material");
    await c.page.waitForTimeout(20000);
    const dir = dossierPreuve("BLOCAGE-CHARGEMENT-22-10");
    await c.page.screenshot({ path: join(dir, "splash-bloque.png"), fullPage: true }).catch(() => {});
    R.texte_ecran = await c.page.locator("body").innerText().then((t) => t.slice(0, 300)).catch(() => null);
    R.requetes_encore_en_vol = [...pendants.values()].map((v) => ({ ...v, en_vol_depuis_ms: Date.now() - v.depart }));
    R.requetes_terminees_ou_echouees = toutes;
    writeFileSync(join(dir, `RESULTATS-${new Date().toISOString().replace(/[:.]/g, "-")}.json`), JSON.stringify(R, null, 2) + "\n");
    console.log(JSON.stringify(R, null, 2));
  } finally {
    await fermerCompte(c).catch(() => {});
  }
  await browser.close().catch(() => {});
}
main().catch((e) => { console.error("ECHEC", e); process.exit(2); });
