// ============================================================
//  SIM5-2026-10-21 · CHAPITRE 6 · S027 six — DERNIERE PASSE, TOUS LES CHAMPS
//  MANQUANTS D'UNE LIGNE EN UNE SEULE OUVERTURE (pas un champ par
//  rechargement : chaque rechargement est une fenetre de collision de plus
//  avec les autres lignes de la vague 2 qui ecrivent en meme temps sur le
//  meme blob, COORDINATION.md 22.10 07h10).
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, journalEcrituresPoser, wiederholtPruefen, hausInDerSeite, fuellen, schreibungenAbwarten, waehlen } from "./aides.mjs";
import { supabaseHosts } from "./garde-reseau.mjs";

async function selectionnerKW45(page) { await waehlen(page, ".wp", ["KW", "45"], { timeoutMs: 8000 }); await page.waitForTimeout(800); }

async function trouverIndex(page, { jourAttendu, nomAttendu }) {
  const lignes = await page.evaluate(() => Array.from(document.querySelectorAll('[data-anker="wochenplan.zeile"]'))
    .map((z) => (z.querySelector(".wm-zl-name")?.textContent || "").trim()));
  for (let i = 0; i < lignes.length; i++) {
    const nomLigne = lignes[i];
    const nomOk = nomLigne === nomAttendu;
    if (!nomOk) continue;
    const ligne = page.locator('[data-anker="wochenplan.zeile"]').nth(i);
    await ligne.click();
    await wiederholtPruefen(async () => ({ ok: (await page.locator("#k2-detail").count()) > 0 }), { timeoutMs: 8000, taktMs: 300 });
    const jours = await page.locator("#k2-detail .k2-days .daychip.on").allTextContents().catch(() => []);
    if (jours.includes(jourAttendu)) return i;
    await page.locator("#k2-detail .k2-close").first().click({ timeout: 5000 }).catch(() => {});
    await page.waitForTimeout(200);
  }
  return -1;
}

async function lireTout(page) {
  return {
    nom: await page.locator("#k2-detail .k2-name").inputValue().catch(() => null),
    kunde: await page.locator('[data-anker="k2-kunde-feld"]').first().inputValue().catch(() => null),
    uhrzeit: await page.locator('[data-anker="kasten-uhrzeit"]').first().inputValue().catch(() => null),
    pnr: await page.locator('[data-anker="kasten-pnr"]').first().inputValue().catch(() => null),
    adresse: await page.locator('[data-anker="kasten-adresse"]').first().inputValue().catch(() => null),
  };
}

async function taperChamp(page, anker, valeur) {
  const el = page.locator(`[data-anker="${anker}"]`).first();
  await el.click();
  // Vider d'abord (select-all + Delete) : StabilesFeld/GeduldigesFeld garde le
  // texte tape, un simple type() ajouterait a la suite d'une valeur residuelle.
  await el.press("Control+A").catch(() => {});
  await el.press("Delete").catch(() => {});
  await el.type(valeur, { delay: 50 });
  await el.blur().catch(() => {});
}

