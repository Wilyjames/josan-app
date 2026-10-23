// Supprime le Kasten "(ohne Namen)" orphelin, reste d'une tentative ratee de
// creation rapide B+C (titre jamais commis). Verifie le nom AVANT de
// supprimer : narefuse si plus d'une ligne sans nom, ou si le nom ne colle pas.
import { chromium } from "@playwright/test";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, wiederholtPruefen, hausInDerSeite } from "./aides.mjs";
import { navigieren } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const dir = dossierPreuve("S027-nettoyage");
  const out = {};
  const c = await ouvrirCompte(browser, "p-rolle-einsatzleiter", { pfad: "/plan" });
  try {
    const posee = await wiederholtPruefen(async () => { const h = await c.page.evaluate(hausInDerSeite); return { ok: h.haus }; }, { timeoutMs: 90000, taktMs: 500 });
    out.maison_posee = posee.ok;
    await navigieren(c.page, "/plan/kw48-2026");
    await c.page.waitForTimeout(2000);
    const lignesVides = c.page.locator('[data-anker="wochenplan.zeile"]', { has: c.page.locator(".wm-zl-name", { hasText: "(ohne Namen)" }) });
    out.nb_lignes_vides = await lignesVides.count();
    if (out.nb_lignes_vides !== 1) {
      out.refus = `attendu exactement 1 ligne "(ohne Namen)", trouve ${out.nb_lignes_vides} — rien supprime par prudence`;
    } else {
      await c.page.locator("#k2-detail").screenshot({ path: join(dir, "avant-suppression.png") }).catch(() => {});
      await lignesVides.first().click();
      const ouvert = await wiederholtPruefen(async () => ({ ok: (await c.page.locator("#k2-detail").count()) > 0 }), { timeoutMs: 10000, taktMs: 300 });
      out.kasten_ouvert = ouvert.ok;
      if (ouvert.ok) {
        out.nom_dans_le_detail = await c.page.locator("#k2-detail .k2-name").inputValue().catch(() => null);
        if (out.nom_dans_le_detail) {
          out.refus = `le Kasten ouvert porte un nom (${out.nom_dans_le_detail}) — ce n'est pas l'orphelin attendu, rien supprime`;
        } else {
          const btn = c.page.locator('#k2-detail [data-anker="kasten.baustelle-loeschen"]');
          out.bouton_present = await btn.count();
          await btn.first().click({ timeout: 8000 }).catch((e) => { out.clic_erreur = e.message; });
          await c.page.waitForTimeout(500);
          // Boite de confirmation (frage(), Bestaetigen.jsx) : le bouton "OK,
          // löschen" reste desactive tant que le mot LÖSCHEN n'est pas tape
          // dans .frage-voll (garde anti double-clic/anti-erreur de la maison).
          const motChamp = c.page.locator(".frage-box input.frage-voll");
          out.mot_champ_present = await motChamp.count();
          if (out.mot_champ_present) await motChamp.fill("LÖSCHEN");
          const confirme = c.page.locator(".frage-box button", { hasText: /l.schen|ja\b/i });
          out.boutons_confirmation = await confirme.count();
          if (await confirme.count()) await confirme.first().click({ timeout: 8000 }).catch((e) => { out.confirm_erreur = e.message; });
          await c.page.waitForTimeout(1500);
          out.k2detail_apres = await c.page.locator("#k2-detail").count();
          await c.page.screenshot({ path: join(dir, "apres-suppression.png"), fullPage: false }).catch(() => {});
        }
      }
    }
    // Relecture finale.
    await c.page.reload({ waitUntil: "domcontentloaded" }).catch(() => {});
    await wiederholtPruefen(async () => { const h = await c.page.evaluate(hausInDerSeite); return { ok: h.haus }; }, { timeoutMs: 90000, taktMs: 500 });
    await navigieren(c.page, "/plan/kw48-2026");
    await c.page.waitForTimeout(2000);
    out.lignes_apres = await c.page.evaluate(() => Array.from(document.querySelectorAll(".wm-zl-name")).map((e) => (e.textContent || "").trim()));
  } catch (e) {
    out.erreur = e.message;
  } finally {
    await fermerCompte(c).catch(() => {});
    await browser.close().catch(() => {});
  }
  mkdirSync(dir, { recursive: true });
  const pfad = join(dir, `NETTOYAGE-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(out, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(out, null, 2));
}
main().catch((e) => { console.error("ECHEC FATAL", e); process.exit(2); });
