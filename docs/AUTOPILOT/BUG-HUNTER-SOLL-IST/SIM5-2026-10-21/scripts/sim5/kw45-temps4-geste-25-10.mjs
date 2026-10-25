// ============================================================
//  SIM5-2026-10-21 · TEMPS ④ · lot sim5-kw45-deblocage
//  LA RE-MESURE PAR LE GESTE, correctif de persistance en ligne.
//
//  CE QUE CE SCRIPT FAIT. Il REJOUE, dans l'application, le geste Verwaltung
//  qui echouait — S013 « Dokument hinzufuegen » (source, etape 13, p.8) —
//  et regarde s'il PERSISTE. C'est un GESTE, pas un semis : on clique
//  Speichern dans l'ecran prevu pour cela, avec le type que le registre
//  propose deja. Rien n'est ecrit en base par un autre chemin.
//
//  LA MESURE DECISIVE est le JOURNAL RESEAU. Le releve du 24.10 disait
//  « ZERO requete reseau vers la ressource metier ». Le correctif est cense
//  rendre cette requete possible : on la compte.
//
//  VALEURS : exactement celles du geste deja mesure en echec
//  (chap3-s013-s022.mjs) — meme salarie, meme type, memes dates. On compare
//  le meme geste, pas un geste voisin.
//
//  GARDES : staging uniquement (basisPruefen) ; un compte a la fois ; le mot
//  de passe ne transite que par la porte de la maison
//  (anmeldenVt2609ImFenster) — jamais ici, jamais dans un page.evaluate.
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium, STAGING } from "./comptes.mjs";
import { dossierPreuve, wiederholtPruefen, waehlen, journalEcrituresPoser } from "./aides.mjs";
import { navigieren } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";
import { supabaseHosts } from "./garde-reseau.mjs";

const SUJET = { id: "M01", nom: "Alice Muster", type: "Prüfungsschein 150 SA Sakra",
  von: "2026-09-21", bis: "2027-11-02" };

function lireBuild(page) {
  return page.evaluate(() => {
    const s = Array.from(document.querySelectorAll("script[src]")).map((x) => x.getAttribute("src") || "");
    return s.filter((x) => /(index|storage)-.*\.js/.test(x)).map((x) => x.split("/").pop());
  }).catch(() => null);
}
async function attendre(page, sel, timeoutMs = 45000) {
  return wiederholtPruefen(async () => ({ ok: (await page.locator(sel).count()) > 0 }), { timeoutMs, taktMs: 1200 });
}
const toastDe = (page) => page.locator('[data-testid="toast"]').first().innerText().catch(() => null);

async function ouvrirDossier(page, nom) {
  await navigieren(page, "/dokumente");
  await attendre(page, 'table.tbl.vw-tbl tbody tr[data-verwaltung-key]');
  const sel = await waehlen(page, "verwaltung.ma-wahl", nom, { timeoutMs: 12000 });
  await page.waitForTimeout(900);
  return sel;
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const dir = dossierPreuve("temps4-geste-25-10");
  mkdirSync(dir, { recursive: true });
  const hotes = supabaseHosts();
  const o = { quand: new Date().toISOString(), staging: STAGING,
    geste: "S013 Dokument hinzufügen — GESTE dans l'app, pas un semis", sujet: SUJET };
  let c = null;
  try {
    c = await ouvrirCompte(browser, "p-rolle-verwaltung", { pfad: "/dokumente" });
    o.build_servi = await lireBuild(c.page);

    // ---------- état AVANT ----------
    o.selection_avant = await ouvrirDossier(c.page, SUJET.nom);
    const kasten = c.page.locator('[data-anker="verwaltung.unterlagenkasten"]');
    o.docs_avant = await kasten.locator('[data-anker="verwaltung.dokument"]').count().catch(() => -1);
    await c.page.screenshot({ path: join(dir, "1-avant.png"), fullPage: true }).catch(() => {});

    // ---------- LE GESTE, journal réseau armé ----------
    const ecritures = [];
    const retirer = journalEcrituresPoser(c.context, ecritures, { hoteStagingSupabase: hotes.staging });
    try {
      await kasten.locator('[data-anker="verwaltung.dokument-neu"]').click({ timeout: 15000 });
      await c.page.waitForTimeout(500);
      const form = c.page.locator('[data-anker="verwaltung.dokument-form"]');
      await form.locator(".jw-knopf").first().click({ timeout: 10000 });
      await c.page.waitForTimeout(400);
      const opt = c.page.locator('[role="option"]', { hasText: SUJET.type }).first();
      o.type_propose_par_le_registre = await opt.count().then((n) => n > 0);
      if (o.type_propose_par_le_registre) await opt.click({ timeout: 8000 });
      await form.locator('input[type="date"]').nth(0).fill(SUJET.von);
      await form.locator('input[type="date"]').nth(1).fill(SUJET.bis);
      await form.locator("textarea").fill(`EXERCICE - ${SUJET.id} (temps ④)`).catch(() => {});
      await c.page.screenshot({ path: join(dir, "2-formulaire-rempli.png"), fullPage: true }).catch(() => {});

      await form.locator('[data-anker="verwaltung.dokument-speichern"]').click({ timeout: 15000 });
      await c.page.waitForTimeout(4000);       // le relevé du 24.10 n'attendait que 1,5 s
      o.toast = await toastDe(c.page);
      o.ligne_visible_apres_clic = await kasten.locator('[data-anker="verwaltung.dokument"]', { hasText: SUJET.type })
        .count().then((n) => n > 0).catch(() => false);
      await c.page.screenshot({ path: join(dir, "3-apres-speichern.png"), fullPage: true }).catch(() => {});
    } finally { retirer(); }
    o.ecritures_reseau = ecritures;
    o.nb_ecritures_reseau = ecritures.length;

    // ---------- PERSISTANCE : rechargement complet ----------
    await c.page.reload({ waitUntil: "domcontentloaded" });
    await c.page.waitForTimeout(2500);
    o.selection_apres = await ouvrirDossier(c.page, SUJET.nom);
    const kasten2 = c.page.locator('[data-anker="verwaltung.unterlagenkasten"]');
    o.docs_apres = await kasten2.locator('[data-anker="verwaltung.dokument"]').count().catch(() => -1);
    o.persiste_apres_rechargement = await kasten2.locator('[data-anker="verwaltung.dokument"]', { hasText: SUJET.type })
      .count().then((n) => n > 0).catch(() => false);
    o.texte_kasten_apres = (await kasten2.innerText().catch(() => null) || "").replace(/\s+/g, " ").slice(0, 500);
    await c.page.screenshot({ path: join(dir, "4-apres-rechargement.png"), fullPage: true }).catch(() => {});

    o.verdict = o.persiste_apres_rechargement
      ? "VERT — le geste persiste après rechargement complet"
      : "ROUGE — le geste ne persiste toujours pas";
  } catch (e) {
    o.erreur = e.message;
    o.verdict = `SANS MESURE — ${e.message}`;
  } finally { if (c) await fermerCompte(c).catch(() => {}); }

  await browser.close().catch(() => {});
  o.preuves = dir;
  writeFileSync(join(dir, "mesure.json"), JSON.stringify(o, null, 2), "utf8");
  console.log(JSON.stringify(o, null, 2));
}
main().catch((e) => { console.error("ECHEC:", e.message); process.exit(1); });
