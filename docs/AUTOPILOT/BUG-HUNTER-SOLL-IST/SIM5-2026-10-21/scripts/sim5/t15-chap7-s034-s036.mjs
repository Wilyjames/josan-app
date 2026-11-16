// ============================================================
//  T15 · CHAPITRE 7 · S034 (Einsatzleitung saisit une réponse téléphonique
//  « stellvertretend » pour M01-M05), S035 (Verwaltung relit le dossier de
//  chacun), S036 (Mitarbeiter télécharge le .ics, COMMUN — M01 représentatif)
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, wiederholtPruefen, journalEcrituresPoser } from "./aides.mjs";
import { supabaseHosts } from "./garde-reseau.mjs";
import { toastsHolen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

const MA = [
  { id: "M01", nom: "Alice Muster" },
  { id: "M02", nom: "Benoit Muster" },
  { id: "M03", nom: "Cem Muster" },
  { id: "M04", nom: "Daria Muster" },
  { id: "M05", nom: "Elena Beispiel" },
];
const GRUND_TEL = "T15 SIM5 25.10 — réponse orale recueillie au téléphone (mesure)";

function lireBuild(page) {
  return page.evaluate(() => {
    const scripts = Array.from(document.querySelectorAll("script[src]")).map((s) => s.getAttribute("src"));
    const idx = scripts.find((s) => /index-.*\.js/.test(s || ""));
    return idx ? idx.replace(/^.*\//, "") : null;
  }).catch(() => null);
}

async function attendre(page, selecteur, timeoutMs = 30000) {
  return wiederholtPruefen(async () => ({ ok: (await page.locator(selecteur).count()) > 0 }), { timeoutMs, taktMs: 800 });
}

/** La campagne joue la KW45 (02-06.11.2026, CONSIGNES-SIM5.md §281) — les
 *  écrans « plan », « unbest » (entre autres) ouvrent par défaut sur la
 *  semaine RÉELLE courante (KW43 le 25.10), qui ne porte aucun Einsatz des
 *  cinq comptes de jeu. Sans ce réglage, S034/S036 ne trouvent rien à
 *  mesurer — pas parce que l'app refuse, mais parce qu'on regarde la
 *  mauvaise semaine (même motif que l'hypothèse notée pour S015/chapitre 3,
 *  jamais vérifiée à l'époque — vérifiée et confirmée ici). */
async function allerVersKW45(page) {
  const picker = page.locator('[aria-label="Woche wählen"]').first();
  const presente = await picker.count().then((n) => n > 0).catch(() => false);
  if (!presente) return { ok: false, grund: "sélecteur de semaine absent sur cet écran" };
  const estKnopf = await picker.evaluate((e) => e.classList.contains("jw-knopf"));
  const knopf = estKnopf ? picker : picker.locator(".jw-knopf").first();
  await knopf.click();
  const option = page.locator('[role="option"]', { hasText: /KW\s*45\b/ }).first();
  const dispo = await option.count().then((n) => n > 0).catch(() => false);
  if (!dispo) { await page.keyboard.press("Escape").catch(() => {}); return { ok: false, grund: "KW45 absente des semaines proposées" }; }
  const texte = await option.innerText().catch(() => null);
  await option.click();
  await page.waitForTimeout(600);
  return { ok: true, semaine: texte };
}

// ------------------------------------------------------------
//  S034 — p-rolle-einsatzleiter, /unbest.
// ------------------------------------------------------------
async function s034UneInstance(page, ma) {
  const o = { id: ma.id };
  const board = page.locator('[data-anker="einsatzleiter-unbest-board-lecture"]');
  const row = board.locator(".ub-row", { hasText: ma.nom }).first();
  const presente = await row.count().then((n) => n > 0).catch(() => false);
  o.ligne_offen_presente = presente;
  if (!presente) {
    o.note = "aucune vacation offen/pendeln/geändert pour cette personne cette semaine — rien à confirmer dans cette passe";
    return o;
  }
  const boutonErfassen = row.locator("button", { hasText: "Rückmeldung erfassen" });
  await boutonErfassen.click();
  const panneau = row.locator(".ub-erf");
  await panneau.waitFor({ state: "visible", timeout: 8000 });

  // Quelle = Telefon (JosanWahl).
  const choix = panneau.locator(".ub-erf-q .jw-knopf");
  await choix.click();
  await page.locator('[role="option"]', { hasText: "Telefon" }).first().click();

  // Grund (le motif, conservé dans l'entrée).
  await panneau.locator("textarea.ta").fill(GRUND_TEL);

  // UNE vacation précise (P01 : le retour est lié à la personne ET à LA
  // mission annoncée — jamais « toute la semaine » d'un coup).
  const premiereVacation = panneau.locator(".ub-erf-s").first();
  const libelle = await premiereVacation.locator("span").first().innerText().catch(() => null);
  o.vacation_visee = libelle;
  await premiereVacation.locator("button.bst-ok.mini").click();
  const toasts = await toastsHolen(page);
  o.toast = toasts;

  // P02 : le retour quitte la liste « à faire » et rejoint « Entschieden ».
  await wiederholtPruefen(async () => {
    const n = await page.locator('[data-anker="bestaetigung.entschieden"]', { hasText: ma.nom }).count().catch(() => 0);
    return { ok: n > 0 };
  }, { timeoutMs: 10000, taktMs: 500 });
  const entree = page.locator('[data-anker="bestaetigung.entschieden"]', { hasText: ma.nom }).first();
  o.entree_entschieden_presente = await entree.count().then((n) => n > 0).catch(() => false);
  o.entree_texte = await entree.innerText().catch(() => null);
  await entree.screenshot({ path: join(dossierPreuve("S034-" + ma.id), "entschieden.png") }).catch(() => {});
  return o;
}

/** P03, sur UNE seule instance (M01) : reprise motivée puis relecture de la
 *  réponse finalement conservée — la famille d'étapes partage le même
 *  mécanisme de reprise, vérifié une fois en représentant, pas cinq. */
async function s034Reprise(page, ma) {
  const o = {};
  const entree = page.locator('[data-anker="bestaetigung.entschieden"]', { hasText: ma.nom }).first();
  const bouton = entree.locator('[data-anker="bestaetigung.rueck-zuruecknehmen"]');
  const dispo = await bouton.count().then((n) => n > 0).catch(() => false);
  o.bouton_rueckgaengig_dispo = dispo;
  if (!dispo) return o;
  await bouton.click();
  const modal = page.locator(".frage-voll");
  await modal.waitFor({ state: "visible", timeout: 8000 });
  await modal.fill("T15 SIM5 25.10 — reprise motivée (mesure, re-confirmation immédiate)");
  await page.locator("button.btn-prim").last().click();
  const toastsReprise = await toastsHolen(page);
  o.toast_reprise = toastsReprise;

  // Re-confirmer la même vacation, pour relire la réponse FINALEMENT
  // conservée (P03) — pas seulement constater qu'elle a disparu.
  const row = page.locator('[data-anker="einsatzleiter-unbest-board-lecture"]').locator(".ub-row", { hasText: ma.nom }).first();
  const reparu = await row.count().then((n) => n > 0).catch(() => false);
  o.ligne_reparue_apres_reprise = reparu;
  if (reparu) {
    await row.locator("button", { hasText: "Rückmeldung erfassen" }).click();
    const panneau = row.locator(".ub-erf");
    await panneau.waitFor({ state: "visible", timeout: 8000 });
    await panneau.locator(".ub-erf-q .jw-knopf").click();
    await page.locator('[role="option"]', { hasText: "Telefon" }).first().click();
    await panneau.locator("textarea.ta").fill("T15 SIM5 25.10 — re-confirmation après reprise (mesure)");
    await panneau.locator(".ub-erf-s").first().locator("button.bst-ok.mini").click();
    await wiederholtPruefen(async () => {
      const n = await page.locator('[data-anker="bestaetigung.entschieden"]', { hasText: ma.nom }).count().catch(() => 0);
      return { ok: n > 0 };
    }, { timeoutMs: 10000, taktMs: 500 });
  }
  const entreeFinale = page.locator('[data-anker="bestaetigung.entschieden"]', { hasText: ma.nom }).first();
  o.entree_finale_texte = await entreeFinale.innerText().catch(() => null);
  await entreeFinale.screenshot({ path: join(dossierPreuve("S034-" + ma.id), "apres-reprise.png") }).catch(() => {});
  return o;
}

// ------------------------------------------------------------
//  S035 — p-rolle-verwaltung, /bestaetigungen (Personalakte, lecture seule).
// ------------------------------------------------------------
async function s035UneInstance(page, ma) {
  const o = { id: ma.id };
  const conteneur = page.locator('[data-anker="bestaetigungen"]');
  // Le data-testid est posé SUR la JosanWahl elle-même (comme machbarkeit.
  // funktion-0 au chapitre 5) : le bouton « jw-knopf » peut être l'élément
  // lui-même, pas forcément un enfant — même garde que seite.mjs#waehlen.
  const selecteur = conteneur.locator('[data-testid="bestaetigungen-ma"]').first();
  const estKnopf = await selecteur.evaluate((e) => e.classList.contains("jw-knopf"));
  const knopf = estKnopf ? selecteur : selecteur.locator(".jw-knopf").first();
  const aUnKnopf = await knopf.count().then((n) => n > 0).catch(() => false);
  if (aUnKnopf) { await knopf.click(); await page.locator('[role="option"]', { hasText: ma.nom }).first().click(); }
  else { await selecteur.selectOption({ label: ma.nom }).catch(() => {}); }

  await wiederholtPruefen(async () => {
    const t = await conteneur.innerText().catch(() => "");
    return { ok: t.includes(ma.nom) && !/Erst einen Mitarbeiter wählen/.test(t) };
  }, { timeoutMs: 10000, taktMs: 500 });
  await page.waitForTimeout(500);

  o.texte = (await conteneur.innerText().catch(() => "")).replace(/\s+/g, " ").trim();
  o.en_vertretung_present = /in Vertretung/.test(o.texte);
  // « ☎ Telefon » (avec l'icône) ne sort que d'une LIGNE réelle — le bandeau
  // d'explication en haut de l'écran cite aussi le mot « Telefon », sans
  // l'icône, et ne doit pas compter comme une preuve de donnée.
  o.telefon_present = /☎\s*Telefon/.test(o.texte);
  o.aucune_bestaetigung = /Keine erfasste Bestätigung für diesen Mitarbeiter/.test(o.texte);
  await conteneur.screenshot({ path: join(dossierPreuve("S035-" + ma.id), "dossier.png") }).catch(() => {});
  return o;
}

// ------------------------------------------------------------
//  S036 — Mitarbeiter, .ics (COMMUN, M01 représentatif).
// ------------------------------------------------------------
async function s036(c) {
  const o = {};
  await attendre(c.page, ".maapp, nav.tabbar");
  await c.page.goto(new URL("/ma/plan", c.page.url()).toString(), { waitUntil: "domcontentloaded" }).catch(() => {});
  await attendre(c.page, "button.btn-ics");
  o.semaine_kw45 = await allerVersKW45(c.page);
  await attendre(c.page, "button.btn-ics");
  // Avant de télécharger : le plan affiché cette semaine contient-il des
  // Einsätze du tout, pour ne pas confondre « .ics vide car rien à
  // transcrire » avec « .ics vide alors que le plan en montre ».
  const planTexte = await c.page.locator(".maapp, main").first().innerText().catch(() => "");
  o.plan_semaine_texte_extrait = planTexte.replace(/\s+/g, " ").trim().slice(0, 400);
  o.plan_semble_vide = /keine Einsätze|Noch nichts geplant|nichts eingeplant/i.test(planTexte);
  const [download] = await Promise.all([
    c.page.waitForEvent("download", { timeout: 15000 }),
    c.page.locator("button.btn-ics").click(),
  ]);
  const chemin = join(dossierPreuve("S036"), "josan-plan.ics");
  await download.saveAs(chemin);
  const contenu = readFileSync(chemin, "utf8");
  o.fichier = chemin;
  o.commence_par_vcalendar = /^BEGIN:VCALENDAR/.test(contenu.trim());
  o.nb_vevent = (contenu.match(/BEGIN:VEVENT/g) || []).length;
  o.contient_valarm = /BEGIN:VALARM/.test(contenu);
  const toasts = await toastsHolen(c.page);
  o.toast = toasts;
  const boutonPush = c.page.locator('[data-anker="ma-plan.push"]');
  o.push_texte = await boutonPush.innerText().catch(() => null);
  return o;
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const resultat = { quand: new Date().toISOString(), chapitre: 7 };
  try {
    const hotes = supabaseHosts();

    // ---- S034 ----
    {
      const c = await ouvrirCompte(browser, "p-rolle-einsatzleiter", { pfad: "/unbest" });
      const ecritures = [];
      const off = journalEcrituresPoser(c.context, ecritures, { hoteStagingSupabase: hotes.staging });
      try {
        resultat.build_servi = await lireBuild(c.page);
        await attendre(c.page, '[data-anker="einsatzleiter-unbest-board-lecture"]');
        resultat.semaine_kw45 = await allerVersKW45(c.page);
        await attendre(c.page, '[data-anker="einsatzleiter-unbest-board-lecture"]');
        resultat.S034 = {};
        for (const ma of MA) resultat.S034[ma.id] = await s034UneInstance(c.page, ma);
        resultat.S034_reprise_M01 = await s034Reprise(c.page, MA[0]);
      } finally {
        off();
        resultat.S034_ecritures = ecritures.length;
        await fermerCompte(c);
      }
    }

    // ---- S035 ----
    {
      const c = await ouvrirCompte(browser, "p-rolle-verwaltung", { pfad: "/bestaetigungen" });
      try {
        await attendre(c.page, '[data-anker="bestaetigungen"]');
        resultat.S035 = {};
        for (const ma of MA) resultat.S035[ma.id] = await s035UneInstance(c.page, ma);
      } finally {
        await fermerCompte(c);
      }
    }

    // ---- S036 ----
    {
      const c = await ouvrirCompte(browser, "p-sim5-m01", { pfad: "/ma/plan" });
      try {
        resultat.S036 = await s036(c);
      } finally {
        await fermerCompte(c);
      }
    }
  } finally {
    await browser.close().catch(() => {});
  }
  const dirJ = dossierPreuve("S034-S036-journal");
  writeFileSync(join(dirJ, `RESULTAT-${new Date().toISOString().replace(/[:.]/g, "-")}.json`), JSON.stringify(resultat, null, 2) + "\n");
  console.log(JSON.stringify(resultat, null, 2));
}
main();
