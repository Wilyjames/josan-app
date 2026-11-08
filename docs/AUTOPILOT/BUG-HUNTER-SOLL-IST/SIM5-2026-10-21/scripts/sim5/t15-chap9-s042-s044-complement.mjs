// ============================================================
//  T15 · CHAPITRE 9 · Compléments après la première passe S042/S043/S044 :
//   (a) S042-M01 (Alice, krank) : la décision avait échoué — la fenêtre de
//       prévisualisation de l'AU (`.datei-vorschau-bg`) reste ouverte après
//       « AU-Bescheinigung herunterladen » et intercepte le clic sur
//       Bestätigen. On la ferme (Échap, DateiVorschau.jsx:51/89) avant de
//       décider — le verrou lui-même (ouvert/fermé) était déjà confirmé.
//   (b) S044.P03, volet Chefin (GF) : Erfassen telefonisch direct, krank ET
//       urlaub, dates fraîches — non testé dans la première passe.
//   (c) S044.P03, volet Teamleiter : la première passe n'a rien trouvé
//       (toast:null, ligne_trouvee:false) sans lever d'exception — on
//       rejoue avec un diagnostic (présence de la section, texte de page)
//       pour comprendre AVANT de conclure.
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, wiederholtPruefen } from "./aides.mjs";
import { navigieren } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

