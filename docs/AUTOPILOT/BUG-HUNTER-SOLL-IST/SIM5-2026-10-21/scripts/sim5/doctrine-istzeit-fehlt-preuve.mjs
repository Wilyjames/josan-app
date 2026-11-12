// ============================================================
//  SIM5-2026-10-21 · TRAIN LOHN — PREUVE 2 demandée par le coordinateur
//  (02h56 UTC réel) : mot de le propriétaire (CONSIGNES-SIM5.md §0 bis, 04h55 réel,
//  commit 62501eaf6) : « sans Istzeit, la journée se paie sur le plan,
//  avec l'avertissement "Istzeit manquante" sur le Stundenzettel. »
//
//  Implémenté par le lot A (commit 3c627ae95, branche sim5/korrektur-kosten,
//  PAS ENCORE fondu dans sim5/kampagne au moment où ce script est écrit --
//  "entre au train 4" selon la doctrine). Phrase allemande exacte (l'app
//  rend en allemand -- "Oktober 2026"/"November 2026" déjà observés) :
//    "Istzeit fehlt — der Lohn rechnet auf dem Plan, nicht auf erfassten
//     Zeiten."
//  Affichée via un helper NachweisTab.jsx (art einsatz, netMin > 0, !aufIst,
//  datum >= ISTZEIT_PFLICHT_AB), sous le total, à côté de la ligne du n°138.
//
//  PLAN DE PREUVE (lecture seule, sujets du jeu uniquement) :
//   1. build_servi DOIT correspondre au build attendu APRÈS la pose du
//      train 4 (paramétrable via BUILD_ATTENDU env, défaut = dernier build
//      connu -- À METTRE À JOUR dès l'annonce du nouveau build, comme
//      toujours, sans présumer qu'il correspond encore à la reconnexion).
//   2. Pour chacun des 5 sujets du jeu, sur le mois affiché par défaut :
//      chercher le hint "Istzeit fehlt" (`.hint`, substring) ET relever
//      Lohnkosten-Gesamt.
//   3. Verdict PAR SUJET : hint PRÉSENT + montant NON NUL = cohérent avec
//      la doctrine (journée payée au plan, avertissement affiché) ;
//      hint ABSENT + montant NUL = pas d'instance (aucune journée
//      einsatz >= ISTZEIT_PFLICHT_AB sans Istzeit) ; hint ABSENT + montant
//      NON NUL = cohérent SI la journée a bien son Istzeit (pas une preuve
//      en soi sans vérifier aussi les lignes journalières) ; hint PRÉSENT +
//      montant NUL = INCOHÉRENT, à signaler (la phrase dit "payé au plan"
//      mais rien n'est payé -- ABW candidat).
//   4. AUCUN verdict PASS/FAILED global tant qu'au moins un sujet ne porte
//      pas une vraie journée einsatz sans Istzeit après le Stichtag --
//      exactement la même discipline que pour ÜZ : pas d'instance, pas de
//      verdict fabriqué.
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, wiederholtPruefen, journalEcrituresPoser } from "./aides.mjs";
import { navigieren, waehlen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";
import { supabaseHosts } from "./garde-reseau.mjs";

// À METTRE À JOUR dès l'annonce du build du train 4 (ou surcharger via
// BUILD_ATTENDU=... en variable d'environnement, comme kap15-ohne-auto).
const BUILD_ATTENDU = process.env.BUILD_ATTENDU || "index-6_SYAMZ3.js";
const NOMS_JEU = ["Alice Muster", "Benoit Muster", "Cem Muster", "Daria Muster", "Elena Beispiel"];
const M_ID = { "Alice Muster": "M01", "Benoit Muster": "M02", "Cem Muster": "M03", "Daria Muster": "M04", "Elena Beispiel": "M05" };
const PHRASE_SUBSTRING = "Istzeit fehlt"; // allemand -- l'app rend en allemand, confirmé (Oktober 2026/November 2026)

function lireBuild(page) {
  return page.evaluate(() => {
    const scripts = Array.from(document.querySelectorAll("script[src]")).map((s) => s.getAttribute("src"));
    const idx = scripts.find((s) => /index-.*\.js/.test(s || ""));
    return idx ? idx.replace(/^.*\//, "") : null;
  }).catch(() => null);
}
function parseEuroCents(txt) {
  if (txt == null) return null;
  const m = String(txt).replace(/[^\d,.-]/g, "");
  if (!m) return null;
  const n = parseFloat(m.replace(",", "."));
  return Number.isFinite(n) ? Math.round(n * 100) : null;
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const hotes = supabaseHosts();
  const r = {
    konto: "p-rolle-lohn", quand: new Date().toISOString(),
    instance: "DOCTRINE PAIE -- mot de le propriétaire (62501eaf6) : Istzeit manquante paie le plan + avertissement affiché, sujets sans/avec Istzeit après ISTZEIT_PFLICHT_AB",
  };
  let c;
  try {
    c = await ouvrirCompte(browser, "p-rolle-lohn", { pfad: "/" });
    const ecritures = [];
    const off = journalEcrituresPoser(c.context, ecritures, { hoteStagingSupabase: hotes.staging });
    const dir = dossierPreuve("doctrine-istzeit-fehlt");

    r.build_servi = await lireBuild(c.page);
    if (r.build_servi !== BUILD_ATTENDU) {
      r.arret = `build inattendu (${r.build_servi}), attendu ${BUILD_ATTENDU} -- rien ne dit vrai dans les minutes qui suivent une pose, je n'insiste pas`;
      writeFileSync(join(dir, "RESULTATS.json"), JSON.stringify(r, null, 2) + "\n");
      console.log("ARRET:", r.arret);
      return;
    }

    r.navigation = await navigieren(c.page, "/lohnauto").catch((e) => ({ erreur: e.message }));
    await wiederholtPruefen(async () => {
      const n = await c.page.locator("button", { hasText: "Nachweis" }).count().catch(() => 0);
      return { ok: n > 0 };
    }, { timeoutMs: 60000, taktMs: 1500 });
    const ongletNachweis = c.page.getByRole("button", { name: "Nachweis", exact: true }).first();
    if (!(await ongletNachweis.count().catch(() => 0))) {
      r.erreur_en_cours_de_route = "onglet Nachweis introuvable";
      writeFileSync(join(dir, "RESULTATS.json"), JSON.stringify(r, null, 2) + "\n");
      console.log(JSON.stringify(r, null, 2));
      return;
    }
    await ongletNachweis.click();
    await wiederholtPruefen(async () => {
      const n = await c.page.locator(".kf-lt-akt .jw-knopf").count().catch(() => 0);
      return { ok: n >= 2 };
    }, { timeoutMs: 20000, taktMs: 800 });

    r.sujets = {};
    for (const nom of NOMS_JEU) {
      const choix = await waehlen(c.page, ".kf-lt-akt .w-text .jw-knopf", nom).catch((e) => ({ ok: false, grund: e.message }));
      if (!choix.ok) { r.sujets[nom] = { erreur: choix.grund }; continue; }
      await c.page.waitForTimeout(600);
      try {
        const contexteAffiche = await c.page.evaluate(() => Array.from(document.querySelectorAll(".kf-lt-akt .jw-knopf")).map((b) => b.textContent.trim())).catch(() => []);
        const gesamtTexte = await c.page.evaluate(() => {
          const panneaux = Array.from(document.querySelectorAll(".ln-panel"));
          const panneau = panneaux.find((p) => /Lohnkosten/i.test(p.querySelector(".ln-panel-t")?.textContent || "")) || panneaux[0];
          if (!panneau) return null;
          const table = panneau.querySelector("table.tbl-karten");
          const rows = table ? Array.from(table.querySelectorAll("tbody tr")) : [];
          const last = rows[rows.length - 1];
          if (!last) return null;
          const cells = last.querySelectorAll("td");
          return cells.length ? cells[cells.length - 1].textContent.trim() : null;
        }).catch(() => null);
        const hintPresent = await c.page.evaluate((sub) => (
          Array.from(document.querySelectorAll(".hint")).some((d) => (d.textContent || "").includes(sub))
        ), PHRASE_SUBSTRING).catch(() => null);
        const hintTexteComplet = await c.page.evaluate((sub) => {
          const d = Array.from(document.querySelectorAll(".hint")).find((d) => (d.textContent || "").includes(sub));
          return d ? d.textContent.trim() : null;
        }, PHRASE_SUBSTRING).catch(() => null);
        const gesamtCents = parseEuroCents(gesamtTexte);
        let diagnostic;
        if (hintPresent && gesamtCents > 0) diagnostic = "COHERENT_AVEC_DOCTRINE -- avertissement present, montant paye au plan (non nul).";
        else if (!hintPresent && (gesamtCents === 0 || gesamtCents == null)) diagnostic = "PAS_D_INSTANCE -- pas d'avertissement, pas de montant : aucune journee einsatz sans Istzeit apres le Stichtag visible ici (rien a prouver ou refuter sur ce sujet/mois).";
        else if (!hintPresent && gesamtCents > 0) diagnostic = "A_VERIFIER -- montant non nul SANS avertissement : coherent SEULEMENT si la/les journee(s) de ce montant portent bien leur Istzeit -- necessite une lecture ligne-par-ligne (voir chap-paie-uez-azk-preuve.mjs) avant de conclure.";
        else diagnostic = "INCOHERENT_CANDIDAT_ABW -- avertissement present mais montant NUL : la phrase dit 'paye au plan' mais Lohnkosten-Gesamt = 0 -- a signaler, ne pas poser sans relecture des lignes.";
        r.sujets[nom] = {
          mitarbeiter_id: M_ID[nom], contexte_affiche: contexteAffiche,
          lohnkosten_gesamt_ecran: gesamtTexte, lohnkosten_gesamt_ecran_cents: gesamtCents,
          hint_istzeit_fehlt_present: hintPresent, hint_istzeit_fehlt_texte: hintTexteComplet,
          diagnostic,
        };
        // Capture cadree (ce sujet seul, aucune liste de personnes) du panneau
        // Lohnkosten (total + hints), pour verser la preuve de ce qui est lu.
        const panneauLohnkosten = c.page.locator(".ln-panel", { has: c.page.locator(".ln-panel-t", { hasText: "Lohnkosten" }) }).first();
        const boite = await panneauLohnkosten.boundingBox().catch(() => null);
        if (boite) {
          await c.page.screenshot({ path: join(dir, `preuve-doctrine-${M_ID[nom]}.png`), clip: boite }).catch(() => {});
        }
      } catch (e) {
        r.sujets[nom] = { erreur: e.message };
      }
    }

    const entrees = Object.values(r.sujets).filter((s) => !s.erreur);
    const incoherents = entrees.filter((s) => s.diagnostic && s.diagnostic.startsWith("INCOHERENT"));
    const coherents = entrees.filter((s) => s.diagnostic && s.diagnostic.startsWith("COHERENT"));
    const sansInstance = entrees.filter((s) => s.diagnostic === "PAS_D_INSTANCE -- pas d'avertissement, pas de montant : aucune journee einsatz sans Istzeit apres le Stichtag visible ici (rien a prouver ou refuter sur ce sujet/mois).");
    r.verdict = entrees.length === 0 ? "AUCUNE_LECTURE"
      : incoherents.length > 0 ? "CANDIDAT_ABW_A_VERIFIER"
      : coherents.length > 0 ? "INSTANCE_TROUVEE_COHERENTE_AVEC_DOCTRINE"
      : sansInstance.length === entrees.length ? "AUCUNE_INSTANCE_TROUVEE"
      : "A_VERIFIER_LIGNE_PAR_LIGNE";
    r.verdict_detail = `${entrees.length}/${NOMS_JEU.length} sujet(s) lu(s) ; ${coherents.length} coherent(s) avec la doctrine, ${incoherents.length} incoherent(s) (candidat ABW), ${sansInstance.length} sans instance. Rappel : la doctrine demande aussi un sujet AVEC Istzeit (hint absent, montant non nul, verifie ligne-par-ligne) pour la preuve symetrique -- voir sujets avec diagnostic A_VERIFIER.`;

    r.ecritures = ecritures;
    off();
    writeFileSync(join(dir, "RESULTATS.json"), JSON.stringify(r, null, 2) + "\n");
    console.log("ECRIT:", join(dir, "RESULTATS.json"));
    console.log("VERDICT:", r.verdict, "--", (r.verdict_detail || "").slice(0, 200));
  } catch (e) {
    r.erreur_en_cours_de_route = e.message;
    console.error("ECHEC:", e);
  } finally {
    if (c) await fermerCompte(c).catch(() => {});
  }
  await browser.close().catch(() => {});
}
main().catch((e) => { console.error("doctrine-istzeit-fehlt-preuve : ECHEC FATAL", e); process.exit(2); });
