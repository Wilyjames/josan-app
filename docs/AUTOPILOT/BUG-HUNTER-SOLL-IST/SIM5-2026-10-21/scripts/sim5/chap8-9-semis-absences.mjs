// ============================================================
//  SIM5-2026-10-21 · S1-BUREAU · NOUVELLE PRIORITE (le propriétaire, 22.10 14h30
//  relayee par la coordination) : « insister dans les tests sur les Urlaub,
//  absences et leur impact dans le Lohn — cree des semis qui testent cela ».
//
//  Les deux semis de la fixture, par le chemin BUREAU (pas le compte MA) :
//    INC-B-LEAVE : Cem Muster (M03), Urlaub, 2026-11-10, "Urlaub accorde"
//      (remplacant M01 sur B — le remplacement lui-meme releve du train
//      Fuhrpark/Einsatzleitung, hors de mon perimetre).
//    INC-B-SICK  : Daria Muster (M04), Krankmeldung, 2026-11-11,
//      "Krankmeldung puis decision habilitee" — M02 ne remplace qu'apres
//      acte de planification autorise, AUCUNE somme ajoutee a BASE.
//
//  Chemin choisi : S043 (chapitre 9, "Verwaltung -> Antraege -> Telefonisch
//  gemeldet -> Abwesenheit erfassen") PUIS decision chefin/teamleiter
//  (S044/S039-equivalent) — DEUX gestes bureau, AUCUN besoin d'un compte
//  p-sim5-m0X. La part proprement "le salarie depose sa demande" (S038,
//  l'auto-service de M03) reste DELEGUEE a S1-ma (DEMANDES-MA.jsonl,
//  22.10 14h30) : elle teste un AUTRE chemin d'entree, distinct de celui-ci
//  — si S1-ma la joue aussi pour la MEME periode, le garde-fou n°36 (« un
//  jour ne compte jamais deux fois ») refusera l'un des deux, ce qui est en
//  soi une mesure valide, pas un echec de script.
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, journalEcrituresPoser } from "./aides.mjs";
import { navigieren } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";
import { supabaseHosts } from "./garde-reseau.mjs";

async function toastDe(page) {
  return page.locator('[data-testid="toast"]').first().innerText().catch(() => null);
}

/** Les JosanWahl de ce formulaire (Mitarbeiter, Art) n'ont PAS de
 *  data-anker (lu dans le JSX, App.jsx:13544/13549) — waehlen() ne peut
 *  donc pas les résoudre par ancre. Le composant (JosanWahl.jsx:209-234)
 *  nomme sa feuille par aria-controls DÈS l'ouverture : on clique le
 *  bouton `.jw-knopf` du label voulu, on lit l'id qu'il vient de poser,
 *  et on clique l'option dont le texte correspond, dans CETTE feuille. */
async function josanWahlParLabel(page, labelTexte, cibleTexte, { timeoutMs = 8000 } = {}) {
  const label = page.locator("label", { hasText: labelTexte }).first();
  const knopf = label.locator(".jw-knopf").first();
  await knopf.waitFor({ state: "visible", timeout: timeoutMs });
  await knopf.click();
  await page.waitForTimeout(250);
  const id = await knopf.getAttribute("aria-controls");
  if (!id) return { ok: false, grund: `aria-controls absent après clic sur « ${labelTexte} »` };
  const blatt = page.locator(`[id="${id}"]`);
  const ouverte = await blatt.first().waitFor({ state: "visible", timeout: timeoutMs }).then(() => true).catch(() => false);
  if (!ouverte) return { ok: false, grund: `la feuille de « ${labelTexte} » ne s'est pas ouverte` };
  const option = blatt.locator('[role="option"]', { hasText: cibleTexte }).first();
  const trouve = await option.count().then((n) => n > 0);
  if (!trouve) { await knopf.click().catch(() => {}); return { ok: false, grund: `option « ${cibleTexte} » introuvable sous « ${labelTexte} »` }; }
  await option.click();
  return { ok: true };
}

async function telefonischErfassen(page, { nom, typ, von, bis, notiz }) {
  const o = {};
  await navigieren(page, "/antr");
  const sec = page.locator('[data-anker="verwaltung-abwesenheit-telefonisch"]');
  await sec.first().waitFor({ state: "attached", timeout: 20000 });
  const bouton = sec.getByRole("button", { name: /Abwesenheit erfassen/ });
  if (await bouton.count()) await bouton.click();
  await page.waitForTimeout(400);
  o.choix_nom = await josanWahlParLabel(page, "Mitarbeiter", nom);
  const labelArt = typ === "krank" ? "Krankmeldung" : "Urlaub";
  o.choix_art = await josanWahlParLabel(page, "Art", labelArt);
  await sec.locator('label', { hasText: "von" }).locator('input[type="date"]').fill(von);
  await sec.locator('label', { hasText: "bis" }).locator('input[type="date"]').fill(bis || von);
  await sec.locator('.tel-notiz input').fill(notiz);
  await page.waitForTimeout(300);
  await sec.getByRole("button", { name: /Erfassen/ }).click();
  await page.waitForTimeout(1500);
  o.toast = await toastDe(page);
  return o;
}