function toastDe(page) {
  return page.locator('[data-testid="toast"]').first().innerText().catch(() => null);
}
function trouverLigneSure(page, { nom, typ, von }) {
  return page.locator(`[data-anker="teamleiter-antrag-urlaub"][data-typ="${typ}"]`, { hasText: nom }).filter({ hasText: von }).first();
}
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
async function telefonischErfassen(page, { nom, typ, von, bis, notiz }) {
  const o = {};
  await navigieren(page, "/antr");
  const sec = page.locator('[data-anker="verwaltung-abwesenheit-telefonisch"]');
  // Attente PATIENTE (poll jusqu'à 25 s) — le complément précédent a conclu
  // trop vite sur un `count()` immédiat pendant que l'écran affichait encore
  // « Profil wird geladen … », pas un refus de l'app.
  const attente = await wiederholtPruefen(async () => ({ ok: (await sec.count()) > 0 }), { timeoutMs: 25000, taktMs: 800 });
  o.section_presente = !!attente.ok;
  if (!o.section_presente) { o.page_texte = (await page.locator("body").innerText().catch(() => "")).replace(/\s+/g, " ").slice(0, 400); return o; }
  await sec.first().waitFor({ state: "attached", timeout: 20000 });
  const bouton = sec.getByRole("button", { name: /Abwesenheit erfassen/ });
  o.bouton_ouvrir_present = await bouton.count().then((n) => n > 0);
  if (await bouton.count()) await bouton.click();
  await page.waitForTimeout(400);
  o.choix_nom = await josanWahlParLabel(page, "Mitarbeiter", nom);
  const labelArt = typ === "krank" ? "Krankmeldung" : "Urlaub";
  o.choix_art = await josanWahlParLabel(page, "Art", labelArt);
  await sec.locator("label", { hasText: "von" }).locator('input[type="date"]').fill(von);
  await sec.locator("label", { hasText: "bis" }).locator('input[type="date"]').fill(bis || von);
  await sec.locator(".tel-notiz input").fill(notiz);
  await page.waitForTimeout(300);
  const btnErfassen = sec.getByRole("button", { name: /Erfassen/ });
  o.bouton_erfassen_present = await btnErfassen.count().then((n) => n > 0);
  o.bouton_erfassen_disabled = await btnErfassen.isDisabled().catch((e) => "ERR:" + e.message);
  await btnErfassen.click();
  await page.waitForTimeout(1500);
  o.toast = await toastDe(page);
  const ligne = trouverLigneSure(page, { nom, typ, von });
  o.ligne_trouvee = await ligne.count().then((n) => n > 0);
  o.statut_immediat = await ligne.innerText().catch(() => null);
  return o;
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const resultat = { quand: new Date().toISOString() };

  // (a) Rouvrir l'AU (le verrou `seenAU` est un état React local, remis à
  // zéro à chaque chargement de page — confirmé par le complément n°1 :
  // verrou TOUJOURS actif dans une session neuve malgré l'ouverture faite
  // dans la session précédente) PUIS fermer sa prévisualisation AVANT de
  // décider — S042-M01 (Alice, krank, 2026-12-01).
  {
    const o = {};
    const c = await ouvrirCompte(browser, "p-rolle-chefin", { pfad: "/antr" });
    try {
      await navigieren(c.page, "/antr");
      await c.page.locator('[data-anker="antr"]').first().waitFor({ state: "attached", timeout: 20000 });
      const ligne = trouverLigneSure(c.page, { nom: "Alice Muster", typ: "krank", von: "2026-12-01" });
      o.ligne_trouvee = await ligne.count().then((n) => n > 0);
      if (o.ligne_trouvee) {
        const btn = ligne.getByRole("button", { name: /^Bestätigen$/ });
        o.verrou_avant = await btn.isDisabled().catch((e) => "ERR:" + e.message);
        await ligne.locator("button.linkbtn", { hasText: "AU-Bescheinigung herunterladen" }).click();
        await c.page.waitForTimeout(500);
        const previsu = c.page.locator(".datei-vorschau-bg");
        o.previsu_ouverte_apres_clic = await previsu.count().then((n) => n > 0);
        if (o.previsu_ouverte_apres_clic) {
          await c.page.locator('.datei-vorschau button.m-x[aria-label="Schließen"]').click().catch(() => c.page.keyboard.press("Escape"));
          await c.page.waitForTimeout(400);
          o.previsu_fermee = await previsu.count().then((n) => n === 0);
        }
        o.verrou_apres_ouverture_et_fermeture = await btn.isDisabled().catch((e) => "ERR:" + e.message);
        await btn.click();
        await c.page.waitForTimeout(1200);
        o.toast = await toastDe(c.page);
      }
      await c.page.reload({ waitUntil: "domcontentloaded" });
      await navigieren(c.page, "/antr");
      await c.page.locator('[data-anker="antr"]').first().waitFor({ state: "attached", timeout: 20000 });
      o.statut_apres_reload = await trouverLigneSure(c.page, { nom: "Alice Muster", typ: "krank", von: "2026-12-01" }).innerText().catch(() => null);
    } catch (e) { o.erreur = e.message; }
    finally { await fermerCompte(c); }
    resultat.S042_decision_complement = o;
  }

  // (b) S044.P03 volet GF (chefin) — telefonisch direct, krank + urlaub, dates fraîches
  {
    const c = await ouvrirCompte(browser, "p-rolle-chefin", { pfad: "/antr" });
    try {
      resultat.S044_chefin_krank = await telefonischErfassen(c.page, { nom: "Daria Muster", typ: "krank", von: "2026-12-14", bis: "2026-12-14", notiz: "T15 SIM5 S044.P03 — Chefin (GF), krank" });
      resultat.S044_chefin_urlaub = await telefonischErfassen(c.page, { nom: "Daria Muster", typ: "urlaub", von: "2026-12-15", bis: "2026-12-15", notiz: "T15 SIM5 S044.P03 — Chefin (GF), urlaub" });
    } catch (e) { resultat.S044_chefin_erreur = e.message; }
    finally { await fermerCompte(c); }
  }

  // (c) S044.P03 volet Teamleiter — rejoué avec diagnostic
  {
    const c = await ouvrirCompte(browser, "p-rolle-teamleiter", { pfad: "/antr" });
    try {
      resultat.S044_teamleiter_krank_diag = await telefonischErfassen(c.page, { nom: "Elena Beispiel", typ: "krank", von: "2026-12-16", bis: "2026-12-16", notiz: "T15 SIM5 S044.P03 — Teamleiter, krank (rejoué avec diagnostic)" });
    } catch (e) { resultat.S044_teamleiter_erreur = e.message; }
    finally { await fermerCompte(c); }
  }

  await browser.close().catch(() => {});
  const dirJ = dossierPreuve("chap9-journal");
  const pfad = join(dirJ, `complement-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(resultat, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(resultat, null, 2));
}
main().catch((e) => { console.error("complement : ECHEC FATAL", e); process.exit(2); });
