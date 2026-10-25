// ============================================================
//  T15 · X04 (mois fermé), X10 (notification), X17 (export d'argent),
//        X19 (origine économique), X20 (frontière humaine/externe).
//  Mesure seule : lectures et téléchargements. Aucun acte d'écriture, et
//  en particulier AUCUN clic sur « Monat schließen » / « Reset » / un
//  bouton d'approbation.
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium, STAGING } from "../sim5/comptes.mjs";
import { ankommen, navigieren } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

const SORTIE = join(import.meta.dirname, "..", "..", "evidence", "t15-transv-b");
mkdirSync(SORTIE, { recursive: true });
const KONTO = "p-rolle-master";

const plein = () => {
  const m = document.querySelector("main.main") || document.querySelector("main");
  return {
    pfad: location.pathname,
    texte: (m?.innerText || "").replace(/\s+/g, " ").trim().slice(0, 6000),
    boutons: Array.from(m.querySelectorAll("button")).map((b) => (b.innerText || "").trim()).filter(Boolean).slice(0, 60),
    refus: Array.from(document.querySelectorAll(".jg-err,[role=alert]")).map((x) => (x.innerText || "").trim()).filter(Boolean).slice(0, 6),
  };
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

  // ---- X19 + X20 : /defizit (Wirtschaft), l'origine économique et la
  //      frontière entre la pièce interne et le fait externe.
  await navigieren(page, "/defizit"); await page.waitForTimeout(3800);
  releve.mesures.defizit = await page.evaluate(plein);
  console.log("=== X19/X20 · /defizit ===");
  console.log(releve.mesures.defizit.texte.slice(0, 2600), "\n");

  // ---- X04 : /monat, l'état des mois et ce que la réouverture EXIGE
  //      (lecture seule : on ne clique NI fermer NI réouvrir).
  await navigieren(page, "/monat"); await page.waitForTimeout(3500);
  const mo = await page.evaluate(plein);
  releve.mesures.monat = mo;
  console.log("=== X04 · /monat (lecture seule) ===");
  const i = mo.texte.indexOf("MONATSABSCHLUSS");
  console.log(mo.texte.slice(i >= 0 ? i : 0, (i >= 0 ? i : 0) + 1400));
  console.log("boutons:", mo.boutons.join(" | ").slice(0, 400), "\n");

  // ---- X10 : les notifications réellement envoyées, et à qui
  await navigieren(page, "/msgs/kw45-2026"); await page.waitForTimeout(3200);
  releve.mesures.msgs = await page.evaluate(plein);
  console.log("=== X10 · /msgs/kw45-2026 ===");
  console.log(releve.mesures.msgs.texte.slice(0, 1200), "\n");

  // ---- X17 (argent) : l'export CSV et l'export DATEV de /lohnmonat
  await navigieren(page, "/lohnmonat"); await page.waitForTimeout(3200);
  releve.mesures.exports = [];
  for (const libelle of ["CSV exportieren", "DATEV-Export"]) {
    try {
      const [dl] = await Promise.all([
        page.waitForEvent("download", { timeout: 25000 }),
        page.locator("main button, main a").filter({ hasText: new RegExp(libelle.split(" ")[0]) }).first().click(),
      ]);
      const cible = join(SORTIE, dl.suggestedFilename() || `${libelle}.csv`);
      await dl.saveAs(cible);
      const brut = readFileSync(cible, "utf8");
      const lignes = brut.split(/\r?\n/).filter(Boolean);
      const r = { libelle, nom: dl.suggestedFilename(), octets: statSync(cible).size, lignes: lignes.length,
        entete: lignes[0] || null, premieres: lignes.slice(1, 8),
        nomme_une_des_5: /Muster|Beispiel/.test(brut) };
      releve.mesures.exports.push(r);
      console.log(`=== X17 · « ${libelle} » -> ${r.nom}, ${r.octets} octets, ${r.lignes} ligne(s)`);
      console.log("   entête :", (r.entete || "").slice(0, 320));
      for (const l of r.premieres.slice(0, 5)) console.log("   ligne  :", l.slice(0, 320));
      console.log("   nomme une des 5 :", r.nomme_une_des_5, "\n");
    } catch (e) { releve.mesures.exports.push({ libelle, erreur: e.message.slice(0, 180) }); console.log(`=== X17 · « ${libelle} » : échec — ${e.message.slice(0, 150)}\n`); }
  }
} catch (e) { releve.erreur = e.message; console.error("ERREUR :", e.message); }
finally { if (c) await fermerCompte(c).catch(() => {}); await browser.close().catch(() => {}); }
const f = join(SORTIE, `transv-b-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
writeFileSync(f, JSON.stringify(releve, null, 1));
console.log("relevé écrit :", f);
