// ============================================================
//  SIM5-2026-10-21 · ISTZEITEN — EXPLORATION (lecture seule, aucune
//  ecriture) avant le geste de saisie. Ecran reel (feature-istzeiten-
//  zentral, train 2) : /durchfuehrung -> onglet "Zeiterfassung"
//  (data-anker="df-volet-zeit"), lignes data-anker="ze-zeile", colonnes
//  ze-ist-von/ze-ist-bis/ze-ist-speichern/ze-ist-freigeben.
//  Objectif : trouver, pour chacun des 5 sujets du jeu, les Schichten
//  d'OCTOBRE visibles sur ce staging (la fixture locale n'a que novembre),
//  et l'etat actuel de leur Ist (avant toute saisie).
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, wiederholtPruefen, hausInDerSeite, waehlen, navigieren } from "./aides.mjs";

const NOMS_PERMIS = ["Alice Muster", "Benoit Muster", "Cem Muster", "Daria Muster", "Elena Beispiel"];
// KW 40..44 couvrent septembre-fin -> octobre 2026 (KW45 = 02-06.11.2026, calendrier fige connu).
const SEMAINES_A_ESSAYER = ["37", "38", "39", "45", "46"];

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const dir = dossierPreuve("ISTZEITEN-EXPLORATION");
  const out = { quand_debut: new Date().toISOString(), semaines: [] };
  const c = await ouvrirCompte(browser, "p-rolle-einsatzleiter", { pfad: "/plan" });
  try {
    await wiederholtPruefen(async () => { const h = await c.page.evaluate(hausInDerSeite); return { ok: h.haus }; }, { timeoutMs: 90000, taktMs: 1000 });
    out.build_servi = await c.page.evaluate(() => {
      const s = Array.from(document.querySelectorAll("script[src]")).map((x) => x.getAttribute("src"));
      const idx = s.find((x) => /index-.*\.js/.test(x || ""));
      return idx ? idx.replace(/^.*\//, "") : null;
    }).catch(() => null);

    const nav = await navigieren(c.page, "/durchfuehrung");
    out.navigation_durchfuehrung = nav;
    if (!nav.ok) throw new Error(`navigation /durchfuehrung refusee : ${nav.grund}`);
    await c.page.waitForTimeout(600);

    const zeitBtn = c.page.locator('[data-anker="df-volet-zeit"]').first();
    out.onglet_zeiterfassung_present = await zeitBtn.count();
    if (!out.onglet_zeiterfassung_present) throw new Error("onglet Zeiterfassung absent");
    await zeitBtn.click({ timeout: 5000 });
    await c.page.waitForTimeout(600);
    out.ecran_present = await c.page.locator('[data-anker="ze-schirm"]').count();

    for (const kw of SEMAINES_A_ESSAYER) {
      const sel = await waehlen(c.page, ".wp", ["KW", kw], { timeoutMs: 8000 }).catch((e) => ({ ok: false, grund: e.message }));
      await c.page.waitForTimeout(700);
      const wpTexte = await c.page.locator(".wp").first().innerText().catch(() => null);
      const nLignes = await c.page.locator('[data-anker="ze-zeile"]').count().catch(() => 0);
      const lignesDetail = [];
      for (let i = 0; i < nLignes; i++) {
        const ligne = c.page.locator('[data-anker="ze-zeile"]').nth(i);
        const nom = await ligne.locator(".ze-person .ze-name").first().innerText().catch(() => "");
        if (!NOMS_PERMIS.includes(nom.trim())) continue;
        const plan = await ligne.locator(".ze-plan").first().innerText().catch(() => "");
        const von = await ligne.locator('[data-anker="ze-ist-von"]').first().inputValue().catch(() => null);
        const bis = await ligne.locator('[data-anker="ze-ist-bis"]').first().inputValue().catch(() => null);
        lignesDetail.push({ i, nom: nom.trim(), plan: plan.replace(/\s+/g, " ").trim(), ist_von_actuel: von, ist_bis_actuel: bis });
      }
      out.semaines.push({ kw, selection: sel, wp_texte: wpTexte, n_lignes_total: nLignes, lignes_sujets_du_jeu: lignesDetail });
      // Capture CADREE de l'ecran filtre (jamais plein ecran d'une liste de personnes) -- juste le filtre + une ligne au besoin, pas toute la liste.
    }
    await c.page.screenshot({ path: join(dir, "ze-filtre-cadre.png"), fullPage: false, clip: { x: 0, y: 0, width: 600, height: 300 } }).catch(() => {});

    out.quand_fin = new Date().toISOString();
  } catch (e) {
    out.erreur_fatale = e.message;
    await c.page.screenshot({ path: join(dir, "echec.png"), fullPage: true }).catch(() => {});
  } finally {
    await fermerCompte(c).catch(() => {});
    await browser.close().catch(() => {});
  }
  mkdirSync(dir, { recursive: true });
  const pfad = join(dir, `exploration-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(out, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(out, null, 2));
}
main().catch((e) => { console.error("ECHEC FATAL", e); process.exit(2); });
