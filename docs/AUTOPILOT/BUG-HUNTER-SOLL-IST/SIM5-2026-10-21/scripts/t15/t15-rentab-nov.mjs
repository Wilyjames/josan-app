// T15 · /rentab au MOIS FINANCIER 2026-11 : clic « Monat » puis « › » jusqu'à
// novembre 2026, et lecture des lignes « Musterstadt A/B/C ».
// Mesure seule : les commandes de période ne modifient aucune donnée.
import { chromium } from "@playwright/test";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium, STAGING } from "../sim5/comptes.mjs";
import { ankommen, navigieren } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

const SORTIE = join(import.meta.dirname, "..", "..", "evidence", "t15-rentab-nov");
mkdirSync(SORTIE, { recursive: true });
const KONTO = "p-rolle-master";

const lire = () => {
  const m = document.querySelector("main.main") || document.querySelector("main");
  const txt = (m?.innerText || "");
  // la période affichée : on prend l'entête autour des flèches
  const per = (txt.match(/(Januar|Februar|März|April|Mai|Juni|Juli|August|September|Oktober|November|Dezember)\s+20\d\d/g) || []).slice(0, 4);
  return {
    pfad: location.pathname,
    periodes_vues: per,
    musterstadt: (txt.match(/Musterstadt [ABC][^\n]{0,120}/g) || []).slice(0, 12),
    tableaux: Array.from(document.querySelectorAll("main table")).map((t) => ({
      entetes: Array.from(t.querySelectorAll("thead th")).map((x) => (x.innerText || "").trim()),
      total_lignes: t.querySelectorAll("tbody tr").length,
      lignes_musterstadt: Array.from(t.querySelectorAll("tbody tr")).map((tr) => Array.from(tr.querySelectorAll("td,th")).map((td) => (td.innerText || "").trim())).filter((l) => l.join(" ").includes("Musterstadt")),
      premieres: Array.from(t.querySelectorAll("tbody tr")).slice(0, 4).map((tr) => Array.from(tr.querySelectorAll("td,th")).map((td) => (td.innerText || "").trim())),
    })),
    texte: txt.replace(/\s+/g, " ").trim().slice(0, 1500),
  };
};

const releve = { konto: KONTO, staging: STAGING, horodatage: new Date().toISOString(), passages: [] };
const executablePath = resoudreCheminChromium();
const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
let c = null;
try {
  c = await ouvrirCompte(browser, KONTO);
  const { page } = c;
  releve.arrivee = await ankommen(page, STAGING, "/");
  releve.build = await page.evaluate(() => (Array.from(document.querySelectorAll("script[src]")).map((x) => x.src).find((u) => /index-[\w-]+\.js/.test(u)) || "").match(/index-[\w-]+\.js/)?.[0] || null);
  console.log("build :", releve.build);
  await navigieren(page, "/rentab"); await page.waitForTimeout(3200);

  // 1. granularité « Monat »
  await page.locator("main button").filter({ hasText: /^Monat$/ }).first().click();
  await page.waitForTimeout(3000);
  let e = await page.evaluate(lire);
  releve.passages.push({ passage: "Monat", ...e });
  console.log(`Monat : périodes vues ${JSON.stringify(e.periodes_vues)} | Musterstadt x${e.musterstadt.length}`);

  // 2. avancer jusqu'à novembre 2026 (au plus 4 pas)
  for (let i = 0; i < 4; i++) {
    if (e.periodes_vues.some((p) => /November 2026/.test(p))) break;
    await page.locator("main button").filter({ hasText: /^›$/ }).first().click();
    await page.waitForTimeout(3000);
    e = await page.evaluate(lire);
    releve.passages.push({ passage: `avance-${i + 1}`, ...e });
    console.log(`avance ${i + 1} : périodes vues ${JSON.stringify(e.periodes_vues)} | Musterstadt x${e.musterstadt.length}`);
  }
  console.log("\n--- LIGNES MUSTERSTADT LUES ---");
  for (const mm of e.musterstadt) console.log("  ", mm);
  for (const t of e.tableaux) {
    if (!t.lignes_musterstadt.length) continue;
    console.log("  entêtes:", JSON.stringify(t.entetes));
    for (const l of t.lignes_musterstadt) console.log("   LIGNE", JSON.stringify(l));
  }
  if (!e.musterstadt.length) {
    console.log("  AUCUNE ligne Musterstadt. Premières lignes des tableaux, pour preuve :");
    for (const t of e.tableaux) console.log("   ", JSON.stringify(t.entetes), "total", t.total_lignes, "->", JSON.stringify(t.premieres.slice(0, 2)));
  }
} catch (e) { releve.erreur = e.message; console.error("ERREUR :", e.message); }
finally { if (c) await fermerCompte(c).catch(() => {}); await browser.close().catch(() => {}); }
const f = join(SORTIE, `rentab-nov-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
writeFileSync(f, JSON.stringify(releve, null, 1));
console.log("\nrelevé écrit :", f);
