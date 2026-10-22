// ============================================================
//  SIM5-2026-10-21 · TRAIN MATERIAL · REJEU S069/S072 sur A/B/C REELLES.
//
//  La vague 1 avait joue les sorties (fixture 03-FIXTURE-5-MA.json#material)
//  sur des Baustellen de SUBSTITUTION (A/B/C de la fixture n'existaient pas
//  encore). COORDINATION.md (22.10 07h30, point 4) : « le chapitre 14 se
//  rejoue sur A/B/C des qu'ils existent ». Cette passe rejoue EXACTEMENT les
//  memes quantites de la fixture, sur les VRAIES Baustellen A/B/C (KW45).
//
//  L'article MAT-DUR-01 EXISTE DEJA (cree vague 1) : on ne le recree pas.
//  ⚠ Environnement sous forte charge (22.10 apres-midi) : attentes longues.
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, journalEcrituresPoser, schreibungenAbwarten } from "./aides.mjs";
import { navigieren, refusGelesen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";
import { supabaseHosts } from "./garde-reseau.mjs";

const BUILD_ATTENDU = "index-Bm9QYjqY.js"; // 9fc703d83, pose du soir 22.10 22h10 (fanout) — mis à jour, pas encore joué
const NOMS = { M01: "Alice Muster", M02: "Benoit Muster", M03: "Cem Muster", M04: "Daria Muster", M05: "Elena Beispiel" };
const SITE = {
  M01: "Musterstadt A - déroulement nominal", M02: "Musterstadt A - déroulement nominal",
  M03: "Musterstadt B - imprévus", M04: "Musterstadt B - imprévus",
  M05: "Musterstadt C - évolution de commande",
};
const ISSUES = { M01: 3, M02: 1, M03: 1, M04: 1, M05: 1 };
const ARTIKEL_NOM = "MAT-DUR-01";

function lireBuild(page) {
  return page.evaluate(() => {
    const scripts = Array.from(document.querySelectorAll("script[src]")).map((s) => s.getAttribute("src"));
    const idx = scripts.find((s) => /index-.*\.js/.test(s || ""));
    return idx ? idx.replace(/^.*\//, "") : null;
  }).catch(() => null);
}

async function attendreChargement(page, { maxSecondes = 180 } = {}) {
  for (let i = 0; i < maxSecondes / 5; i++) {
    await page.waitForTimeout(5000);
    const texte = await page.locator("body").innerText().then((t) => t.slice(0, 150)).catch(() => "");
    if (!/wird geladen/i.test(texte)) return true;
  }
  return false;
}

async function waehlenDans(page, wrapperLocator, optionText, { exact = false } = {}) {
  const knopf = wrapperLocator.locator(".jw-knopf").first();
  await knopf.click();
  await page.waitForTimeout(300);
  const opt = page.locator('[role="listbox"] [role="option"]', { hasText: optionText }).first();
  await opt.waitFor({ state: "visible", timeout: 8000 });
  const texte = (await opt.innerText()).trim();
  if (exact && texte !== optionText) throw new Error(`option « ${optionText} » : correspondance partielle trouvée (« ${texte} »)`);
  await opt.click();
  await page.waitForTimeout(250);
}

async function inventarLigne(page, nom) {
  return page.locator('[data-anker="mat.inventar"] table tbody tr', { hasText: nom }).first();
}

async function verfuegbarDe(page, nom) {
  const ligne = await inventarLigne(page, nom);
  if (!(await ligne.count())) return null;
  const cols = await ligne.locator("td").allInnerTexts();
  return { gesamt: cols[3], draussen: cols[4], defekt: cols[5], verfuegbar: cols[6] };
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const hotes = supabaseHosts();
  const R = { quand: new Date().toISOString() };
  const c = await ouvrirCompte(browser, "p-rolle-material", { pfad: "/material" });
  const ecritures = [];
  const off = journalEcrituresPoser(c.context, ecritures, { hoteStagingSupabase: hotes.staging });
  try {
    const nav = await navigieren(c.page, "/material");
    R.navigation = nav;
    const charge = await attendreChargement(c.page);
    R.charge_dans_les_temps = charge;
    if (!charge) throw new Error("écran Material toujours « wird geladen » après 180s — environnement trop chargé, arrêt sans écriture.");

    R.build_servi = await lireBuild(c.page);
    if (R.build_servi !== BUILD_ATTENDU) {
      R.arret = `build_servi « ${R.build_servi} » ≠ attendu « ${BUILD_ATTENDU} » — ARRET.`;
      throw new Error(R.arret);
    }

    await c.page.locator('[data-anker="mat-volet-bestand"]').click();
    await c.page.waitForTimeout(1500);
    R.etat_avant = await verfuegbarDe(c.page, ARTIKEL_NOM);
    const dir = dossierPreuve("chap14-ausgabe-abc-reelles");
    await (await inventarLigne(c.page, ARTIKEL_NOM)).screenshot({ path: join(dir, "etat-avant.png") }).catch(() => {});

    const s069 = {};
    let cumul = 0;
    for (const ma of ["M01", "M02", "M03", "M04", "M05"]) {
      const inst = { destinataire: NOMS[ma], site: SITE[ma], quantite: ISSUES[ma] };
      try {
        const avant = await verfuegbarDe(c.page, ARTIKEL_NOM);
        inst.verfuegbar_avant = avant;
        await c.page.getByRole("button", { name: /QR-Verfolgung/ }).click();
        await c.page.waitForTimeout(1200);
        await c.page.locator("button", { hasText: /^📦 Artikel$/ }).first().click();
        await c.page.waitForTimeout(1000);
        const carte = c.page.locator(".mat-qr-karte", { hasText: ARTIKEL_NOM }).first();
        await carte.locator('[data-anker="material-ausgeben-direkt"]').click();
        await c.page.waitForTimeout(600);
        await c.page.getByRole("button", { name: /Materialausgabe starten/ }).click();
        await c.page.waitForTimeout(500);
        const form = c.page.locator(".mat-aktion-sheet .fp-form");
        await waehlenDans(c.page, form.locator('label:has-text("Baustelle")').first(), SITE[ma]);
        await form.locator('label:has-text("Menge") input').fill(String(ISSUES[ma]));
        await waehlenDans(c.page, form.locator('label:has-text("Wer nimmt es mit")').first(), NOMS[ma], { exact: false });
        const grundLabel = c.page.locator('.mat-aktion-sheet .fp-form label:has-text("Warum NICHT ein Eingeplanter")');
        if (await grundLabel.count()) {
          await grundLabel.locator("input").fill("SIM5 ch.14 (train Material) — rejeu sur Baustelle réelle A/B/C, vague 2");
        }
        inst.grund_exige = await grundLabel.count() > 0;
        await c.page.screenshot({ path: join(dir, `formulaire-${ma}.png`) }).catch(() => {});
        const bouton = c.page.locator('.mat-aktion-sheet .fp-form button:has-text("Ausgabe verbindlich buchen")');
        inst.bouton_actif = await bouton.isEnabled().catch(() => null);
        await bouton.click();
        inst.ecriture = await schreibungenAbwarten(c.page, { timeoutMs: 40000 });
        await c.page.waitForTimeout(1000);
        inst.refus = await refusGelesen(c.page).catch(() => null);
        await navigieren(c.page, "/material");
        await c.page.locator('[data-anker="mat-volet-bestand"]').click();
        await c.page.waitForTimeout(1000);
        const apres = await verfuegbarDe(c.page, ARTIKEL_NOM);
        inst.verfuegbar_apres = apres;
        cumul += ISSUES[ma];
        inst.delta_observe = avant && apres ? (Number(String(avant.verfuegbar).replace(/\D/g, "")) - Number(String(apres.verfuegbar).replace(/\D/g, ""))) : null;
        inst.delta_conforme = inst.delta_observe === ISSUES[ma];
      } catch (e) { inst.erreur = e.message; }
      s069[ma] = inst;
    }
    R.s069 = s069;
    R.s069_cumul_joue = cumul;

    // --- Vérification après rechargement complet ---
    await c.page.reload({ waitUntil: "domcontentloaded" });
    await attendreChargement(c.page);
    await navigieren(c.page, "/material");
    await c.page.locator('[data-anker="mat-volet-bestand"]').click();
    await c.page.waitForTimeout(1200);
    R.etat_apres_reload = await verfuegbarDe(c.page, ARTIKEL_NOM);
    await (await inventarLigne(c.page, ARTIKEL_NOM)).screenshot({ path: join(dir, "etat-apres-reload.png") }).catch(() => {});

    // --- Journal : nos trois Baustellen réelles doivent apparaître ---
    await c.page.getByRole("button", { name: /QR-Verfolgung/ }).click().catch(() => {});
    await c.page.waitForTimeout(1000);
    const journalTab = c.page.locator("button", { hasText: /^📜? ?Journal$|Journal/ });
    if (await journalTab.count()) {
      await journalTab.first().click();
      await c.page.waitForTimeout(1000);
      const lignes = await c.page.locator('[data-anker="material.journal.liste"] tbody tr').evaluateAll(
        (rows) => rows.slice(0, 20).map((tr) => tr.innerText.replace(/\s+/g, " ").trim()));
      R.journal_contient_nos_baustellen = ["Musterstadt A", "Musterstadt B", "Musterstadt C"].map((s) => ({
        site: s, present: lignes.some((l) => l.includes(s)),
      }));
      await c.page.screenshot({ path: join(dir, "journal.png") }).catch(() => {});
    }

    R.ecritures = ecritures;
    R.ok = true;
  } catch (e) {
    R.erreur_fatale = e.message; R.stack = e.stack;
  } finally {
    off();
    await fermerCompte(c).catch(() => {});
  }
  await browser.close().catch(() => {});
  const dirJ = dossierPreuve("chap14-ausgabe-abc-reelles");
  mkdirSync(dirJ, { recursive: true });
  const pfad = join(dirJ, `RESULTATS-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(R, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(R, null, 2));
}
main().catch((e) => { console.error("chap14-ausgabe-abc-reelles : ECHEC FATAL", e); process.exit(2); });