async function corrigerUneLigne(page, { jourAttendu, nomAttendu, manquants }, dir, label) {
  const r = { jourAttendu, nomAttendu, manquants };
  await selectionnerKW45(page);
  const idx = await trouverIndex(page, { jourAttendu, nomAttendu });
  r.index_trouve = idx;
  if (idx < 0) { r.refus = "ligne introuvable"; return r; }
  r.avant = await lireTout(page);

  for (const champ of manquants) {
    if (champ === "kunde") { r.kunde_fuellen = await fuellen(page, "k2-kunde-feld", "KUNDE-MUSTER", { timeoutMs: 8000 }).catch((e) => ({ ok: false, grund: e.message })); }
    else if (champ === "uhrzeit") { await taperChamp(page, "kasten-uhrzeit", "08:00-16:30"); }
    else if (champ === "pnr") { await taperChamp(page, "kasten-pnr", nomAttendu.includes("B -") ? "SIM-B" : nomAttendu.includes("C -") ? "SIM-C" : "SIM-A"); }
    else if (champ === "adresse") { await taperChamp(page, "kasten-adresse", "Musterstadt"); }
    await page.waitForTimeout(300);
  }

  await schreibungenAbwarten(page, { timeoutMs: 15000 }).catch(() => {});
  await page.waitForTimeout(800);
  r.juste_apres = await lireTout(page);
  await page.screenshot({ path: join(dir, `${label}.png`), fullPage: false }).catch(() => {});
  await page.locator("#k2-detail .k2-close").first().click({ timeout: 5000 }).catch(() => {});
  await page.waitForTimeout(300);

  await page.reload({ waitUntil: "domcontentloaded" }).catch(() => {});
  await wiederholtPruefen(async () => { const h = await page.evaluate(hausInDerSeite); return { ok: h.haus }; }, { timeoutMs: 90000, taktMs: 500 });
  await selectionnerKW45(page);
  const idx2 = await trouverIndex(page, { jourAttendu, nomAttendu });
  r.index_apres_reload = idx2;
  if (idx2 >= 0) {
    r.apres_reload = await lireTout(page);
    await page.locator("#k2-detail .k2-close").first().click({ timeout: 5000 }).catch(() => {});
    await page.waitForTimeout(300);
  }
  return r;
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const hotes = supabaseHosts();
  const dir = dossierPreuve("S027-six-fix-final");
  const out = { konto: "p-rolle-einsatzleiter", quand: new Date().toISOString(), resultats: [] };
  const c = await ouvrirCompte(browser, "p-rolle-einsatzleiter", { pfad: "/plan" });
  const ecritures = [];
  const off = journalEcrituresPoser(c.context, ecritures, { hoteStagingSupabase: hotes.staging });
  try {
    await wiederholtPruefen(async () => { const h = await c.page.evaluate(hausInDerSeite); return { ok: h.haus }; }, { timeoutMs: 90000, taktMs: 500 });

    const CIBLES = [
      { jourAttendu: "Mi", nomAttendu: "Musterstadt C - évolution de commande", manquants: ["kunde", "uhrzeit", "pnr", "adresse"] },
      { jourAttendu: "Do", nomAttendu: "Musterstadt C - évolution de commande", manquants: ["kunde", "uhrzeit", "pnr", "adresse"] },
      { jourAttendu: "Fr", nomAttendu: "Musterstadt C - évolution de commande", manquants: ["uhrzeit", "pnr", "adresse"] },
      { jourAttendu: "Di", nomAttendu: "Musterstadt B - imprévus", manquants: ["pnr"] },
      { jourAttendu: "Mi", nomAttendu: "Musterstadt B - imprévus", manquants: ["uhrzeit"] },
      { jourAttendu: "Do", nomAttendu: "Musterstadt B - imprévus", manquants: ["kunde", "pnr"] },
      { jourAttendu: "Fr", nomAttendu: "Musterstadt B - imprévus", manquants: ["uhrzeit", "pnr"] },
    ];
    for (const cible of CIBLES) {
      const r = await corrigerUneLigne(c.page, cible, dir, `${cible.nomAttendu.replace(/[^A-Za-z]/g, "")}-${cible.jourAttendu}`);
      out.resultats.push(r);
      console.log(`${cible.nomAttendu} ${cible.jourAttendu} : apres_reload=${JSON.stringify(r.apres_reload)}`);
    }
    out.ecritures = ecritures;
  } catch (e) {
    out.erreur_en_cours_de_route = e.message;
  } finally {
    off();
    await fermerCompte(c).catch(() => {});
    await browser.close().catch(() => {});
  }
  const pfad = join(dir, `S027-six-fix-final-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  mkdirSync(dir, { recursive: true });
  writeFileSync(pfad, JSON.stringify(out, null, 2) + "\n");
  console.log("ECRIT:", pfad);
}
main().catch((e) => { console.error("ECHEC FATAL", e); process.exit(2); });
