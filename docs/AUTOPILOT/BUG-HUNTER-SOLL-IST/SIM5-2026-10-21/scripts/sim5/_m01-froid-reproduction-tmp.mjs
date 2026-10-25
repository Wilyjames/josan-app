// ============================================================
//  SIM5-2026-10-21 · DEMANDE DE LA PRINCIPALE (apres e580aa7b1) —
//  reproduire À FROID (connexion neuve) le MEME geste exact sur M01
//  seulement, console ouverte, et rendre mot pour mot :
//   (1) le TypeError _useSession en entier (message + debut de pile +
//       nom du bundle) ;
//   (2) l'heure UTC exacte du clic sur le nom, puis de la sortie du
//       Kasten ;
//   (3) les noms exacts des cles PATCHees vers app_state (chemin ENTIER
//       avec sa query string -- `journalEcrituresPoser` ne gardait que
//       le pathname, donc ce script pose son PROPRE ecouteur qui
//       capture aussi la query string et le corps de requete), et si un
//       rpc plan_woche_lesen est parti au chargement ;
//   (4) l'heure du login du compte.
//  Ne joue QUE ce geste (aucun autre nom, aucune autre case).
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, wiederholtPruefen, hausInDerSeite, waehlen } from "./aides.mjs";
import { supabaseHosts } from "./garde-reseau.mjs";

const NOM = "Alice Muster";
const HEURES_VOULUES = "08:00-16:30";
const BI_CIBLE = 0; // Musterstadt A - déroulement nominal, Lundi.
const ZEILE_CIBLE = 0;

