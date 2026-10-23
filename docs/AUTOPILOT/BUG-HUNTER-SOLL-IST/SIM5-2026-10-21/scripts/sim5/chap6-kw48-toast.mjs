// ============================================================
//  SIM5-2026-10-21 · CHAPITRE 6 · KW48 retrait, UNE fois sous einsatzleiter,
//  toast lu explicitement (CONSIGNES-SIM5.md, decision relayee 22.10 ~15h).
//  Refus avec motif = la regle (pas un ecart). Toast de succes + relecture
//  "toujours la" = ABW-PLAN-KW48-01 (-> O1). Puis meme geste sous master.
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, wiederholtPruefen, hausInDerSeite } from "./aides.mjs";
import { navigieren } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

const KW48_PFAD = "/plan/kw48-2026";

async function listerLignes(page) {
  return page.evaluate(() => Array.from(document.querySelectorAll('[data-anker="wochenplan.zeile"]'))
    .map((z) => (z.querySelector(".wm-zl-name")?.textContent || "").trim()));
}

async function tenterUneSuppression(page, konto, dir) {
  const r = { konto };
  await wiederholtPruefen(async () => { const h = await page.evaluate(hausInDerSeite); return { ok: h.haus }; }, { timeoutMs: 100000, taktMs: 1000 });
  r.build_servi = await page.evaluate(() => {
    const s = Array.from(document.querySelectorAll("script[src]")).map((x) => x.getAttribute("src"));
    const idx = s.find((x) => /index-.*\.js/.test(x || ""));
    return idx ? idx.replace(/^.*\//, "") : null;
  }).catch(() => null);
  await navigieren(page, KW48_PFAD);
  await page.waitForTimeout(1500);
  const lignesAvant = await listerLignes(page);
  r.lignes_avant = lignesAvant;
  const idx = lignesAvant.findIndex((n) => n === "" || n === "(ohne Namen)");
  r.index_cible = idx;
  if (idx < 0) { r.refus = "aucune ligne orpheline '(ohne Namen)' trouvee — rien a supprimer"; return r; }

  await page.locator('[data-anker="wochenplan.zeile"]').nth(idx).click();
  const ouvert = await wiederholtPruefen(async () => ({ ok: (await page.locator("#k2-detail").count()) > 0 }), { timeoutMs: 8000, taktMs: 300 });
  r.kasten_ouvert = ouvert.ok;
  if (!ouvert.ok) { r.refus = "le Kasten ne s'est pas ouvert"; return r; }
  r.nom_dans_le_detail = await page.locator("#k2-detail .k2-name").inputValue().catch(() => null);

  const btn = page.locator('#k2-detail [data-anker="kasten.baustelle-loeschen"]');
  r.bouton_present = await btn.count();
  await btn.first().click({ timeout: 8000 }).catch((e) => { r.clic_erreur = e.message; });
  await page.waitForTimeout(500);
  const motChamp = page.locator(".frage-box input.frage-voll");
  r.mot_champ_present = await motChamp.count();
  if (r.mot_champ_present) await motChamp.fill("LÖSCHEN");
  const confirme = page.locator(".frage-box button", { hasText: /l.schen|ja\b/i });
  r.boutons_confirmation = await confirme.count();
  if (await confirme.count()) await confirme.first().click({ timeout: 8000 }).catch((e) => { r.confirm_erreur = e.message; });

  // Lecture explicite du toast (App.jsx:3322, [data-testid="toast"]) apres confirmation.
  await page.waitForTimeout(600);
  r.toasts_apres_confirmation = await page.locator('[data-testid="toast"]').allTextContents().catch(() => []);
  await page.waitForTimeout(1500);
  r.toasts_apres_1500ms_de_plus = await page.locator('[data-testid="toast"]').allTextContents().catch(() => []);
  r.k2detail_present_apres = await page.locator("#k2-detail").count();
  await page.screenshot({ path: join(dir, `${konto}-apres-confirmation.png`), fullPage: false }).catch(() => {});

  // Rechargement complet + relecture independante.
  await page.reload({ waitUntil: "domcontentloaded" }).catch(() => {});
  await wiederholtPruefen(async () => { const h = await page.evaluate(hausInDerSeite); return { ok: h.haus }; }, { timeoutMs: 100000, taktMs: 1000 });
  await navigieren(page, KW48_PFAD);
  await page.waitForTimeout(1500);
  r.lignes_apres_reload = await listerLignes(page);
  r.toujours_la = r.lignes_apres_reload.some((n) => n === "" || n === "(ohne Namen)");
  return r;
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const dir = dossierPreuve("KW48-toast");
  const out = { quand: new Date().toISOString(), resultats: [] };
  for (const konto of ["p-rolle-einsatzleiter", "p-rolle-master"]) {
    const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
    const c = await ouvrirCompte(browser, konto, { pfad: "/plan" });
    try {
      const r = await tenterUneSuppression(c.page, konto, dir);
      out.resultats.push(r);
      console.log(`${konto} : ${JSON.stringify(r)}`);
      if (r.refus === "aucune ligne orpheline '(ohne Namen)' trouvee — rien a supprimer") break;
    } catch (e) {
      out.resultats.push({ konto, erreur: e.message });
      console.log(`${konto} : ERREUR ${e.message}`);
    } finally {
      await fermerCompte(c).catch(() => {});
      await browser.close().catch(() => {});
    }
  }
  mkdirSync(dir, { recursive: true });
  const pfad = join(dir, `KW48-toast-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(out, null, 2) + "\n");
  console.log("ECRIT:", pfad);
}
main().catch((e) => { console.error("ECHEC FATAL", e); process.exit(2); });
