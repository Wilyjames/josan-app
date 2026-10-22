// ============================================================
//  TRAIN LN · diagnostic du blocage "wird geladen" sur p-rolle-lnb —
//  capture console/pageerror/reseau pendant la tentative de connexion.
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, hausInDerSeite } from "./aides.mjs";

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const r = { console: [], pageerror: [], requetes: [] };
  const dir = dossierPreuve("DIAG-lnb-stuck");

  const c = await ouvrirCompte(browser, "p-rolle-lnb", { pfad: "/" });
  c.page.on("console", (msg) => r.console.push({ type: msg.type(), text: msg.text().slice(0, 300) }));
  c.page.on("pageerror", (err) => r.pageerror.push(String(err).slice(0, 500)));
  c.page.on("requestfailed", (req) => r.requetes.push({ methode: req.method(), url: req.url().replace(/^https?:\/\/[^/]+/, ""), echec: req.failure() && req.failure().errorText }));
  c.page.on("response", (res) => {
    const url = res.url();
    if (/supabase\.co\/(rest|auth)\/v1\//.test(url) && res.status() >= 400) {
      r.requetes.push({ methode: res.request().method(), url: url.replace(/^https?:\/\/[^/]+/, ""), statut: res.status() });
    }
  });

  try {
    const deadline = Date.now() + 60000;
    let h = {};
    while (Date.now() < deadline) {
      h = await c.page.evaluate(hausInDerSeite).catch(() => ({}));
      if (h.haus || h.profilwahl || h.formular) break;
      await c.page.waitForTimeout(2000);
    }
    r.maison_finale = h;
    await c.page.screenshot({ path: join(dir, "etat.png"), fullPage: true }).catch(() => {});
    // Compter les requetes supabase totales vues (succes compris), pour
    // distinguer "rien ne part" de "ca part mais ca echoue".
    r.hint = "console/pageerror/requetes en echec captures pendant 60s d'attente";
  } catch (e) { r.erreur = e.message; r.stack = e.stack; }
  finally { await fermerCompte(c).catch(() => {}); await browser.close().catch(() => {}); }
  const pfad = join(dossierPreuve("DIAG-lnb-stuck"), `releve-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(r, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(r, null, 2));
}
main().catch((e) => { console.error("ECHEC FATAL", e); process.exit(2); });
