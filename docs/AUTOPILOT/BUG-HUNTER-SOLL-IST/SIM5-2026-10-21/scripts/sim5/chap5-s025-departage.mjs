// ============================================================
//  TRAIN LN · BLANC-LN-S025-02 (depart age 22.10 ~15h) — p-rolle-projektmanager
//  /projekte, SIM-C, Machbarkeit prüfen.
//
//  CE QUE CE SCRIPT TRANCHE. machbarkeit() (src/lib/zwilling/machbarkeit.js)
//  construit `stand.fehlendeQuellen` et `stand.zeitraum` AVANT le court-circuit
//  qui rend `zeilen: null` (« Kein Ergebnis ») — ces deux faits restent donc
//  lisibles À L'ÉCRAN même quand le panneau affiche « Kein Ergebnis » :
//    · [data-anker="machbarkeit.stand"] porte des puces orange
//      « Nicht gelesen: <Quelle> » pour CHAQUE source manquante parmi
//      weeks/stammdaten/antraege/schulungen/maDokumente/qualis/verf ;
//    · le même bloc affiche la plage de dates lue SI naechte.length > 0 —
//      son ABSENCE signifie que le Zeitraum (von/bis) ou la Funktion n'a
//      pas ete lu par le moteur (naechte.length===0 ou funktionen.length===0),
//      PAS un probleme de Wochenplan/Stammdaten malgre le texte du message.
//  On relit ces deux faits EXACTEMENT, releve reseau des ecritures jointes
//  (aucune n'est censee partir : machbarkeit() est pure, calcul client).
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, hausInDerSeite } from "./aides.mjs";
import { navigieren, refusGelesen, waehlen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

async function attendreMaison(page) {
  const deadline = Date.now() + 90000;
  let h = await page.evaluate(hausInDerSeite).catch(() => ({}));
  while (!h.haus && !h.profilwahl && !h.formular && Date.now() < deadline) {
    await page.waitForTimeout(500);
    h = await page.evaluate(hausInDerSeite).catch(() => ({}));
  }
  return h;
}
async function buildServi(page) {
  return page.evaluate(() => {
    const s = Array.from(document.querySelectorAll("script[src]")).map((x) => x.getAttribute("src"));
    const idx = s.find((x) => /index-.*\.js/.test(x || ""));
    return idx ? idx.replace(/^.*\//, "") : null;
  }).catch(() => null);
}
function iso(d) { return d.toISOString().slice(0, 10); }

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const r = { konto: "p-rolle-projektmanager" };
  const c = await ouvrirCompte(browser, "p-rolle-projektmanager", { pfad: "/projekte" });
  const dir = dossierPreuve("S025-departage");

  // Relevé réseau : chaque requête d'écriture (tolère GET aussi, pour voir
  // si quoi que ce soit part lors du clic « prüfen » — ne devrait rien faire).
  const requetes = [];
  c.page.on("request", (req) => {
    const url = req.url();
    if (/supabase\.co\/(rest|auth)\/v1\//.test(url)) {
      requetes.push({ methode: req.method(), url: url.replace(/^https?:\/\/[^/]+/, ""), t: Date.now() });
    }
  });

  try {
    r.maison = await attendreMaison(c.page);
    r.build_servi = await buildServi(c.page);
    await navigieren(c.page, "/projekte");
    await c.page.waitForTimeout(2000);

    const carte = c.page.locator('[data-anker="projekte.projekt"]', { hasText: "SIM-C" }).first();
    await carte.click();
    await c.page.waitForTimeout(1500);
    r.titre_ouvert = await c.page.locator('[data-anker="projekte.titel"]').innerText({ timeout: 5000 }).catch(() => null);

    const mbk = c.page.locator('[data-anker="machbarkeit.panel"]');
    await mbk.scrollIntoViewIfNeeded().catch(() => {});
    await c.page.waitForTimeout(500);

    const heute = new Date();
    const dans14 = new Date(Date.now() + 14 * 86400000);
    r.von_saisi = iso(heute);
    r.bis_saisi = iso(dans14);
    await mbk.locator("label", { hasText: "Baustelle" }).locator("input").fill("SIM-C Musterstadt");
    await mbk.locator("label", { hasText: "Uhrzeit" }).locator("input").fill("08:00-16:30");
    await mbk.locator("label", { hasText: "von" }).locator("input").fill(r.von_saisi);
    await mbk.locator("label", { hasText: "bis" }).locator("input").fill(r.bis_saisi);
    await c.page.waitForTimeout(300);

    // Fonction choisie PAR LIBELLE VISIBLE (JosanWahl, ancre absente sur ce
    // champ -- BLANC-LN-S025-01, contournement deja nomme) : waehlen() sur
    // le conteneur .mbk-funktion, jamais selectOption.
    const funkLabel = mbk.locator("label.mbk-funktion").first();
    await funkLabel.locator(".jw-knopf").click();
    await c.page.waitForTimeout(500);
    const feuille = c.page.locator(".jw-blatt").first();
    const option150 = feuille.locator('button[role="option"]', { hasText: "150 SA" }).first();
    r.option_150_sa_presente = await option150.count();
    if (r.option_150_sa_presente) await option150.click();
    await c.page.waitForTimeout(300);
    r.funktion_affichee = await funkLabel.locator(".jw-wert").innerText({ timeout: 2000 }).catch(() => null);
    await funkLabel.locator('input[type="number"]').fill("1");
    await c.page.waitForTimeout(300);

    // Relire les valeurs RÉELLEMENT dans les champs AVANT de cliquer prüfen
    // (GeduldigesFeld peut rester vide en silence — regle de la campagne).
    r.von_relu_avant_clic = await mbk.locator("label", { hasText: "von" }).locator("input").inputValue().catch(() => null);
    r.bis_relu_avant_clic = await mbk.locator("label", { hasText: "bis" }).locator("input").inputValue().catch(() => null);
    r.baustelle_relue_avant_clic = await mbk.locator("label", { hasText: "Baustelle" }).locator("input").inputValue().catch(() => null);

    await c.page.screenshot({ path: join(dir, "avant-pruefen.png"), fullPage: true }).catch(() => {});

    const seuilReseau = requetes.length;
    await c.page.locator('[data-anker="machbarkeit.pruefen"]').click();
    await c.page.waitForTimeout(2500);
    r.requetes_pendant_pruefen = requetes.slice(seuilReseau);

    const stand = c.page.locator('[data-anker="machbarkeit.stand"]');
    r.stand_present = await stand.count();
    r.stand_texte = await stand.innerText({ timeout: 3000 }).catch(() => null);
    r.puces_nicht_gelesen = await stand.locator(".kf-chip.orange").evaluateAll((els) =>
      els.map((e) => (e.textContent || "").trim()));
    r.zeitraum_affiche = await stand.locator(".fns", { hasText: "→" }).count();
    r.zeitraum_texte = r.zeitraum_affiche ? await stand.locator(".fns", { hasText: "→" }).innerText({ timeout: 2000 }).catch(() => null) : null;

    r.kein_ergebnis_present = await c.page.locator('.hint', { hasText: "Kein Ergebnis" }).count();
    r.tabelle_presente = await c.page.locator('[data-anker="machbarkeit.tabelle"]').count();

    await c.page.screenshot({ path: join(dir, "apres-pruefen.png"), fullPage: true }).catch(() => {});
    r.refus = await refusGelesen(c.page).catch(() => null);
  } catch (e) { r.erreur = e.message; r.stack = e.stack; }
  finally { await fermerCompte(c).catch(() => {}); await browser.close().catch(() => {}); }
  const pfad = join(dossierPreuve("S025-departage"), `releve-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(r, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(r, null, 2));
}
main().catch((e) => { console.error("ECHEC FATAL", e); process.exit(2); });
