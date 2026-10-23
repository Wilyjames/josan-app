// ============================================================
//  SIM5-2026-10-21 · CHAPITRE 6 · RETRAIT DES CHANTIERS KW48 (A TORT) ·
//  CONSIGNES-SIM5.md §0bis point 1.
//
//  Le calendrier est celui de la fixture, FIGE (KW45). Les chantiers A, B, C
//  poses le 22.10 matin sur la KW48 (23-29.11.2026) l'ont ete A TORT : ils
//  compteraient en trop dans les totaux de novembre. Decision de la
//  coordination : « S1-planung les repose sur la KW45 … et retire les jours
//  KW48 qu'elle a crees (objets du jeu, retrait motive et note). »
//
//  Ce script SUPPRIME, un par un (jamais deux suppressions sans un
//  rechargement entre les deux — meme prudence que la creation, memoire du
//  21.10 : « chaque site cree seul a reussi »), les lignes de la KW48 qui
//  portent le nom exact d'A, B ou C (fixture#sites), PLUS le Kasten
//  « (ohne Namen) » orphelin (reste d'une tentative ratee du 22.10 matin).
//  Chaque suppression est NOMMEE et VERIFIEE par rechargement avant la
//  suivante.
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, journalEcrituresPoser, wiederholtPruefen, hausInDerSeite } from "./aides.mjs";
import { navigieren } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";
import { supabaseHosts } from "./garde-reseau.mjs";

const ICI = fileURLToPath(new URL(".", import.meta.url));
const RUN_DIR = join(ICI, "..", "..");
const FIXTURE = JSON.parse(readFileSync(join(RUN_DIR, "paket", "03-FIXTURE-5-MA.json"), "utf8"));
const NOMS_A_RETIRER = new Set(FIXTURE.sites.map((s) => s.title));
const KW48_PFAD = "/plan/kw48-2026";

async function listerLignes(page) {
  return page.evaluate(() => Array.from(document.querySelectorAll('[data-anker="wochenplan.zeile"]'))
    .map((z) => (z.querySelector(".wm-zl-name")?.textContent || "").trim()));
}

async function supprimerUneLigne(page, nomAttendu, dir, label) {
  const r = { nom_attendu: nomAttendu };
  const lignes = await listerLignes(page);
  const idx = nomAttendu === "(ohne Namen)"
    ? lignes.findIndex((n) => n === "" || n === "(ohne Namen)")
    : lignes.findIndex((n) => n === nomAttendu);
  r.index_trouve = idx;
  r.lignes_avant = lignes;
  if (idx < 0) { r.refus = "ligne absente — rien a supprimer (deja partie, ou jamais existe)"; return r; }
  const ligne = page.locator('[data-anker="wochenplan.zeile"]').nth(idx);
  await ligne.click();
  const ouvert = await wiederholtPruefen(async () => ({ ok: (await page.locator("#k2-detail").count()) > 0 }), { timeoutMs: 8000, taktMs: 300 });
  r.kasten_ouvert = ouvert.ok;
  if (!ouvert.ok) { r.refus = "le Kasten ne s'est pas ouvert"; return r; }
  r.nom_dans_le_detail = await page.locator("#k2-detail .k2-name").inputValue().catch(() => null);
  const nomReel = (r.nom_dans_le_detail || "").trim();
  const nomOk = nomAttendu === "(ohne Namen)" ? nomReel === "" : nomReel === nomAttendu;
  if (!nomOk) { r.refus = `le Kasten ouvert porte "${nomReel}", pas "${nomAttendu}" — rien supprime par prudence`; await page.locator("#k2-detail .k2-close").first().click().catch(() => {}); return r; }
  await page.locator("#k2-detail").screenshot({ path: join(dir, `${label}-avant-suppression.png`) }).catch(() => {});
  const btn = page.locator('#k2-detail [data-anker="kasten.baustelle-loeschen"]');
  r.bouton_present = await btn.count();
  await btn.first().click({ timeout: 8000 }).catch((e) => { r.clic_erreur = e.message; });
  await page.waitForTimeout(500);
  const motChamp = page.locator(".frage-box input.frage-voll");
  r.mot_champ_present = await motChamp.count();
  if (r.mot_champ_present) await motChamp.fill("LÖSCHEN");
  const confirme = page.locator(".frage-box button", { hasText: /l.schen|ja\b/i });
  r.boutons_confirmation = await confirme.count();
  if (await confirme.count()) await confirme.first().click({ timeout: 8000 }).catch((e) => { r.confirm_erreur = e.message; });
  await page.waitForTimeout(1500);
  r.k2detail_apres = await page.locator("#k2-detail").count();
  await page.screenshot({ path: join(dir, `${label}-apres-suppression.png`), fullPage: false }).catch(() => {});
  return r;
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const hotes = supabaseHosts();
  const dir = dossierPreuve("KW48-retrait");
  const out = { konto: "p-rolle-einsatzleiter", quand: new Date().toISOString(), cibles: [...NOMS_A_RETIRER, "(ohne Namen)"], resultats: [] };
  const c = await ouvrirCompte(browser, "p-rolle-einsatzleiter", { pfad: "/plan" });
  const ecritures = [];
  const off = journalEcrituresPoser(c.context, ecritures, { hoteStagingSupabase: hotes.staging });
  try {
    await wiederholtPruefen(async () => { const h = await c.page.evaluate(hausInDerSeite); return { ok: h.haus }; }, { timeoutMs: 90000, taktMs: 500 });
    out.build_servi = await c.page.evaluate(() => {
      const s = Array.from(document.querySelectorAll("script[src]")).map((x) => x.getAttribute("src"));
      const idx = s.find((x) => /index-.*\.js/.test(x || ""));
      return idx ? idx.replace(/^.*\//, "") : null;
    }).catch(() => null);

    for (const nom of [...NOMS_A_RETIRER, "(ohne Namen)"]) {
      await navigieren(c.page, KW48_PFAD);
      await c.page.waitForTimeout(1800);
      const r = await supprimerUneLigne(c.page, nom, dir, nom.replace(/[^A-Za-z0-9]/g, "_").slice(0, 40));
      // RECHARGEMENT COMPLET + relecture avant la suppression suivante.
      await c.page.reload({ waitUntil: "domcontentloaded" }).catch(() => {});
      await wiederholtPruefen(async () => { const h = await c.page.evaluate(hausInDerSeite); return { ok: h.haus }; }, { timeoutMs: 90000, taktMs: 500 });
      await navigieren(c.page, KW48_PFAD);
      await c.page.waitForTimeout(1800);
      r.lignes_apres_reload = await listerLignes(c.page);
      out.resultats.push(r);
      console.log(`${nom} : ${r.refus ? "REFUS — " + r.refus : "supprime, lignes restantes = " + JSON.stringify(r.lignes_apres_reload)}`);
    }
    out.ecritures = ecritures;
  } catch (e) {
    out.erreur_en_cours_de_route = e.message;
  } finally {
    off();
    await fermerCompte(c).catch(() => {});
    await browser.close().catch(() => {});
  }
  const pfad = join(dir, `KW48-retrait-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  mkdirSync(dir, { recursive: true });
  writeFileSync(pfad, JSON.stringify(out, null, 2) + "\n");
  console.log("ECRIT:", pfad);
}
main().catch((e) => { console.error("ECHEC FATAL", e); process.exit(2); });
