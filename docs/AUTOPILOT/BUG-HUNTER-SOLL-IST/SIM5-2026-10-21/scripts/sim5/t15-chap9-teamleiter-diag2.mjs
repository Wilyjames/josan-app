// ============================================================
//  T15 · CHAPITRE 9 · S044.P03, volet Teamleiter — DEUXIÈME contre-épreuve.
//  Deux passages (première passe + complément) ont vu le formulaire
//  s'ouvrir, se remplir et le bouton Erfassen être cliquable/activé, mais
//  AUCUN toast ni AUCUNE ligne ensuite. Avant tout verdict : la console du
//  navigateur et les réponses réseau de l'écriture, pas une troisième
//  répétition aveugle du même geste.
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, wiederholtPruefen } from "./aides.mjs";
import { navigieren } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

async function josanWahlParLabel(page, labelTexte, cibleTexte, { timeoutMs = 8000 } = {}) {
  const label = page.locator("label", { hasText: labelTexte }).first();
  const knopf = label.locator(".jw-knopf").first();
  await knopf.waitFor({ state: "visible", timeout: timeoutMs });
  await knopf.click();
  await page.waitForTimeout(250);
  const id = await knopf.getAttribute("aria-controls");
  if (!id) return { ok: false, grund: `aria-controls absent après clic sur « ${labelTexte} »` };
  const blatt = page.locator(`[id="${id}"]`);
  const ouverte = await blatt.first().waitFor({ state: "visible", timeout: timeoutMs }).then(() => true).catch(() => false);
  if (!ouverte) return { ok: false, grund: `la feuille de « ${labelTexte} » ne s'est pas ouverte` };
  const option = blatt.locator('[role="option"]', { hasText: cibleTexte }).first();
  const trouve = await option.count().then((n) => n > 0);
  if (!trouve) { await knopf.click().catch(() => {}); return { ok: false, grund: `option « ${cibleTexte} » introuvable sous « ${labelTexte} »` }; }
  await option.click();
  return { ok: true };
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const resultat = { quand: new Date().toISOString() };
  const c = await ouvrirCompte(browser, "p-rolle-teamleiter", { pfad: "/antr" });
  const consoleMsgs = [];
  const pageErrors = [];
  const reponsesEcriture = [];
  c.page.on("console", (m) => { if (m.type() === "error" || m.type() === "warning") consoleMsgs.push({ type: m.type(), text: m.text() }); });
  c.page.on("pageerror", (e) => pageErrors.push(String(e)));
  c.page.on("response", (r) => {
    const u = r.url();
    if (/supabase|rest\/v1|rpc/.test(u)) reponsesEcriture.push({ url: u.replace(/^https?:\/\/[^/]+/, ""), status: r.status(), methode: r.request().method() });
  });
  try {
    await navigieren(c.page, "/antr");
    const sec = c.page.locator('[data-anker="verwaltung-abwesenheit-telefonisch"]');
    await wiederholtPruefen(async () => ({ ok: (await sec.count()) > 0 }), { timeoutMs: 25000, taktMs: 800 });
    const bouton = sec.getByRole("button", { name: /Abwesenheit erfassen/ });
    if (await bouton.count()) await bouton.click();
    await c.page.waitForTimeout(400);
    resultat.choix_nom = await josanWahlParLabel(c.page, "Mitarbeiter", "Cem Muster");
    resultat.choix_art = await josanWahlParLabel(c.page, "Art", "Krankmeldung");
    await sec.locator("label", { hasText: "von" }).locator('input[type="date"]').fill("2026-12-17");
    await sec.locator("label", { hasText: "bis" }).locator('input[type="date"]').fill("2026-12-17");
    await sec.locator(".tel-notiz input").fill("T15 SIM5 S044.P03 — Teamleiter, deuxième contre-épreuve avec capture console/réseau");
    await c.page.waitForTimeout(300);
    reponsesEcriture.length = 0; // ne garder que ce qui suit le clic
    const btnErfassen = sec.getByRole("button", { name: /Erfassen/ });
    await btnErfassen.click();
    // Attente LONGUE et interrogée, comme les contre-épreuves précédentes.
    const r = await wiederholtPruefen(async () => {
      const t = await c.page.locator('[data-testid="toast"]').first().innerText().catch(() => null);
      return { ok: !!t, toast: t };
    }, { timeoutMs: 15000, taktMs: 1000 });
    resultat.resultat_apres_attente = r;
    resultat.console_erreurs_avertissements = consoleMsgs;
    resultat.page_errors = pageErrors;
    resultat.reponses_reseau_ecriture = reponsesEcriture;
  } catch (e) { resultat.erreur = e.message; }
  finally { await fermerCompte(c); await browser.close().catch(() => {}); }

  const dirJ = dossierPreuve("chap9-journal");
  const pfad = join(dirJ, `teamleiter-diag2-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(resultat, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(resultat, null, 2));
}
main().catch((e) => { console.error("teamleiter-diag2 : ECHEC FATAL", e); process.exit(2); });
