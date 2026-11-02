// ============================================================
//  SIM5-2026-10-21 · CHAPITRE 2 (S008) — Lohnbuchhaltung règle les conditions.
//  TRAIN LOHN, compte p-rolle-lohn (prêté par S2).
//
//  Lit l'écran Stundenlöhne (vue "loehne") sous le compte lohn : un seul
//  tableau filtrable (src/legacy/App.jsx#LohnSaetze), pas d'ancre data-anker
//  dédiée par ligne — on lit le DOM réel (classe .inp.search pour filtrer,
//  lignes de table pour les taux, title pour la composition geerbt/eigen).
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, journalEcrituresPoser, wiederholtPruefen } from "./aides.mjs";
import { navigieren, refusGelesen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";
import { supabaseHosts } from "./garde-reseau.mjs";

const NOMS_ATTENDUS = ["Alice Muster", "Benoit Muster", "Cem Muster", "Daria Muster", "Elena Beispiel"];

function lireBuild(page) {
  return page.evaluate(() => {
    const scripts = Array.from(document.querySelectorAll("script[src]")).map((s) => s.getAttribute("src"));
    const idx = scripts.find((s) => /index-.*\.js/.test(s || ""));
    return idx ? idx.replace(/^.*\//, "") : null;
  }).catch(() => null);
}

async function attendreLoehnePosees(page, { timeoutMs = 60000 } = {}) {
  return wiederholtPruefen(async () => {
    const n = await page.locator("table").count().catch(() => 0);
    return { ok: n > 0 };
  }, { timeoutMs, taktMs: 1500 });
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const hotes = supabaseHosts();
  const r = { konto: "p-rolle-lohn", quand: new Date().toISOString() };
  let c;
  try {
    c = await ouvrirCompte(browser, "p-rolle-lohn", { pfad: "/" });
    const ecritures = [];
    const off = journalEcrituresPoser(c.context, ecritures, { hoteStagingSupabase: hotes.staging });
    r.build_servi = await lireBuild(c.page);

    // Navigation vers la vue "loehne" (Stundenlöhne). Le profil lohn n'a que
    // cette porte (roles.js : lohn -> ["loehne"], pas "stamm").
    r.navigation = await navigieren(c.page, "/loehne").catch((e) => ({ erreur: e.message }));
    r.attente_pose = await attendreLoehnePosees(c.page);

    const dir = dossierPreuve("S008-M0x");

    // Structure brute : table(s) visibles, en-têtes, nombre de lignes.
    const tables = await c.page.locator("table").count().catch(() => 0);
    r.nb_tables = tables;
    await c.page.screenshot({ path: join(dir, "ecran-loehne-brut.png"), fullPage: false }).catch(() => {});

    // Champ de recherche (idiome Bloc 11 : <input className="inp search">).
    const recherche = c.page.locator("input.inp.search").first();
    r.recherche_presente = await recherche.count().then((n) => n > 0).catch(() => false);

    const lireLignesPourFiltre = async (terme) => {
      if (r.recherche_presente) {
        await recherche.fill(terme);
        await c.page.waitForTimeout(700);
      }
      // Chaque ligne = un <tr> de la table des Stundenlöhne. On lit TOUT le
      // texte visible de chaque ligne, plus les attributs title des cellules
      // (composition geerbt/eigen, cf. banc agenten-konf2-S08).
      return c.page.evaluate(() => {
        const tbls = Array.from(document.querySelectorAll("table"));
        const lignes = [];
        for (const t of tbls) {
          for (const tr of t.querySelectorAll("tbody tr")) {
            const texte = (tr.innerText || "").replace(/\s+/g, " ").trim();
            if (!texte) continue;
            const titles = Array.from(tr.querySelectorAll("[title]")).map((e) => e.getAttribute("title"));
            lignes.push({ texte, titles });
          }
        }
        return lignes;
      }).catch(() => []);
    };

    const lignesMuster = await lireLignesPourFiltre("Muster");
    const lignesBeispiel = await lireLignesPourFiltre("Beispiel");
    r.lignes_filtre_muster = lignesMuster;
    r.lignes_filtre_beispiel = lignesBeispiel;
    await c.page.screenshot({ path: join(dir, "table-filtre-muster.png"), fullPage: false }).catch(() => {});
    if (r.recherche_presente) {
      await recherche.fill("Beispiel");
      await c.page.waitForTimeout(700);
      await c.page.screenshot({ path: join(dir, "table-filtre-beispiel.png"), fullPage: false }).catch(() => {});
    }

    const toutesLesLignes = [...lignesMuster, ...lignesBeispiel];
    r.cinq_noms_vus = NOMS_ATTENDUS.filter((n) => toutesLesLignes.some((l) => l.texte.includes(n)));
    r.aucun_nom_etranger = toutesLesLignes.every((l) => NOMS_ATTENDUS.some((n) => l.texte.includes(n)) || !/[A-ZÀ-Ü][a-zà-ü]+\s[A-ZÀ-Ü][a-zà-ü]+/.test(l.texte.split("€")[0] || ""));

    // --- Vue "Lohn (automatisch)" : S008.N01 — ne doit RIEN montrer qui
    // ressemble à une saisie d'heures réalisées, un décompte final ou une
    // Freigabe (ce sont les mots que le contrat nomme pour les distinguer).
    const navAuto = await navigieren(c.page, "/lohnauto").catch((e) => ({ erreur: e.message }));
    r.navigation_lohnauto = navAuto;
    await c.page.waitForTimeout(1200);
    await c.page.screenshot({ path: join(dir, "ecran-lohnauto.png"), fullPage: false }).catch(() => {});
    const texteLohnAuto = await c.page.evaluate(() => (document.body.innerText || "").slice(0, 3000)).catch(() => "");
    r.texte_lohnauto_releve = texteLohnAuto.replace(/\s+/g, " ").trim().slice(0, 1500);
    r.lohnauto_mentionne_freigeben_saisie = /Freigabe geben|Stunden erfassen|Zeiten erfassen|erfasste Stunden eintragen/i.test(texteLohnAuto);
    r.lohnauto_pas_de_bouton_freigeben = await c.page.locator("button", { hasText: /Freigeben/i }).count().then((n) => n === 0).catch(() => null);

    r.refus_lu = await refusGelesen(c.page).catch(() => null);
    r.ecritures = ecritures;
    off();
  } catch (e) {
    r.erreur_en_cours_de_route = e.message;
  } finally {
    if (c) await fermerCompte(c).catch(() => {});
  }
  await browser.close().catch(() => {});
  const dirJ = dossierPreuve("chap2-s008-journal");
  mkdirSync(dirJ, { recursive: true });
  const pfad = join(dirJ, `RESULTATS-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(r, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(r, null, 2));
}
main().catch((e) => { console.error("chap2-s008 : ECHEC FATAL", e); process.exit(2); });
