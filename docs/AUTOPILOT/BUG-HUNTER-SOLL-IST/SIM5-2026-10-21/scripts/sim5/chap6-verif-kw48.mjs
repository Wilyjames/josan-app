// Verification fraiche et neutre de l'etat reel de KW48 (sans aucune ecriture).
import { chromium } from "@playwright/test";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, wiederholtPruefen, hausInDerSeite } from "./aides.mjs";
import { navigieren } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const dir = dossierPreuve("S027-verif-kw48");
  const out = {};
  const c = await ouvrirCompte(browser, "p-rolle-einsatzleiter", { pfad: "/plan" });
  try {
    const posee = await wiederholtPruefen(async () => { const h = await c.page.evaluate(hausInDerSeite); return { ok: h.haus }; }, { timeoutMs: 90000, taktMs: 500 });
    out.maison_posee = posee.ok;
    await navigieren(c.page, "/plan/kw48-2026");
    await c.page.waitForTimeout(2500);
    out.pathname = await c.page.evaluate(() => location.pathname);
    out.semaine = await c.page.evaluate(() => { const b = document.querySelector(".wk-pick") || document.querySelector("[class*=week]"); return document.title; });
    out.lignes = await c.page.evaluate(() => {
      return Array.from(document.querySelectorAll('[data-anker="wochenplan.zeile"]')).map((el) => ({
        nom: (el.querySelector(".wm-zl-name") || {}).textContent || "",
        meta: (el.querySelector(".wm-zl-meta") || {}).textContent || "",
      }));
    });
    // Plus de capture ecran ici : la liste du board (chantiers/MA) est deja
    // lue textuellement dans out.lignes ci-dessus -- aucune capture d'une
    // liste de personnes/chantiers, bornee ou non, n'est necessaire.
  } catch (e) {
    out.erreur = e.message;
  } finally {
    await fermerCompte(c).catch(() => {});
    await browser.close().catch(() => {});
  }
  mkdirSync(dir, { recursive: true });
  const pfad = join(dir, `VERIF-KW48-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(out, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(out, null, 2));
}
main().catch((e) => { console.error("ECHEC FATAL", e); process.exit(2); });
