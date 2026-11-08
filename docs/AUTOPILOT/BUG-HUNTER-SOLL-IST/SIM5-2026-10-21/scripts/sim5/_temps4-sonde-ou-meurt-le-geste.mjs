// Sonde du temps ④ : OU MEURT LE GESTE ? On ecoute ce que l'app DIT
// (console, erreurs de page) et ce que le formulaire MONTRE apres Speichern.
// Lecture seule cote diagnostic : le seul geste est le Speichern deja joue.
import { chromium } from "@playwright/test";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, wiederholtPruefen, waehlen } from "./aides.mjs";
import { navigieren } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

const NOM = "Alice Muster", TYPE = "Prüfungsschein 150 SA Sakra";
const attendre = (page, sel, t = 45000) =>
  wiederholtPruefen(async () => ({ ok: (await page.locator(sel).count()) > 0 }), { timeoutMs: t, taktMs: 1200 });

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const dir = dossierPreuve("temps4-sonde"); mkdirSync(dir, { recursive: true });
  const o = { quand: new Date().toISOString() }, konsole = [], fehler = [];
  let c = null;
  try {
    c = await ouvrirCompte(browser, "p-rolle-verwaltung", { pfad: "/dokumente" });
    c.page.on("console", (m) => { if (["error", "warning"].includes(m.type())) konsole.push(`${m.type()}: ${m.text().slice(0, 300)}`); });
    c.page.on("pageerror", (e) => fehler.push(String(e && e.message).slice(0, 300)));

    await navigieren(c.page, "/dokumente");
    await attendre(c.page, 'table.tbl.vw-tbl tbody tr[data-verwaltung-key]');
    await waehlen(c.page, "verwaltung.ma-wahl", NOM, { timeoutMs: 12000 });
    await c.page.waitForTimeout(900);

    const kasten = c.page.locator('[data-anker="verwaltung.unterlagenkasten"]');
    await kasten.locator('[data-anker="verwaltung.dokument-neu"]').click({ timeout: 15000 });
    await c.page.waitForTimeout(600);
    const form = c.page.locator('[data-anker="verwaltung.dokument-form"]');
    o.form_present = await form.count().then((n) => n > 0);

    await form.locator(".jw-knopf").first().click({ timeout: 10000 });
    await c.page.waitForTimeout(400);
    const opt = c.page.locator('[role="option"]', { hasText: TYPE }).first();
    o.type_trouve = await opt.count().then((n) => n > 0);
    if (o.type_trouve) await opt.click({ timeout: 8000 });
    await form.locator('input[type="date"]').nth(0).fill("2026-09-21");
    await form.locator('input[type="date"]').nth(1).fill("2027-11-02");

    o.form_avant_clic = (await form.innerText().catch(() => "")).replace(/\s+/g, " ").slice(0, 700);
    const bouton = form.locator('[data-anker="verwaltung.dokument-speichern"]');
    o.bouton_present = await bouton.count().then((n) => n > 0);
    o.bouton_actif_avant = await bouton.isEnabled().catch(() => null);

    konsole.length = 0; fehler.length = 0;          // on ne garde que ce que LE CLIC produit
    await bouton.click({ timeout: 15000 });
    // LA BORNE QUE J'AI POSEE EST A 30 s : attendre 5 s ne peut rien voir.
    // On echantillonne jusqu'a 100 s, et on note QUAND l'ecran bouge.
    o.chronique = [];
    for (const t of [2, 5, 10, 20, 31, 35, 45, 60, 80, 100]) {
      const dernier = o.chronique.length ? o.chronique[o.chronique.length - 1].t : 0;
      await c.page.waitForTimeout(1000 * (t - dernier));
      o.chronique.push({
        t,
        bouton_actif: await bouton.isEnabled().catch(() => null),
        form_ouvert: await form.count().then((n) => n > 0).catch(() => null),
        toast: await c.page.locator('[data-testid="toast"]').first().innerText().catch(() => null),
        lignes: await kasten.locator('[data-anker="verwaltung.dokument"]').count().catch(() => -1),
      });
    }

    o.console_apres_clic = [...konsole];
    o.erreurs_page_apres_clic = [...fehler];
    o.form_encore_ouvert = await form.count().then((n) => n > 0);
    o.form_apres_clic = o.form_encore_ouvert ? (await form.innerText().catch(() => "")).replace(/\s+/g, " ").slice(0, 700) : null;
    o.bouton_actif_apres = await bouton.isEnabled().catch(() => null);
    o.toast = await c.page.locator('[data-testid="toast"]').first().innerText().catch(() => null);
    o.hints = await c.page.locator(".hint, .fehler, [role=alert]").allInnerTexts()
      .then((a) => a.map((x) => x.replace(/\s+/g, " ").slice(0, 200)).filter(Boolean).slice(0, 8)).catch(() => []);
    await c.page.screenshot({ path: join(dir, "sonde-apres-clic.png"), fullPage: true }).catch(() => {});
  } catch (e) { o.erreur = e.message; }
  finally { if (c) await fermerCompte(c).catch(() => {}); }
  await browser.close().catch(() => {});
  writeFileSync(join(dir, "sonde.json"), JSON.stringify(o, null, 2), "utf8");
  console.log(JSON.stringify(o, null, 2));
}
main().catch((e) => { console.error("ECHEC:", e.message); process.exit(1); });
