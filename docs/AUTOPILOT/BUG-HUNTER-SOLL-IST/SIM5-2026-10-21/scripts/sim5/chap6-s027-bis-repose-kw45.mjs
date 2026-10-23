// ============================================================
//  SIM5-2026-10-21 · CHAPITRE 6 · S027 bis — REPOSER A, B, C SUR LA KW45.
//
//  Decision de la coordination (22.10, 07 h 30, CONSIGNES-SIM5.md §0bis
//  point 1) : le calendrier est celui de la fixture, FIGE — KW45 (lundi 2 au
//  vendredi 6 novembre 2026). Les chantiers poses le 22.10 matin sur la KW48
//  l'ont ete A TORT (ils compteraient en trop dans les totaux de novembre).
//  Ce script les recree sur la KW45, UN Kasten par jour ouvre (lundi a
//  vendredi, index 0 a 4), memes champs que ce matin (voir
//  chap6-s027-creer-baustellen.mjs pour le detail des choix assumes).
//
//  Reutilise creerUnChantier() mot pour mot (meme mecanisme, meme preuve),
//  simplement boucle sur les 5 jours ouvres au lieu d'un seul.
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, journalEcrituresPoser, wiederholtPruefen, hausInDerSeite, fuellen, schreibungenAbwarten, waehlen } from "./aides.mjs";
import { navigieren, refusGelesen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";
import { supabaseHosts } from "./garde-reseau.mjs";

const ICI = fileURLToPath(new URL(".", import.meta.url));
const RUN_DIR = join(ICI, "..", "..");
const FIXTURE = JSON.parse(readFileSync(join(RUN_DIR, "paket", "03-FIXTURE-5-MA.json"), "utf8"));
const WOCHE_PFAD = "/plan/kw45-2026";
const LUNDI_KW45 = "2026-11-02"; // paket/03-FIXTURE-5-MA.json#calendar.financial_week_monday
const JOURS_OUVRES = [0, 1, 2, 3, 4]; // Lundi=0 .. Vendredi=4 (DAYS_S)

/** Mesure du 22.10 (ce script, lot 1, essai A) : une navigation directe vers
 *  /plan/kw45-2026 AVANT que la semaine existe dans `data.weeks` ÉCHOUE EN
 *  SILENCE — l'écran reste sur la semaine courante (KW43), et les clics sur
 *  `.wm-linie-neu .wm-slot` visaient alors la MAUVAISE ligne (le Kasten ne
 *  s'ouvrait jamais). Preuve : evidence/S027-bis-KW45/ECHEC-A-j0-apres-clic.png,
 *  en-tete "KW 43".
 *
 *  Essai B (ce meme script, juste apres) : le geste "+ Woche" cree bien la
 *  bonne semaine (toast "Woche angelegt") mais l'ancrage automatique qui suit
 *  (App.jsx:1407, l'effet qui appelle `wocheNeuVerankern` a chaque changement
 *  de `data`) retombe sur un index DÉCALÉ D'UNE SEMAINE PLEINE (vu : KW 46,
 *  09.11-15.11.26, au lieu de KW 45) — une course entre le `setWi` posé par
 *  `addWeek` lui-meme et celui de cet effet, sur le MEME changement de
 *  `data.weeks`. Preuve : evidence/S027-bis-KW45/S027-bis-KW45-…-essaiB.json
 *  (`assurer_semaine.wp_apres` = "KW 46 · 09.11-15.11.26"), une semaine vide
 *  et sans Baustelle laissee par cet essai (aucun cout, aucun Kasten : objet
 *  du jeu negligeable, note ici plutot que corrige — la maison n'offre aucun
 *  geste de suppression d'une semaine, seulement d'une Baustelle, "rien ne
 *  s'efface jamais", Cahier §2).
 *
 *  CORRECTIF : ne jamais se fier a l'index que le clic a laisse derriere lui.
 *  Une fois le toast de creation lu, SELECTIONNER EXPLICITEMENT la semaine
 *  voulue dans le `JosanWahl` du selecteur de semaine (`.wp`) — exactement la
 *  regle « waehlen() pour toute JosanWahl » du cadre de mesure — ce qui pose
 *  le `wi` correct par son propre geste, quelle que soit la course gagnee
 *  avant. */
async function assurerSemaineKW45(page, dir) {
  const out = {};
  out.wp_avant = await page.locator(".wp").first().innerText().catch(() => null);
  if (!(out.wp_avant && /\bKW\s*45\b/.test(out.wp_avant))) {
    const champDate = page.locator(".addweek input");
    out.champ_date_present = await champDate.count();
    await champDate.fill(LUNDI_KW45).catch((e) => { out.fill_erreur = e.message; });
    await champDate.evaluate((el) => el.dispatchEvent(new Event("change", { bubbles: true }))).catch(() => {});
    const bouton = page.locator(".addweek button", { hasText: "Woche" });
    out.bouton_present = await bouton.count();
    await bouton.click({ timeout: 10000 }).catch((e) => { out.clic_erreur = e.message; });
    await page.waitForTimeout(1200);
    out.toast_apres = await page.locator('[data-testid="toast"]').allTextContents().catch(() => []);
    await schreibungenAbwarten(page, { timeoutMs: 20000 }).catch(() => {});
    await page.waitForTimeout(500);
    out.wp_apres_addweek_brut = await page.locator(".wp").first().innerText().catch(() => null);
  } else {
    out.deja_dessus_avant_selection = true;
  }
  // Selection EXPLICITE, independante de tout index laisse par le geste
  // "+ Woche" (voir note ci-dessus) : la seule preuve qui compte est celle du
  // selecteur APRES ce choix, jamais celle laissee par un autre geste.
  out.choix_explicite = await waehlen(page, ".wp", ["KW", "45"], { timeoutMs: 8000 }).catch((e) => ({ ok: false, grund: e.message }));
  await page.waitForTimeout(500);
  out.wp_apres = await page.locator(".wp").first().innerText().catch(() => null);
  out.sur_kw45 = !!(out.wp_apres && /\bKW\s*45\b/.test(out.wp_apres));
  await page.screenshot({ path: join(dir, "apres-addweek-kw45.png"), fullPage: false }).catch(() => {});
  return out;
}

async function creerUnChantier(page, site, dIndex, dir) {
  const r = { site: site.id, ref: site.ref, titre: site.title, jour_index: dIndex };
  const dayShift = (FIXTURE.day_shifts || []).find((x) => x.site === site.id);
  r.horaire_fixture = dayShift ? `${dayShift.start}-${dayShift.end}` : null;

  const boutonsAvant = await page.locator(".wm-linie-neu .wm-slot").count();
  r.boutons_avant = boutonsAvant;
  if (dIndex >= boutonsAvant) { r.erreur = `index de jour ${dIndex} hors bornes (${boutonsAvant} colonnes)`; return r; }

  const bouton = page.locator(".wm-linie-neu .wm-slot").nth(dIndex);
  await bouton.scrollIntoViewIfNeeded().catch(() => {});
  await bouton.click({ timeout: 10000 }).catch((e) => { r.clic_erreur = e.message; });
  r.toast_reel_immediat = await page.locator('[data-testid="toast"]').allTextContents().catch(() => []);
  await page.waitForTimeout(1200);
  let posee = await wiederholtPruefen(async () => {
    const n = await page.locator("#k2-detail .k2-name").count();
    return { ok: n > 0 };
  }, { timeoutMs: 8000, taktMs: 300 });
  r.kasten_ouvert_playwright_click = posee.ok;
  if (!posee.ok) {
    r.essai2_clic_natif = await page.evaluate((idx) => {
      const els = document.querySelectorAll(".wm-linie-neu .wm-slot");
      const el = els[idx];
      if (!el) return { ok: false, grund: "element absent a cet index au moment du clic natif" };
      el.click();
      return { ok: true, nb_boutons: els.length };
    }, dIndex).catch((e) => ({ ok: false, grund: e.message }));
    posee = await wiederholtPruefen(async () => {
      const n = await page.locator("#k2-detail .k2-name").count();
      return { ok: n > 0 };
    }, { timeoutMs: 8000, taktMs: 300 });
    r.kasten_ouvert_clic_natif = posee.ok;
  }
  r.kasten_ouvert = posee.ok;
  if (!posee.ok) {
    r.erreur = "le Kasten ouvert (#k2-detail) ne s'est pas pose apres le clic (playwright ET natif)";
    await page.locator("#k2-detail").screenshot({ path: join(dir, `ECHEC-${site.id}-j${dIndex}-apres-clic.png`) }).catch(() => {});
    return r;
  }

  const nomChamp = page.locator("#k2-detail .k2-name");
  await nomChamp.click();
  await nomChamp.fill(site.title);
  await nomChamp.blur().catch(() => {});
  await page.waitForTimeout(400);

  const fk = await fuellen(page, "k2-kunde-feld", "KUNDE-MUSTER", { timeoutMs: 8000 }).catch((e) => ({ ok: false, grund: e.message }));
  r.kunde_fuellen = fk;

  if (dayShift) {
    const fu = await fuellen(page, "kasten-uhrzeit", `${dayShift.start}-${dayShift.end}`, { timeoutMs: 8000 }).catch((e) => ({ ok: false, grund: e.message }));
    r.uhrzeit_fuellen = fu;
  }

  const fp = await fuellen(page, "kasten-pnr", site.ref, { timeoutMs: 8000 }).catch((e) => ({ ok: false, grund: e.message }));
  r.pnr_fuellen = fp;

  const fa = await fuellen(page, "kasten-adresse", "Musterstadt", { timeoutMs: 8000 }).catch((e) => ({ ok: false, grund: e.message }));
  r.adresse_fuellen = fa;

  r.anr_present = await page.locator('[data-anker="kasten-anr"]').count().catch(() => 0);
  r.treffpunkt_present = await page.locator('[data-anker="kasten-treffpunkt"]').count().catch(() => 0);
  r.ansprechpartner_present = await page.locator('[data-anker="kasten-ansprechpartner"]').count().catch(() => 0);

  await schreibungenAbwarten(page, { timeoutMs: 20000 }).catch(() => {});
  await page.waitForTimeout(800);
  r.refus_apres_saisie = await refusGelesen(page).catch(() => null);

  await page.locator("#k2-detail").screenshot({ path: join(dir, `kasten-${site.id}-j${dIndex}-rempli.png`) }).catch((e) => { r.capture_erreur = e.message; });

  r.nom_apres = await page.locator("#k2-detail .k2-name").inputValue().catch(() => null);
  r.kunde_apres = await page.locator('[data-anker="k2-kunde-feld"]').first().inputValue().catch(() => null);
  r.uhrzeit_apres = await page.locator('[data-anker="kasten-uhrzeit"]').first().inputValue().catch(() => null);
  r.pnr_apres = await page.locator('[data-anker="kasten-pnr"]').first().inputValue().catch(() => null);
  r.adresse_apres = await page.locator('[data-anker="kasten-adresse"]').first().inputValue().catch(() => null);

  // Fermer le Kasten avant de passer au suivant (etat propre).
  await page.locator("#k2-detail .k2-close").first().click({ timeout: 5000 }).catch(() => {});
  await page.waitForTimeout(400);

  return r;
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const hotes = supabaseHosts();
  const dir = dossierPreuve("S027-bis-KW45");
  const konto = process.env.SIM5_KONTO || "p-rolle-einsatzleiter";
  const out = { konto, quand: new Date().toISOString(), woche_pfad: WOCHE_PFAD };
  const c = await ouvrirCompte(browser, konto, { pfad: "/plan" });
  const ecritures = [];
  const off = journalEcrituresPoser(c.context, ecritures, { hoteStagingSupabase: hotes.staging });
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
    if (!posee.ok) throw new Error("la maison ne s'est pas posee sur /plan");

    out.assurer_semaine = await assurerSemaineKW45(c.page, dir);
    if (!out.assurer_semaine.sur_kw45) {
      throw new Error("la semaine KW45 n'est pas confirmee selectionnee (voir out.assurer_semaine) — AUCUNE creation tentee, par prudence");
    }

    out.chantiers = [];
    const siteFiltre = process.env.SIM5_SITE_SEUL;
    const sites = siteFiltre ? FIXTURE.sites.filter((s) => siteFiltre.split(",").includes(s.id)) : FIXTURE.sites;
    for (const site of sites) {
      for (const dIndex of JOURS_OUVRES) {
        const r = await creerUnChantier(c.page, site, dIndex, dir);
        out.chantiers.push(r);
        console.log(`  ${site.id} (${site.ref}) jour ${dIndex} : ${r.erreur ? "ECHEC — " + r.erreur : "cree, nom_apres=" + JSON.stringify(r.nom_apres)}`);
      }
    }

    // Relecture APRES RECHARGEMENT COMPLET — persistance reelle.
    await c.page.reload({ waitUntil: "domcontentloaded" }).catch(() => {});
    const posee2 = await wiederholtPruefen(async () => {
      const h = await c.page.evaluate(hausInDerSeite);
      return { ok: h.haus, ...h };
    }, { timeoutMs: 90000, taktMs: 500 });
    out.maison_posee_apres_reload = posee2.ok;
    await navigieren(c.page, WOCHE_PFAD);
    await c.page.waitForTimeout(2500);
    out.pathname_apres_reload = await c.page.evaluate(() => location.pathname).catch(() => null);
    out.lignes_apres_reload = await c.page.evaluate(() => Array.from(document.querySelectorAll(".wm-zl-name")).map((e) => (e.textContent || "").trim())).catch(() => []);
    // Compte, par site, le nombre de colonnes (jours) qui portent une Schicht.
    out.comptage_par_site = await c.page.evaluate((sites) => {
      const lignes = Array.from(document.querySelectorAll('[data-anker="wochenplan.zeile"]'));
      return sites.map((s) => {
        const ligne = lignes.find((l) => (l.querySelector(".wm-zl-name")?.textContent || "").trim().includes(s.title));
        if (!ligne) return { site: s.id, ligne_trouvee: false };
        const slots = ligne.querySelectorAll(".wm-slot-remplie, [data-anker='wochenplan.schicht']");
        return { site: s.id, ligne_trouvee: true, nb_cases_remplies: slots.length };
      });
    }, FIXTURE.sites).catch((e) => ({ erreur: e.message }));
    await c.page.screenshot({ path: join(dir, "wochenboard-kw45-apres-reload.png"), fullPage: false }).catch(() => {});

    out.ecritures = ecritures;
    out.console_messages = consoleMsgs;
  } catch (e) {
    out.erreur_en_cours_de_route = e.message;
  } finally {
    off();
    await fermerCompte(c).catch(() => {});
    await browser.close().catch(() => {});
  }
  const pfad = join(dir, `S027-bis-KW45-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  mkdirSync(dir, { recursive: true });
  writeFileSync(pfad, JSON.stringify(out, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(out, null, 2));
}
main().catch((e) => { console.error("ECHEC FATAL", e); process.exit(2); });
