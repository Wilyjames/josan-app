// ============================================================
//  T15 · CHAPITRE 14 · CONTRÔLE DE S069 — LECTURE SEULE.
//  Le relevé de S069 laisse un fait en suspens : M02 n'a rendu aucun
//  toast et M03 a échoué sur un clic, alors que le stock montre
//  « Draußen 8 » = QUATRE sorties de 2. Laquelle des deux a abouti ?
//  On ne le devine pas : on lit les mouvements de NOTRE article, un par
//  un, avec leur destinataire — c'est aussi ce que P01 et P03 demandent
//  (chantier, quantité, destinataire, mode, relus).
//  §7 : le journal porte tous les mouvements du staging. On ne relève
//  QUE les lignes qui nomment notre article, jamais la table entière.
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve } from "./aides.mjs";

const NOM = "T15 SIM5 — Artikel d'exercice";
const MA = ["Alice Muster", "Benoit Muster", "Cem Muster", "Daria Muster", "Elena Beispiel"];
const out = { quand: new Date().toISOString(), build_servi_debut: null, build_servi_fin: null, lignes: [], par_destinataire: {}, ligne_inventaire: null };
const buildServi = (page) => page.evaluate(() => {
  const s = [...document.querySelectorAll("script[src]")].map((x) => x.src);
  return (s.map((u) => (u.match(/index-[A-Za-z0-9_-]+\.js/) || [])[0]).filter(Boolean))[0] || null;
});

const browser = await chromium.launch({ executablePath: resoudreCheminChromium(), headless: true });
let c = null;
const preuves = dossierPreuve("S069");
try {
  c = await ouvrirCompte(browser, "p-rolle-material", { pfad: "/material" });
  const page = c.page;
  await page.waitForLoadState("networkidle", { timeout: 60000 }).catch(() => {});
  out.build_servi_debut = await buildServi(page);
  console.log("  build servi (début) :", out.build_servi_debut);

  // la ligne d'inventaire
  await page.locator('[data-anker="mat-volet-bestand"]').click();
  await page.locator('[data-anker="mat.inventar"]').first().waitFor({ state: "visible", timeout: 20000 });
  await page.waitForTimeout(1200);
  out.ligne_inventaire = await page.locator("tr").filter({ hasText: NOM }).first().innerText().catch(() => null);
  console.log("  inventaire :", JSON.stringify(out.ligne_inventaire));

  // le journal des mouvements, restreint à NOTRE article
  await page.locator('button:has-text("QR-Verfolgung")').click();
  await page.waitForTimeout(1800);
  await page.locator('button:has-text("Journal")').last().click();
  await page.waitForTimeout(2000);
  const lignes = page.locator('tr').filter({ hasText: NOM });
  const n = await lignes.count();
  console.log("  lignes de journal pour notre article :", n);
  for (let i = 0; i < n; i++) {
    const t = (await lignes.nth(i).innerText().catch(() => "")).replace(/\s+/g, " ").trim();
    if (t) out.lignes.push(t);
  }
  for (const nom of MA) out.par_destinataire[nom] = out.lignes.filter((l) => l.includes(nom)).length;
  console.log("  par destinataire :", JSON.stringify(out.par_destinataire));
  if (n) {
    const tbl = page.locator('[data-anker="material.journal.liste"]').first();
    if (await tbl.count()) console.log("  (table du journal NON capturée : elle porte tout le staging)");
  }
  out.build_servi_fin = await buildServi(page);
} catch (e) {
  out.erreur = String(e && e.message || e);
  console.log("  ERREUR :", out.erreur);
} finally {
  if (c) await fermerCompte(c).catch(() => {});
  await browser.close().catch(() => {});
  writeFileSync(new URL("./_t15-chap14-s069-controle.json", import.meta.url), JSON.stringify(out, null, 2));
  console.log("  build servi (fin) :", out.build_servi_fin);
}
