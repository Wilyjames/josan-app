// ============================================================
//  SIM5-2026-10-21 · S1-planung, reprise du 22.10 apres-midi ·
//  100 SI (+1 EUR) SEUL, AVEC RELEVE RESEAU COMPLET (statut + corps).
//
//  150 SA est deja regle et verifie persistant (2 EUR) : ce script n'y
//  touche pas, pour ne pas multiplier les ecritures sur une ligne deja
//  correcte. Sept tentatives precedentes sur 100 SI ont echoue, au moins
//  une fois avec un conflit d'ecriture optimiste confirme (HTTP 409,
//  PT409, 'state:lohnsaetze|funktionsZusaetze|100') -- voir
//  WELT-SIM5.json#catalogue_fonctions. Avant de retenter, verifie
//  (git log origin/sim5/kap-lohn) que le train Lohn n'est plus en train
//  d'ECRIRE sur ce meme enregistrement (il ne fait que LIRE le catalogue
//  pour S008, mais le relevé complet ici sert a trancher si un conflit
//  revient).
//
//  Cette tentative capture, pour CHAQUE reponse d'ecriture (POST/PATCH/
//  PUT/DELETE) vers l'hote Supabase du staging : methode, chemin, statut
//  ET CORPS (jamais un en-tete, jamais un jeton -- CONSIGNES-SIM5.md §7).
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, wiederholtPruefen, hausInDerSeite, schreibungenAbwarten } from "./aides.mjs";
import { navigieren, refusGelesen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";
import { supabaseHosts } from "./garde-reseau.mjs";

const CIBLE = { titre: "100 SI", code: "100", valeur_voulue: "1" };
const METHODES_ECRITURE = new Set(["POST", "PATCH", "PUT", "DELETE"]);

async function inputDuCode(page, titre) {
  const table = page.locator(".tbl.loehne").first();
  const th = table.locator(`th[title="${titre}"]`);
  if ((await th.count()) !== 1) return null;
  const idx = await th.evaluate((el) => Array.from(el.parentElement.children).indexOf(el));
  return table.locator("tbody tr").first().locator("td").nth(idx).locator("input");
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const hotes = supabaseHosts();
  const dir = dossierPreuve("CATALOGUE-100SI-RELEVE");
  const out = { konto: "p-rolle-master", quand: new Date().toISOString() };
  const ecritures = [];
  const c = await ouvrirCompte(browser, "p-rolle-master", { pfad: "/loehne" });
  const ecouteur = async (response) => {
    try {
      const req = response.request();
      const m = req.method();
      if (!METHODES_ECRITURE.has(m)) return;
      const u = new URL(response.url());
      if (u.host !== hotes.staging) return;
      let corps = null;
      try { corps = (await response.text()).slice(0, 4000); } catch (e) { corps = `(corps illisible: ${e.message})`; }
      ecritures.push({ horodatage: new Date().toISOString(), methode: m, chemin: u.pathname, statut: response.status(), corps });
    } catch { /* réponse illisible : rien d'écrit plutôt qu'une ligne fausse */ }
  };
  c.context.on("response", ecouteur);
  const consoleMsgs = [];
  c.page.on("console", (m) => { if (m.type() === "error" || m.type() === "warning") consoleMsgs.push(`${m.type()}: ${m.text()}`); });
  c.page.on("pageerror", (e) => consoleMsgs.push(`pageerror: ${e.message}`));
  try {
    out.build_servi = await c.page.evaluate(() => {
      const s = Array.from(document.querySelectorAll("script[src]")).map((x) => x.getAttribute("src"));
      const idx = s.find((x) => /index-.*\.js/.test(x || ""));
      return idx ? idx.replace(/^.*\//, "") : null;
    }).catch(() => null);
    const posee = await wiederholtPruefen(async () => {
      const h = await c.page.evaluate(hausInDerSeite);
      return { ok: h.haus || h.profilwahl || h.formular, ...h };
    }, { timeoutMs: 90000, taktMs: 500 });
    out.maison_posee = posee;
    if (!posee.ok) throw new Error("la maison ne s'est pas posee sur /loehne");
    await navigieren(c.page, "/loehne");
    await c.page.waitForTimeout(1500);
    out.pathname = await c.page.evaluate(() => location.pathname).catch(() => null);
    await c.page.screenshot({ path: join(dir, "avant.png"), fullPage: false }).catch(() => {});

    const input = await inputDuCode(c.page, CIBLE.titre);
    out.resultat = { ...CIBLE };
    if (!input) {
      out.resultat.erreur = `colonne th[title="${CIBLE.titre}"] introuvable (0 ou >1 correspondance)`;
    } else {
      out.resultat.avant = await input.inputValue().catch((e) => `(erreur lecture: ${e.message})`);
      await input.click();
      await input.fill(CIBLE.valeur_voulue);
      await input.blur();
      await c.page.waitForTimeout(400);
      out.resultat.juste_apres = await input.inputValue().catch(() => null);
    }

    await schreibungenAbwarten(c.page, { timeoutMs: 20000 }).catch(() => {});
    await c.page.waitForTimeout(1500);
    out.refus_apres_saisie = await refusGelesen(c.page).catch(() => null);
    out.toast_apres_saisie = await c.page.locator('[data-testid="toast"]').allTextContents().catch(() => []);
    await c.page.screenshot({ path: join(dir, "apres-saisie.png"), fullPage: false }).catch(() => {});

    // Relecture APRES RECHARGEMENT COMPLET -- persistance reelle.
    await c.page.reload({ waitUntil: "domcontentloaded" }).catch(() => {});
    const posee2 = await wiederholtPruefen(async () => {
      const h = await c.page.evaluate(hausInDerSeite);
      return { ok: h.haus, ...h };
    }, { timeoutMs: 90000, taktMs: 500 });
    out.maison_posee_apres_reload = posee2.ok;
    await navigieren(c.page, "/loehne");
    await c.page.waitForTimeout(2000);
    const inputApres = await inputDuCode(c.page, CIBLE.titre);
    out.relecture_apres_reload = inputApres ? await inputApres.inputValue().catch((e) => `(erreur: ${e.message})`) : "(colonne introuvable)";
    await c.page.screenshot({ path: join(dir, "apres-reload.png"), fullPage: false }).catch(() => {});

    out.ecritures = ecritures;
    out.console_messages = consoleMsgs;
  } catch (e) {
    out.erreur_en_cours_de_route = e.message;
    out.ecritures = ecritures;
    out.console_messages = consoleMsgs;
  } finally {
    c.context.off("response", ecouteur);
    await fermerCompte(c).catch(() => {});
    await browser.close().catch(() => {});
  }
  const pfad = join(dir, `CATALOGUE-100SI-RELEVE-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  mkdirSync(dir, { recursive: true });
  writeFileSync(pfad, JSON.stringify(out, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(out, null, 2));
}
main().catch((e) => { console.error("ECHEC FATAL", e); process.exit(2); });