function poserEcouteurComplet(context, lignes, hoteStagingSupabase) {
  const METHODES = new Set(["POST", "PATCH", "PUT", "DELETE"]);
  const ecouteur = async (response) => {
    try {
      const req = response.request();
      const m = req.method();
      if (!METHODES.has(m)) return;
      const u = new URL(response.url());
      if (hoteStagingSupabase && u.host !== hoteStagingSupabase) return;
      let corps = null;
      try { corps = req.postData(); } catch { corps = null; }
      lignes.push({
        horodatage: new Date().toISOString(), methode: m,
        chemin: u.pathname, requete: u.search || "", statut: response.status(),
        corps: corps ? corps.slice(0, 2000) : null,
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
    const jours = Array.from(document.querySelectorAll("#k2-detail .k2-days .daychip.on")).map((d) => d.textContent.trim());
    const uhrzeit = document.querySelector('#k2-detail [data-anker="kasten-uhrzeit"]')?.value || "";
    const gemeldets = Array.from(document.querySelectorAll('#k2-detail [data-anker="k2-gemeldet"] [data-anker="k2-gemeldet-feld"]')).map((s) => ({
      zeile: s.closest('[data-anker="k2-gemeldet"]')?.getAttribute("data-zeile"), valeur: (s.value || "").trim(),
    }));
    return { bi: bi != null ? Number(bi) : null, jours, uhrzeit, gemeldets };
  });
}

function clean(x) { return (x || "").toString().trim(); }

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const hotes = supabaseHosts();
  const dir = dossierPreuve("M01-SCHICHT-FROID");
  const out = { quand_debut: new Date().toISOString(), nom: NOM };
  const ecritures = [];
  const erreursConsole = [];

  // Connexion NEUVE ("à froid") : pas de reprise d'un contexte precedent.
  const c = await ouvrirCompte(browser, "p-rolle-einsatzleiter", { pfad: "/plan" });
  out.heure_login_debut_ouverture = out.quand_debut;
  c.page.on("console", (msg) => { if (msg.type() === "error") erreursConsole.push({ horodatage: new Date().toISOString(), texte: msg.text() }); });
  c.page.on("pageerror", (err) => { erreursConsole.push({ horodatage: new Date().toISOString(), texte: String(err.stack || err) }); });
  const off = poserEcouteurComplet(c.context, ecritures, hotes.staging);

  try {
    await wiederholtPruefen(async () => { const h = await c.page.evaluate(hausInDerSeite); return { ok: h.haus }; }, { timeoutMs: 90000, taktMs: 500 });
    out.heure_login_maison_confirmee = new Date().toISOString();
    out.build_servi = await c.page.evaluate(() => {
      const s = Array.from(document.querySelectorAll("script[src]")).map((x) => x.getAttribute("src"));
      const idx = s.find((x) => /index-.*\.js/.test(x || ""));
      return idx ? idx.replace(/^.*\//, "") : null;
    }).catch(() => null);

    await selectionnerKW45(c.page);
    const lignes = await listerLignes(c.page);
    const ligne = lignes.find((l) => l.nom === "Musterstadt A - déroulement nominal");
    if (!ligne) throw new Error("ligne 'Musterstadt A - déroulement nominal' introuvable");

    const nAvantOuverture = ecritures.length;
    await ouvrirParIndex(c.page, ligne.i);
    out.ecritures_a_l_ouverture_du_kasten = ecritures.slice(nAvantOuverture);

    out.etat_avant_geste = await lireEtatKasten(c.page);
    if (out.etat_avant_geste.bi !== BI_CIBLE) throw new Error(`bi relu (${out.etat_avant_geste.bi}) != attendu -- rien joue`);
    const dejaLa = (out.etat_avant_geste.gemeldets || []).find((g) => g.zeile === "0");
    if (dejaLa && clean(dejaLa.valeur) && clean(dejaLa.valeur) !== NOM) throw new Error(`zeile=0 porte deja une autre valeur (${dejaLa.valeur}) -- rien joue`);

    // --- LE GESTE, horodate precisement a chaque etape. ---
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
    if (!trouve.ok) throw new Error(`« ${NOM} » absent de la liste NamensWahl -- rien joue`);

    out.heure_clic_sur_le_nom = new Date().toISOString();
    await liste.nth(trouve.i).click({ timeout: 8000 });
    await feld.blur().catch(() => {});
    out.heure_apres_blur = new Date().toISOString();
    const relu = await feld.inputValue().catch(() => null);
    out.valeur_relue_juste_apres = relu;

    // Attente active d'une requete, comme la fois precedente (meme protocole).
    const t0 = Date.now();
    const nAvant = ecritures.length;
    const attendu = await wiederholtPruefen(async () => {
      const nouvelles = ecritures.slice(nAvant);
      return { ok: nouvelles.length > 0, nouvelles };
    }, { timeoutMs: 12000, taktMs: 300 }).catch((e) => ({ ok: false, grund: e.message }));
    out.attente_ecriture_reseau = { vue: !!attendu.ok, elapsed_ms: Date.now() - t0 };
    await c.page.waitForTimeout(2000);
    out.toasts = await c.page.locator('[data-testid="toast"]').allTextContents().catch(() => []);
    out.ecritures_apres_geste = ecritures.slice(nAvant);
    out.kasten_juste_apres = await lireEtatKasten(c.page);

    await c.page.waitForTimeout(500);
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
    } else {
      out.kasten_apres_reload = { erreur: "ligne introuvable apres reload" };
    }

    const gemeldetApresReload = (out.kasten_apres_reload?.gemeldets || []).find((g) => g.zeile === "0")?.valeur || null;
    out.schicht_apparait = gemeldetApresReload === NOM;
    out.perte_a_froid_reproduite = out.valeur_relue_juste_apres === NOM && !out.schicht_apparait;

    out.toutes_les_ecritures = ecritures;
    out.erreurs_console = erreursConsole;
    out.quand_fin = new Date().toISOString();
  } catch (e) {
    out.erreur_fatale = e.message;
    out.toutes_les_ecritures = ecritures;
    out.erreurs_console = erreursConsole;
    await c.page.screenshot({ path: join(dir, "echec-froid.png"), fullPage: true }).catch(() => {});
  } finally {
    off();
    await fermerCompte(c).catch(() => {});
    await browser.close().catch(() => {});
  }
  mkdirSync(dir, { recursive: true });
  const pfad = join(dir, `m01-froid-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(out, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(out, null, 2));
}
main().catch((e) => { console.error("ECHEC FATAL", e); process.exit(2); });
