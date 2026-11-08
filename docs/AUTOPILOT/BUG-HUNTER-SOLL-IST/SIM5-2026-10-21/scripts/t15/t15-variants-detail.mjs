// ============================================================
//  T15 · LES ORACLES « VARIANTS », un par un, à l'écran.
//  Mesure seule : aucune écriture, aucun objet créé ni modifié.
//    · ADVANCE-*  : un Vorschuss existe-t-il pour M01-M05 ? (/antr)
//    · RATE-AFTER : la ligne de taux de M01 (/loehne)
//    · AZK-CLOSING: l'onglet Zeiterfassung de /lohnmonat
//    · NIGHT-NET  : une Schicht de nuit 22:00-06:00 en KW45 ?
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium, STAGING } from "../sim5/comptes.mjs";
import { ankommen, navigieren } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

const SORTIE = join(import.meta.dirname, "..", "..", "evidence", "t15-variants-detail");
mkdirSync(SORTIE, { recursive: true });
const KONTO = "p-rolle-master";
const NOMS = ["Alice Muster", "Benoit Muster", "Cem Muster", "Daria Muster", "Elena Beispiel"];

/** Toutes les occurrences d'un mot, avec leur contexte. */
const occurrences = (mot, avant = 120, apres = 220) => {
  const m = document.querySelector("main.main") || document.querySelector("main");
  const t = (m?.innerText || "").replace(/\s+/g, " ");
  const out = []; let i = 0;
  while ((i = t.indexOf(mot, i)) !== -1 && out.length < 25) { out.push(t.slice(Math.max(0, i - avant), i + apres)); i += mot.length; }
  return out;
};
/** Les lignes de tableau qui nomment une des 5 identités. */
const lignesDes5 = (noms) => {
  const out = [];
  for (const tr of document.querySelectorAll("main table tbody tr")) {
    const txt = (tr.innerText || "").replace(/\s+/g, " ").trim();
    const qui = noms.find((n) => txt.includes(n));
    if (qui) out.push({ qui, ligne: txt.slice(0, 400), cellules: Array.from(tr.querySelectorAll("td,th")).map((td) => (td.innerText || "").trim()) });
  }
  return out.slice(0, 20);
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

  // ---- ADVANCE-* : un Vorschuss pour M01-M05 ?
  await navigieren(page, "/antr"); await page.waitForTimeout(3200);
  const vors = await page.evaluate(occurrences, "Vorschuss");
  const nomsAntr = await page.evaluate((n) => { const m = document.querySelector("main.main") || document.querySelector("main"); const t = (m?.innerText || ""); return Object.fromEntries(n.map((x) => [x, t.includes(x)])); }, NOMS);
  releve.mesures.advance = { ecran: "/antr", occurrences_vorschuss: vors, les_5_presents: nomsAntr };
  console.log(`ADVANCE-* : /antr — « Vorschuss » x${vors.length}`);
  for (const o of vors) console.log("   …", o.slice(0, 230));
  console.log("   les 5 présents sur l'écran :", JSON.stringify(nomsAntr), "\n");

  // ---- RATE-AFTER : la ligne de taux de M01 (et des 5)
  await navigieren(page, "/loehne"); await page.waitForTimeout(3500);
  const taux = await page.evaluate(lignesDes5, NOMS);
  const guelt = await page.evaluate(occurrences, "Gültig");
  releve.mesures.rate = { ecran: "/loehne", lignes: taux, gueltig_ab: guelt.slice(0, 4) };
  console.log(`RATE-AFTER : /loehne — ${taux.length} ligne(s) nommant une des 5`);
  for (const l of taux) console.log(`   ${l.qui} :`, JSON.stringify(l.cellules).slice(0, 320));
  console.log();

  // ---- AZK-CLOSING : l'onglet Zeiterfassung de /lohnmonat
  await navigieren(page, "/lohnmonat"); await page.waitForTimeout(3200);
  let azk = { onglet_trouve: false };
  try {
    const t = page.locator("main button").filter({ hasText: /Zeiterfassung/ }).first();
    await t.waitFor({ state: "visible", timeout: 6000 }); await t.click(); await page.waitForTimeout(3200);
    azk = { onglet_trouve: true, pfad: await page.evaluate(() => location.pathname),
      azk_occurrences: await page.evaluate(occurrences, "AZK"),
      lignes_des_5: await page.evaluate(lignesDes5, NOMS),
      texte: await page.evaluate(() => ((document.querySelector("main.main") || document.querySelector("main"))?.innerText || "").replace(/\s+/g, " ").slice(0, 2500)) };
  } catch (e) { azk.erreur = e.message.slice(0, 160); }
  releve.mesures.azk = { ecran: "/lohnmonat » Zeiterfassung", ...azk };
  console.log(`AZK-CLOSING : onglet Zeiterfassung ${azk.onglet_trouve ? "ouvert" : "INTROUVABLE : " + azk.erreur}`);
  if (azk.onglet_trouve) { console.log("   AZK x" + (azk.azk_occurrences || []).length, "| lignes des 5 :", (azk.lignes_des_5 || []).length);
    for (const o of (azk.azk_occurrences || []).slice(0, 4)) console.log("   …", o.slice(0, 220));
    console.log("   TEXTE:", (azk.texte || "").slice(0, 700)); }
  console.log();

  // ---- NIGHT-NET : une Schicht de nuit en KW45 ?
  await navigieren(page, "/plan/kw45-2026"); await page.waitForTimeout(4000);
  const nuit = await page.evaluate(() => {
    const m = document.querySelector("main.main") || document.querySelector("main");
    const t = (m?.innerText || "").replace(/\s+/g, " ");
    return { creneaux: Array.from(new Set((t.match(/\d\d:\d\d-\d\d:\d\d/g) || []))).slice(0, 20),
      nacht_22: /22:00-0?6:00/.test(t), mots_nacht: (t.match(/Nacht[^\n]{0,40}/g) || []).slice(0, 6) };
  });
  releve.mesures.night = { ecran: "/plan/kw45-2026", ...nuit };
  console.log("NIGHT-NET : créneaux relevés en KW45 :", JSON.stringify(nuit.creneaux));
  console.log("   22:00-06:00 présent ?", nuit.nacht_22);
} catch (e) { releve.erreur = e.message; console.error("ERREUR :", e.message); }
finally { if (c) await fermerCompte(c).catch(() => {}); await browser.close().catch(() => {}); }
const f = join(SORTIE, `variants-detail-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
writeFileSync(f, JSON.stringify(releve, null, 1));
console.log("\nrelevé écrit :", f);
