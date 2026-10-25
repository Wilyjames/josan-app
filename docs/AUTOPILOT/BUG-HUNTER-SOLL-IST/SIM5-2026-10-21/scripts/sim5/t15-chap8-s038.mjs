// ============================================================
//  T15 · CHAPITRE 8 · S038 — « Le salarié dépose sa demande » (Urlaub),
//  M04 et M05 (les deux seules instances de ce lot, les trois autres
//  étant couvertes par _chap8-s037-s039-s041.mjs côté Verwaltung/chefin).
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, wiederholtPruefen } from "./aides.mjs";
import { toastsHolen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

const CAS = [
  { konto: "p-sim5-m04", nom: "Daria Muster", id: "M04", von: "2026-11-26", bis: "2026-11-26", anmerkung: "T15 SIM5 25.10 — S038, période d'exercice propre" },
  { konto: "p-sim5-m05", nom: "Elena Beispiel", id: "M05", von: "2026-11-27", bis: "2026-11-27", anmerkung: "T15 SIM5 25.10 — S038, période d'exercice propre" },
];

function lireBuild(page) {
  return page.evaluate(() => {
    const scripts = Array.from(document.querySelectorAll("script[src]")).map((s) => s.getAttribute("src"));
    const idx = scripts.find((s) => /index-.*\.js/.test(s || ""));
    return idx ? idx.replace(/^.*\//, "") : null;
  }).catch(() => null);
}

async function attendre(page, selecteur, timeoutMs = 20000) {
  return wiederholtPruefen(async () => ({ ok: (await page.locator(selecteur).count()) > 0 }), { timeoutMs, taktMs: 600 });
}

async function uneInstance(browser, cas) {
  const o = { id: cas.id };
  const c = await ouvrirCompte(browser, cas.konto, { pfad: "/ma/antr" });
  try {
    o.build_servi = await lireBuild(c.page);
    await attendre(c.page, '[data-anker="ma-antrag-urlaub"]');
    await c.page.locator('[data-anker="ma-antrag-urlaub"]').click();
    const modal = c.page.locator(".modal");
    await modal.waitFor({ state: "visible", timeout: 8000 });

    // « Von »/« Bis » : le <label> et le DatumFeld sont des FRÈRES, mais le
    // filtre div:has(label) ne matche AUCUN conteneur (confirmé par
    // diagnostic ce jour : divs_has_label_Von_count = 0 — aucune <div> n'a
    // les deux en descendance directe exploitable par Playwright ici).
    // Diagnostic confirmé : exactement 2 <input type="date"> dans la modale,
    // dans l'ordre du DOM Von puis Bis (capture d'écran du formulaire relue
    // ce jour : VON à gauche, BIS à droite, même ligne) — on cible par rang.
    const inputsDate = modal.locator('input[type="date"]');
    await inputsDate.nth(0).fill(cas.von);
    await inputsDate.nth(1).fill(cas.bis);
    await modal.locator("textarea").first().fill(cas.anmerkung);
    o.vorlage_bouton_present = await modal.locator("button", { hasText: "Offizielle Vorlage herunterladen" }).count().then((n) => n > 0);
    o.formulaire_imprimable_present = await modal.locator("button", { hasText: "Urlaubsantrag-Formular herunterladen" }).count().then((n) => n > 0);

    await modal.screenshot({ path: join(dossierPreuve("S038-" + cas.id), "formulaire-rempli.png") }).catch(() => {});
    await modal.locator("button.btn-prim", { hasText: "Senden" }).click();
    await wiederholtPruefen(async () => ({ ok: (await c.page.locator(".modal").count()) === 0 }), { timeoutMs: 10000, taktMs: 400 });
    o.modal_fermee_apres_envoi = await c.page.locator(".modal").count().then((n) => n === 0);
    const toasts = await toastsHolen(c.page);
    o.toasts = toasts;

    // P02 : « le statut suit (eingereicht → …) » — relu directement sous
    // « Anträge », la liste des propres demandes du salarié.
    await c.page.waitForTimeout(800);
    // Pas de capture ici : cet écran est celui du MA mais son périmètre
    // exact (uniquement ses propres demandes, ou un tableau plus large)
    // n'est pas vérifié — après l'incident du jour (deux captures de
    // _chap8-s037-s039-s041.mjs montrant le roster RÉEL complet, détruites
    // avant tout commit), le texte scopé suffit comme preuve, pas une image.
    const pageTexte = (await c.page.locator("body").innerText().catch(() => "")).replace(/\s+/g, " ");
    o.eingereicht_visible = /eingereicht/i.test(pageTexte);
  } catch (e) {
    o.erreur = e.message;
  } finally {
    await fermerCompte(c);
  }
  return o;
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const resultat = { quand: new Date().toISOString(), S038: {} };
  try {
    for (const cas of CAS) resultat.S038[cas.id] = await uneInstance(browser, cas);
  } finally {
    await browser.close().catch(() => {});
  }
  const dirJ = dossierPreuve("S038-journal");
  writeFileSync(join(dirJ, `RESULTAT-${new Date().toISOString().replace(/[:.]/g, "-")}.json`), JSON.stringify(resultat, null, 2) + "\n");
  console.log(JSON.stringify(resultat, null, 2));
}
main();
