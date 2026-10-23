// Test differentiel : le bouton "+ Baustelle" DU HAUT (addB, src/legacy/App.jsx:8161,
// classe .btn-dark) fonctionne-t-il, alors que celui du bas (.wm-linie-neu .wm-slot,
// addForDay) ne produit aucun effet ? Les deux partagent mut()/openKasten().
import { chromium } from "@playwright/test";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, wiederholtPruefen, hausInDerSeite } from "./aides.mjs";
import { navigieren } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const dir = dossierPreuve("S027-test-bouton-haut");
  const out = {};
  const c = await ouvrirCompte(browser, "p-rolle-einsatzleiter", { pfad: "/plan" });
  const consoleMsgs = [];
  c.page.on("console", (m) => { if (m.type() === "error") consoleMsgs.push(m.text()); });
  c.page.on("pageerror", (e) => consoleMsgs.push(`pageerror: ${e.message}`));
  try {
    const posee = await wiederholtPruefen(async () => { const h = await c.page.evaluate(hausInDerSeite); return { ok: h.haus }; }, { timeoutMs: 90000, taktMs: 500 });
    out.maison_posee = posee.ok;
    await navigieren(c.page, "/plan");
    await c.page.waitForTimeout(1500);
    // Le bouton du haut : <button className="btn-dark" onClick={addB}>+ Baustelle</button>
    const boutons = c.page.locator("button.btn-dark", { hasText: "Baustelle" });
    out.nb_boutons_haut = await boutons.count();
    if (out.nb_boutons_haut > 0) {
      await boutons.first().scrollIntoViewIfNeeded().catch(() => {});
      await boutons.first().click({ timeout: 10000 }).catch((e) => { out.clic_erreur = e.message; });
      const p = await wiederholtPruefen(async () => ({ ok: (await c.page.locator("#k2-detail").count()) > 0 }), { timeoutMs: 10000, taktMs: 300 });
      out.kasten_ouvert_bouton_haut = p.ok;
      await c.page.locator("#k2-detail").screenshot({ path: join(dir, "apres-clic-bouton-haut.png") }).catch(() => {});
      if (p.ok) {
        out.nom_vide_initial = await c.page.locator("#k2-detail .k2-name").inputValue().catch(() => null);
        out.k2_empty_present = await c.page.locator("#k2-detail .k2-empty").count();
      }
    }
    out.console_messages = consoleMsgs;
  } catch (e) {
    out.erreur = e.message;
  } finally {
    await fermerCompte(c).catch(() => {});
    await browser.close().catch(() => {});
  }
  mkdirSync(dir, { recursive: true });
  const pfad = join(dir, `TEST-BOUTON-HAUT-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(out, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(out, null, 2));
}
main().catch((e) => { console.error("ECHEC FATAL", e); process.exit(2); });
