// ============================================================
//  T15 · X01 (identité conservée), X09 (trace corrélée), X17 (export réel).
//  Mesure seule : on FILTRE (saisie dans un champ de recherche, aucune
//  mutation) et on TÉLÉCHARGE (lecture). Aucune donnée créée ni modifiée.
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium, STAGING } from "../sim5/comptes.mjs";
import { ankommen, navigieren } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

const SORTIE = join(import.meta.dirname, "..", "..", "evidence", "t15-verlauf-export");
mkdirSync(SORTIE, { recursive: true });
const KONTO = "p-rolle-master";

/** Les entrées de Verlauf visibles, découpées une par une. */
const entrees = (filtre) => {
  const m = document.querySelector("main.main") || document.querySelector("main");
  const t = (m?.innerText || "");
  // une entrée commence par une date-heure « 25.10.2026, 09:14 »
  const parts = t.split(/(?=\d\d\.\d\d\.\d{4}, \d\d:\d\d)/).filter((s) => /^\d\d\.\d\d\.\d{4}, \d\d:\d\d/.test(s));
  const choisies = filtre ? parts.filter((p) => p.includes(filtre)) : parts;
  return { total_visibles: parts.length, retenues: choisies.length,
    echantillon: choisies.slice(0, 8).map((p) => p.replace(/\s+/g, " ").trim().slice(0, 420)),
    entete: t.replace(/\s+/g, " ").slice(0, 700) };
};

const releve = { konto: KONTO, staging: STAGING, horodatage: new Date().toISOString(), mesures: {} };
const executablePath = resoudreCheminChromium();
const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
let c = null;
try {
  c = await ouvrirCompte(browser, KONTO);
  const { page } = c;
  releve.arrivee = await ankommen(page, STAGING, "/");
  releve.build = await page.evaluate(() => (Array.from(document.querySelectorAll("script[src]")).map((x) => x.src).find((u) => /index-[\w-]+\.js/.test(u)) || "").match(/index-[\w-]+\.js/)?.[0] || null);
  console.log("build :", releve.build, "\n");

  await navigieren(page, "/verlauf"); await page.waitForTimeout(3500);
  releve.mesures.ouverture = await page.evaluate(entrees, null);
  console.log("VERLAUF ouverture :", releve.mesures.ouverture.total_visibles, "entrées visibles");
  console.log("  entête :", releve.mesures.ouverture.entete.slice(0, 340), "\n");

  // ---- X01/X09 : filtrer sur les identités SIM5 (« Muster »)
  let cherche = null;
  for (const sel of ["main input[type=search]", "main input[placeholder*='uche']", "main input[type=text]"]) {
    const l = page.locator(sel).first();
    if (await l.count() && await l.isVisible().catch(() => false)) { cherche = l; break; }
  }
  if (cherche) {
    await cherche.fill("Muster"); await page.waitForTimeout(3500);
    releve.mesures.filtre_muster = await page.evaluate(entrees, null);
    console.log(`FILTRE « Muster » : ${releve.mesures.filtre_muster.total_visibles} entrée(s)`);
    for (const e of releve.mesures.filtre_muster.echantillon) console.log("   •", e);
  } else { releve.mesures.filtre_muster = { erreur: "aucun champ de recherche visible trouvé" }; console.log("FILTRE : aucun champ de recherche trouvé"); }
  console.log();

  // ---- X17 : l'export CSV du Verlauf, réellement téléchargé puis analysé
  try {
    const [dl] = await Promise.all([
      page.waitForEvent("download", { timeout: 30000 }),
      page.locator("main button, main a").filter({ hasText: /CSV/ }).first().click(),
    ]);
    const cible = join(SORTIE, dl.suggestedFilename() || "verlauf.csv");
    await dl.saveAs(cible);
    const brut = readFileSync(cible, "utf8");
    const lignes = brut.split(/\r?\n/).filter(Boolean);
    releve.mesures.export = {
      fichier: cible, nom_propose: dl.suggestedFilename(), octets: statSync(cible).size,
      lignes: lignes.length, entete: lignes[0] || null,
      premieres: lignes.slice(1, 6), nomme_une_des_5: /Muster|Beispiel/.test(brut),
    };
    console.log(`X17 EXPORT : « ${dl.suggestedFilename()} », ${statSync(cible).size} octets, ${lignes.length} ligne(s)`);
    console.log("   entête CSV :", (lignes[0] || "").slice(0, 300));
    for (const l of lignes.slice(1, 4)) console.log("   ligne :", l.slice(0, 300));
    console.log("   nomme une des 5 identités SIM5 :", releve.mesures.export.nomme_une_des_5);
  } catch (e) { releve.mesures.export = { erreur: e.message.slice(0, 200) }; console.log("X17 EXPORT : échec —", e.message.slice(0, 160)); }
} catch (e) { releve.erreur = e.message; console.error("ERREUR :", e.message); }
finally { if (c) await fermerCompte(c).catch(() => {}); await browser.close().catch(() => {}); }
const f = join(SORTIE, `verlauf-export-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
writeFileSync(f, JSON.stringify(releve, null, 1));
console.log("\nrelevé écrit :", f);
