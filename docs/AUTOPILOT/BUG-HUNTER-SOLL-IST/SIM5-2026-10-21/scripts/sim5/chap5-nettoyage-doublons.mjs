// ============================================================
//  TRAIN LN · NETTOYAGE — mes propres doublons SIM-A/SIM-B/SIM-C, créés par
//  ce même train le 22.10 ~04h00-04h10 : des lectures de /projekte rendaient
//  0 résultat juste après une écriture réussie (write storm / CPU Supabase
//  sous charge, confirmé par 270 PATCH /rest/v1/app_state à 200 pendant que
//  la liste relue restait vide), et le script de mesure, croyant le projet
//  absent, le recréait. Les ÉCRITURES ont donc TOUTES réussi ; rien n'a été
//  perdu — seule la LECTURE mentait pendant quelques secondes. Conséquence :
//  3×SIM-A, 2×SIM-B, 2×SIM-C au lieu d'un seul de chacun.
//  On garde EXACTEMENT un exemplaire de chaque (le premier), on supprime les
//  autres par le geste normal de l'écran (mot LÖSCHEN + motif), jamais une
//  purge directe en base.
// ============================================================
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
async function listeFraiche(page) {
  // Relecture robuste : sous la charge actuelle (write storm observé sur ce
  // même écran), la liste peut rester vide 20-30 s après un rechargement
  // avant de rattraper l'état réel. On n'accepte un compte STABLE (deux
  // lectures d'affilée identiques et non nulles) qu'après un nombre généreux
  // de tentatives, jamais un seul relevé isolé.
  let liste = [];
  let precedent = -1;
  for (let i = 0; i < 15; i++) {
    liste = await page.locator('[data-anker="projekte.projekt"]').evaluateAll((els) => els.map((e) => (e.textContent || "").trim()));
    if (liste.length > 0 && liste.length === precedent) break;
    precedent = liste.length;
    await page.waitForTimeout(2500);
  }
  return liste;
}

async function supprimerUnExemplaire(page, titel, motif) {
  const retour = page.locator('[data-anker="projekte.zurueck"]');
  if (await retour.count()) { await retour.click(); await page.waitForTimeout(600); }
  await page.reload({ waitUntil: "domcontentloaded" }).catch(() => {});
  await attendreMaison(page);
  await navigieren(page, "/projekte");
  await listeFraiche(page);
  // Pas d'ancrage « ^ » : chaque carte commence par l'émoji 📁 avant le
  // titre (« 📁SIM-AKUNDE-MUSTER… ») — un ancrage en tête ne matchait jamais,
  // d'où le « reste: 0 » erroné des deux premières tentatives de nettoyage.
  const cartes = page.locator('[data-anker="projekte.projekt"]', { hasText: titel });
  const n = await cartes.count();
  if (n <= 1) return { reste: n, supprime: false };
  // On garde la PREMIÈRE, on supprime la SECONDE.
  await cartes.nth(1).click();
  await page.waitForTimeout(1000);
  const titreOuvert = await page.locator('[data-anker="projekte.titel"]').innerText({ timeout: 4000 }).catch(() => null);
  if (titreOuvert !== titel) return { reste: n, supprime: false, erreur: `titre ouvert « ${titreOuvert} » ≠ « ${titel} »` };
  await page.locator('[data-anker="pm-projekt-loeschen"]').click();
  await page.waitForTimeout(600);
  // La boîte de confirmation (Bestaetigen.jsx) : mot LÖSCHEN + motif.
  const motifChamp = page.getByLabel(/Grund \(Pflicht\)|Bemerkung/).first();
  await motifChamp.fill(motif).catch(async () => {
    await page.locator("textarea, input.inp").filter({ hasText: "" }).last().fill(motif).catch(() => {});
  });
  const motChamp = page.getByLabel(/Zum Bestätigen dieses Wort eingeben/).first();
  await motChamp.fill("LÖSCHEN");
  await page.waitForTimeout(300);
  await page.locator("button", { hasText: "OK, löschen" }).click();
  await page.waitForTimeout(1500);
  return { reste: n, supprime: true };
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const r = { actions: [] };
  const c = await ouvrirCompte(browser, "p-rolle-projektmanager", { pfad: "/projekte" });
  const motif = "Nettoyage doublon cree par une lecture /projekte instable sous charge (mesure SIM5 train LN, 22.10 ~04h00-04h10) — l'ecriture avait reussi, seule la lecture etait en retard.";
  try {
    r.maison = await attendreMaison(c.page);
    await navigieren(c.page, "/projekte");
    for (const titel of ["SIM-A", "SIM-B", "SIM-C"]) {
      // Répéter tant qu'il reste plus d'un exemplaire (plafond de sécurité 5 tours).
      for (let tour = 0; tour < 5; tour++) {
        const res = await supprimerUnExemplaire(c.page, titel, motif);
        r.actions.push({ titel, tour, ...res });
        if (!res.supprime) break;
      }
    }
    await c.page.reload({ waitUntil: "domcontentloaded" }).catch(() => {});
    await attendreMaison(c.page);
    await navigieren(c.page, "/projekte");
    const finale = await listeFraiche(c.page);
    r.liste_finale_nb = finale.length;
    r.sim_finale = finale.filter((p) => /SIM-[ABC]/.test(p)).map((p) => p.replace(/\s+/g, " ").slice(0, 60));
    await c.page.screenshot({ path: join(dossierPreuve("S023-S026-COMMUN"), "apres-nettoyage-doublons.png"), fullPage: true }).catch(() => {});
  } catch (e) { r.erreur = e.message; r.stack = e.stack; }
  finally { await fermerCompte(c).catch(() => {}); await browser.close().catch(() => {}); }
  const pfad = join(dossierPreuve("chap5-journal"), `NETTOYAGE-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(r, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(r, null, 2));
}
main().catch((e) => { console.error("ECHEC FATAL", e); process.exit(2); });
