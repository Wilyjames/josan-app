// ============================================================
//  SIM5-2026-10-21 · DEMANDE DE LA PRINCIPALE (suite, via O1) — ajouts
//  au geste a froid :
//   - LECTURE AU CHARGEMENT : planungBackend()/read_from.planung ont-ils
//     ete lus, ou le TypeError _useSession est-il tombe AU CHARGEMENT ?
//     (localStorage v2:read_from + requetes GET app_config/vers la
//     session, pas seulement les methodes d ecriture).
//   - LE RETOUR DE LA SAUVEGARDE (planung.js:860-862 : gespeichert/
//     unveraendert) ne se log nulle part dans le code lu -- mais
//     App.jsx:2395 (aufFehler) fait `console.warn("[plan] Woche nicht
//     gespeichert", e)` si writeWeekZusammengefuehrt REJETTE. FAILLE DE
//     MON PROPRE INSTRUMENT : mes deux essais precedents n ecoutaient
//     QUE `msg.type()==="error"`, jamais "warning" -- ce message serait
//     passe inaperçu. Ce script capture TOUS les types de console.
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, wiederholtPruefen, hausInDerSeite, waehlen } from "./aides.mjs";
import { supabaseHosts } from "./garde-reseau.mjs";

const NOM = "Alice Muster";
const BI_CIBLE = 0;
const ZEILE_CIBLE = 0;

function poserEcouteurComplet(context, lignes, hoteStagingSupabase) {
  const ecouteur = async (response) => {
    try {
      const req = response.request();
      const m = req.method();
      const u = new URL(response.url());
      if (hoteStagingSupabase && u.host !== hoteStagingSupabase) return;
      let corps = null;
      if (m !== "GET") { try { corps = req.postData(); } catch { corps = null; } }
      let corpsReponse = null;
      try { const t = await response.text(); corpsReponse = t.slice(0, 1500); } catch { corpsReponse = null; }
      lignes.push({
        horodatage: new Date().toISOString(), methode: m,
        chemin: u.pathname, requete: u.search || "", statut: response.status(),
        corps_requete: corps ? corps.slice(0, 1500) : null, corps_reponse: corpsReponse,
      });
    } catch { /* rien plutot qu une ligne fausse */ }
  };
  context.on("response", ecouteur);
  return () => context.off("response", ecouteur);
}

async function selectionnerKW45(page) { await waehlen(page, ".wp", ["KW", "45"], { timeoutMs: 8000 }); await page.waitForTimeout(800); }

async function listerLignes(page) {
  return page.evaluate(() => Array.from(document.querySelectorAll('[data-anker="wochenplan.zeile"]'))
    .map((z, i) => ({ i, nom: (z.querySelector(".wm-zl-name")?.textContent || "").trim() })));
}

async function ouvrirParIndex(page, i) {
  await page.locator('[data-anker="wochenplan.zeile"]').nth(i).click();
  return wiederholtPruefen(async () => ({ ok: (await page.locator("#k2-detail").count()) > 0 }), { timeoutMs: 8000, taktMs: 300 });
}

async function lireEtatKasten(page) {
  return page.evaluate(() => {
    const bi = document.querySelector('#k2-detail [data-anker="kasten.duplizieren"]')?.getAttribute("data-id") || null;
    const gemeldets = Array.from(document.querySelectorAll('#k2-detail [data-anker="k2-gemeldet"] [data-anker="k2-gemeldet-feld"]')).map((s) => ({
      zeile: s.closest('[data-anker="k2-gemeldet"]')?.getAttribute("data-zeile"), valeur: (s.value || "").trim(),
    }));
    return { bi: bi != null ? Number(bi) : null, gemeldets };
  });
}

