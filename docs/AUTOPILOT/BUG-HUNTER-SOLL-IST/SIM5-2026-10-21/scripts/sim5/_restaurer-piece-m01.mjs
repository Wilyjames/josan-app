// Restauration de la piece M01 retiree par l'aller-retour du temps ⑤ bis :
// le retour n'avait pas abouti dans la fenetre de 200 s. On rejoue le
// Wiederherstellen et on ATTEND le fait, longuement.
import { chromium } from "@playwright/test";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, wiederholtPruefen, waehlen } from "./aides.mjs";
import { navigieren } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

const NOM = "Alice Muster", TYPE = "Prüfungsschein 150 SA Sakra";
const attendre = (p, s, t = 45000) => wiederholtPruefen(async () => ({ ok: (await p.locator(s).count()) > 0 }), { timeoutMs: t, taktMs: 1200 });

async function ouvrir(page) {
  await navigieren(page, "/dokumente");
  await attendre(page, 'table.tbl.vw-tbl tbody tr[data-verwaltung-key]');
  await waehlen(page, "verwaltung.ma-wahl", NOM, { timeoutMs: 12000 });
  await page.waitForTimeout(1500);
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const dir = dossierPreuve("restauration-m01"); mkdirSync(dir, { recursive: true });
  const o = { quand: new Date().toISOString() };
  let c = null;
  try {
    c = await ouvrirCompte(browser, "p-rolle-verwaltung", { pfad: "/dokumente" });
    await ouvrir(c.page);
    const kasten = c.page.locator('[data-anker="verwaltung.unterlagenkasten"]');
    const lignes = kasten.locator('[data-anker="verwaltung.dokument"]', { hasText: TYPE });
    o.actives_avant = await lignes.count().catch(() => -1);
    if (o.actives_avant >= 1) { o.verdict = "DÉJÀ RESTAURÉE — rien à faire"; throw new Error("__fin__"); }

    const archive = c.page.locator("details.vw-archiv", { hasText: "Archivierte Dokumente" }).first();
    o.archiv_trouve = await archive.count().then((n) => n > 0);
    if (!o.archiv_trouve) { o.verdict = "SANS MESURE — pas de bloc d'archive"; throw new Error("__fin__"); }
    await archive.locator("summary").click().catch(() => {});
    await c.page.waitForTimeout(1000);
    const ligneArch = archive.locator("[data-archiv]", { hasText: TYPE }).first();
    o.ligne_archivee = await ligneArch.count().then((n) => n > 0);
    if (!o.ligne_archivee) { o.verdict = "SANS MESURE — pièce absente de l'archive"; throw new Error("__fin__"); }
    await c.page.screenshot({ path: join(dir, "1-archive.png"), fullPage: true }).catch(() => {});

    const t0 = Date.now();
    await ligneArch.getByRole("button", { name: /Wiederherstellen/ }).click({ timeout: 15000 });
    await c.page.waitForTimeout(800);
    const d = c.page.locator('.frage-bg[role="dialog"]').first();
    o.dialogue = await d.count().then((n) => n > 0);
    if (o.dialogue) {
      await d.locator("input.frage-voll, textarea.frage-voll").fill("SIM5 — restauration de la pièce retirée par l'aller-retour de mesure du temps ⑤ bis.");
      await d.getByRole("button", { name: "Wiederherstellen" }).click({ timeout: 10000 }).catch(() => {});
    }
    // on attend LONGUEMENT : ces gestes mettent 2 min et plus
    for (let i = 0; i < 480; i++) {
      await c.page.waitForTimeout(1000);
      if ((await lignes.count().catch(() => 0)) >= 1) { o.attente_s = Math.round((Date.now() - t0) / 1000); break; }
    }
    o.actives_apres_geste = await lignes.count().catch(() => -1);

    await c.page.waitForTimeout(8000);
    await c.page.reload({ waitUntil: "domcontentloaded" });
    await c.page.waitForTimeout(4000);
    await ouvrir(c.page);
    o.actives_apres_rechargement = await c.page.locator('[data-anker="verwaltung.unterlagenkasten"]')
      .locator('[data-anker="verwaltung.dokument"]', { hasText: TYPE }).count().catch(() => -1);
    await c.page.screenshot({ path: join(dir, "2-apres-restauration.png"), fullPage: true }).catch(() => {});
    o.verdict = o.actives_apres_rechargement === 1
      ? "RESTAURÉE — 1 exemplaire actif, l'état d'avant mon aller-retour"
      : `À VÉRIFIER — ${o.actives_apres_rechargement} exemplaire(s) actif(s)`;
  } catch (e) { if (e.message !== "__fin__") { o.erreur = e.message; o.verdict ||= `SANS MESURE — ${e.message}`; } }
  finally { if (c) await fermerCompte(c).catch(() => {}); }
  await browser.close().catch(() => {});
  writeFileSync(join(dir, "mesure.json"), JSON.stringify(o, null, 2), "utf8");
  console.log(JSON.stringify(o, null, 2));
}
main().catch((e) => { console.error("ECHEC:", e.message); process.exit(1); });