async function partieVerwaltung() {
  const r = {};
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const hotes = supabaseHosts();
  const c = await ouvrirCompte(browser, "p-rolle-verwaltung", { pfad: "/antr" });
  const ecritures = [];
  const off = journalEcrituresPoser(c.context, ecritures, { hoteStagingSupabase: hotes.staging });
  try {
    r.urlaub_m03 = await telefonischErfassen(c.page, { nom: "Cem Muster", typ: "urlaub", von: "2026-11-10", bis: "2026-11-10", notiz: "SIM5 chapitre 8 (semis Lohn) — Urlaub accordé selon fixture INC-B-LEAVE" });
    // 25.10.2026, T15 — RETIRÉ : capture même non-fullPage de /antr (la
    // liste OFFEN/GENEHMIGT entière du staging est visible dans le
    // viewport par défaut, roster réel complet — CONSIGNES-SIM5.md §7,
    // trois captures de cette fonction constatées en leak et détruites ce
    // jour, manquées par le balayage du coordinateur e9e8079ee). Scoper au
    // panneau « telefonisch gemeldet » seul si une preuve visuelle est
    // vraiment nécessaire ; le texte lu (toast + section) suffit ici.
    await navigieren(c.page, "/antr");
    r.krank_m04 = await telefonischErfassen(c.page, { nom: "Daria Muster", typ: "krank", von: "2026-11-11", bis: "2026-11-11", notiz: "SIM5 chapitre 9 (semis Lohn) — Krankmeldung selon fixture INC-B-SICK" });
    // 25.10.2026, T15 — RETIRÉ : même raison que ci-dessus.
  } catch (e) { r.erreur_fatale = e.message; }
  finally {
    r.ecritures = ecritures;
    off();
    await fermerCompte(c);
    await browser.close().catch(() => {});
  }
  return r;
}

/** `data-typ` (App.jsx:13569) est la clef technique ("urlaub"/"krank"),
 *  pas le libellé traduit — robuste quel que soit la langue d'affichage. */
async function trouverLigne(page, { nom, typ }) {
  return page.locator(`[data-anker="teamleiter-antrag-urlaub"][data-typ="${typ}"]`, { hasText: nom }).first();
}

async function partieDecisionChefin() {
  const r = {};
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const hotes = supabaseHosts();
  const c = await ouvrirCompte(browser, "p-rolle-chefin", { pfad: "/antr" });
  const ecritures = [];
  const off = journalEcrituresPoser(c.context, ecritures, { hoteStagingSupabase: hotes.staging });
  try {
    await navigieren(c.page, "/antr");
    await c.page.locator('[data-anker="antr"]').first().waitFor({ state: "attached", timeout: 20000 });

    const ligneUrlaub = await trouverLigne(c.page, { nom: "Cem Muster", typ: "urlaub" });
    r.urlaub_m03_ligne_trouvee = await ligneUrlaub.count().then((n) => n > 0);
    if (r.urlaub_m03_ligne_trouvee) {
      await ligneUrlaub.getByRole("button", { name: /^Genehmigen$/ }).click();
      await c.page.waitForTimeout(1200);
      r.urlaub_m03_toast = await toastDe(c.page);
    }

    const ligneKrank = await trouverLigne(c.page, { nom: "Daria Muster", typ: "krank" });
    r.krank_m04_ligne_trouvee = await ligneKrank.count().then((n) => n > 0);
    if (r.krank_m04_ligne_trouvee) {
      await ligneKrank.getByRole("button", { name: /^Bestätigen$/ }).click();
      await c.page.waitForTimeout(1200);
      r.krank_m04_toast = await toastDe(c.page);
    }

    // Rechargement complet, PUIS relecture du statut reel des deux lignes.
    await c.page.reload({ waitUntil: "domcontentloaded" });
    await navigieren(c.page, "/antr");
    await c.page.locator('[data-anker="antr"]').first().waitFor({ state: "attached", timeout: 20000 });
    // 25.10.2026, T15 — RETIRÉ : `page.screenshot({fullPage:true})` sur
    // /antr montrait le roster réel complet (37+ Genehmigt, noms hors jeu)
    // — CONSIGNES-SIM5.md §7. Détruite ce jour, script patché pour ne plus
    // capturer que chaque ligne ciblée, jamais la page.
    const ligneUrlaubApres = await trouverLigne(c.page, { nom: "Cem Muster", typ: "urlaub" });
    r.urlaub_m03_statut_apres_reload = await ligneUrlaubApres.innerText().catch(() => null);
    const ligneKrankApres = await trouverLigne(c.page, { nom: "Daria Muster", typ: "krank" });
    r.krank_m04_statut_apres_reload = await ligneKrankApres.innerText().catch(() => null);
  } catch (e) { r.erreur_fatale = e.message; }
  finally {
    r.ecritures = ecritures;
    off();
    await fermerCompte(c);
    await browser.close().catch(() => {});
  }
  return r;
}

async function main() {
  const resultat = { quand: new Date().toISOString(), mission: "S1-bureau, nouvelle priorite 22.10 14h30 — semis Urlaub/Krankmeldung pour le train Lohn" };
  resultat.saisie_verwaltung = await partieVerwaltung();
  resultat.decision_chefin = await partieDecisionChefin();
  const dirJ = dossierPreuve("chap3-journal");
  const pfad = join(dirJ, `chap8-9-semis-absences-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(resultat, null, 2) + "\n");
  console.log("ECRIT:", pfad);
}
main().catch((e) => { console.error("chap8-9-semis-absences : ECHEC FATAL", e); process.exit(2); });