function clean(x) { return (x || "").toString().trim(); }

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const hotes = supabaseHosts();
  const dir = dossierPreuve("M01-SCHICHT-FROID-V2");
  const out = { quand_debut: new Date().toISOString(), nom: NOM };
  const ecritures = [];
  const console_tous = [];

  const c = await ouvrirCompte(browser, "p-rolle-einsatzleiter", { pfad: "/plan" });
  out.heure_login_debut_ouverture = out.quand_debut;
  // TOUS les types de console cette fois (pas seulement "error") -- la faille du 03h31.
  c.page.on("console", (msg) => { console_tous.push({ horodatage: new Date().toISOString(), type: msg.type(), texte: msg.text() }); });
  c.page.on("pageerror", (err) => { console_tous.push({ horodatage: new Date().toISOString(), type: "pageerror", texte: String(err.stack || err) }); });
  const off = poserEcouteurComplet(c.context, ecritures, hotes.staging);

  try {
    await wiederholtPruefen(async () => { const h = await c.page.evaluate(hausInDerSeite); return { ok: h.haus }; }, { timeoutMs: 90000, taktMs: 500 });
    out.heure_login_maison_confirmee = new Date().toISOString();
    out.build_servi = await c.page.evaluate(() => {
      const s = Array.from(document.querySelectorAll("script[src]")).map((x) => x.getAttribute("src"));
      const idx = s.find((x) => /index-.*\.js/.test(x || ""));
      return idx ? idx.replace(/^.*\//, "") : null;
    }).catch(() => null);
    out.localStorage_v2_read_from = await c.page.evaluate(() => { try { return localStorage.getItem("v2:read_from"); } catch { return "ILLISIBLE"; } });

    await selectionnerKW45(c.page);
    const lignes = await listerLignes(c.page);
    const ligne = lignes.find((l) => l.nom === "Musterstadt A - déroulement nominal");
    if (!ligne) throw new Error("ligne introuvable");
    await ouvrirParIndex(c.page, ligne.i);

    const etatAvant = await lireEtatKasten(c.page);
    out.etat_avant_geste = etatAvant;
    if (etatAvant.bi !== BI_CIBLE) throw new Error(`bi relu (${etatAvant.bi}) != attendu -- rien joue`);
    const dejaLa = (etatAvant.gemeldets || []).find((g) => g.zeile === "0");
    if (dejaLa && clean(dejaLa.valeur) && clean(dejaLa.valeur) !== NOM) throw new Error(`zeile=0 porte deja une autre valeur -- rien joue`);

    const conteneur = c.page.locator(`#k2-detail [data-anker="k2-gemeldet"][data-kasten="${BI_CIBLE}"][data-zeile="${ZEILE_CIBLE}"]`).first();
    const feld = conteneur.locator('[data-anker="k2-gemeldet-feld"]');
    await feld.waitFor({ state: "visible", timeout: 8000 });
    await feld.click();
    await feld.press("Control+A").catch(() => {});
    await feld.press("Delete").catch(() => {});
    await feld.type(NOM, { delay: 45 });
    const liste = conteneur.locator('[data-anker="k2-gemeldet-zeile"]');
    const trouve = await wiederholtPruefen(async () => {
      const n = await liste.count();
      for (let i = 0; i < n; i++) { const t = (await liste.nth(i).innerText().catch(() => "")).trim(); if (t.startsWith(NOM)) return { ok: true, i }; }
      return { ok: false };
    }, { timeoutMs: 5000, taktMs: 200 });
    if (!trouve.ok) throw new Error("absent de la liste -- rien joue");

    out.heure_clic_sur_le_nom = new Date().toISOString();
    const nAvantConsole = console_tous.length;
    const nAvantEcritures = ecritures.length;
    await liste.nth(trouve.i).click({ timeout: 8000 });
    await feld.blur().catch(() => {});
    out.heure_apres_blur = new Date().toISOString();
    out.valeur_relue_juste_apres = await feld.inputValue().catch(() => null);

    const t0 = Date.now();
    await wiederholtPruefen(async () => ({ ok: (ecritures.length > nAvantEcritures) || (console_tous.length > nAvantConsole) }), { timeoutMs: 12000, taktMs: 300 }).catch(() => {});
    await c.page.waitForTimeout(2000);
    out.attente_elapsed_ms = Date.now() - t0;
    out.toasts = await c.page.locator('[data-testid="toast"]').allTextContents().catch(() => []);
    out.console_apres_geste = console_tous.slice(nAvantConsole);
    out.ecritures_apres_geste = ecritures.slice(nAvantEcritures);
    out.kasten_juste_apres = await lireEtatKasten(c.page);

    out.heure_clic_fermeture_kasten = new Date().toISOString();
    await c.page.locator("#k2-detail .k2-close").first().click({ timeout: 5000 }).catch(() => {});
    await c.page.waitForTimeout(300);

    await c.page.reload({ waitUntil: "domcontentloaded" }).catch(() => {});
    await wiederholtPruefen(async () => { const h = await c.page.evaluate(hausInDerSeite); return { ok: h.haus }; }, { timeoutMs: 90000, taktMs: 500 });
    await selectionnerKW45(c.page);
    const lignesApres = await listerLignes(c.page);
    const ligneApres = lignesApres.find((l) => l.nom === "Musterstadt A - déroulement nominal");
    if (ligneApres) {
      await ouvrirParIndex(c.page, ligneApres.i);
      out.kasten_apres_reload = await lireEtatKasten(c.page);
      await c.page.locator("#k2-detail .k2-close").first().click({ timeout: 5000 }).catch(() => {});
    }
    const gemeldetApresReload = (out.kasten_apres_reload?.gemeldets || []).find((g) => g.zeile === "0")?.valeur || null;
    out.schicht_apparait = gemeldetApresReload === NOM;
    out.perte_a_froid_reproduite = out.valeur_relue_juste_apres === NOM && !out.schicht_apparait;

    out.toutes_les_ecritures = ecritures;
    out.tout_le_console = console_tous;
    out.quand_fin = new Date().toISOString();
  } catch (e) {
    out.erreur_fatale = e.message;
    out.toutes_les_ecritures = ecritures;
    out.tout_le_console = console_tous;
    await c.page.screenshot({ path: join(dir, "echec.png"), fullPage: true }).catch(() => {});
  } finally {
    off();
    await fermerCompte(c).catch(() => {});
    await browser.close().catch(() => {});
  }
  mkdirSync(dir, { recursive: true });
  const pfad = join(dir, `m01-froid-v2-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(out, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(out, null, 2));
}
main().catch((e) => { console.error("ECHEC FATAL", e); process.exit(2); });
