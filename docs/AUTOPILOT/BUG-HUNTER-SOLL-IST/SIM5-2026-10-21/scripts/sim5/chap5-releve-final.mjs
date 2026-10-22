// Relevé final, LECTURE SEULE, de /projekte sous p-rolle-projektmanager —
// aucune écriture. Sert à dater l'état réel après les tentatives d'écriture
// du 22.10 ~04h00-04h10 (charge Supabase / write storm observé, voir
// evidence/chap5-journal).
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, hausInDerSeite } from "./aides.mjs";
import { navigieren } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

async function attendreMaison(page) {
  const deadline = Date.now() + 90000;
  let h = await page.evaluate(hausInDerSeite).catch(() => ({}));
  while (!h.haus && !h.profilwahl && !h.formular && Date.now() < deadline) {
    await page.waitForTimeout(500);
    h = await page.evaluate(hausInDerSeite).catch(() => ({}));
  }
  return h;
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const r = {};
  const c = await ouvrirCompte(browser, "p-rolle-projektmanager", { pfad: "/projekte" });
  try {
    r.maison = await attendreMaison(c.page);
    await navigieren(c.page, "/projekte");
    // Attente longue et répétée (pas un chrono fixe) : sous charge, la
    // lecture peut rattraper l'écriture après plusieurs secondes.
    let liste = [];
    for (let i = 0; i < 8; i++) {
      await c.page.waitForTimeout(2500);
      liste = await c.page.locator('[data-anker="projekte.projekt"]').evaluateAll((els) => els.map((e) => (e.textContent || "").replace(/\s+/g, " ").trim()));
      if (liste.length) break;
    }
    r.nb_projets = liste.length;
    r.sim_presents = liste.filter((p) => /SIM-[ABC]/.test(p));
    r.titres = liste.map((p) => (p.match(/^📁([^0-9]*?)(?:\d|$)/) || [, p.slice(0, 30)])[1]);
    const dir = dossierPreuve("S023-S026-COMMUN");
    await c.page.screenshot({ path: join(dir, "releve-final-apres-attente.png"), fullPage: true }).catch(() => {});
  } catch (e) { r.erreur = e.message; }
  finally { await fermerCompte(c).catch(() => {}); await browser.close().catch(() => {}); }
  const pfad = join(dossierPreuve("chap5-journal"), `RELEVE-FINAL-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(r, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(r, null, 2));
}
main().catch((e) => { console.error("ECHEC FATAL", e); process.exit(2); });
