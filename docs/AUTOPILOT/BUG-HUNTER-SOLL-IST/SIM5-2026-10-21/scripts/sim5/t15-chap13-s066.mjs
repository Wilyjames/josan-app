// ============================================================
//  T15 · CHAPITRE 13 · S066 « Le conducteur de B devient indisponible »
//  Périmètre du lot : S066-M01…M05.
//
//  LU AVANT D'ÉCRIRE (jamais deviné) :
//   - `aendern` (repository.js:153) REJOUE la porte du permis dès que
//     `fahrerId`/`fahrerName`/`datum` changent (commentaire « TEST 78 :
//     le changement de conducteur contourne la porte du permis » —
//     corrigé), et `fahrtSpeichern` lui passe bien `fuehrerscheine`.
//     Un conducteur sans permis au dossier doit donc être REFUSÉ ici
//     aussi : c'est la contre-épreuve de P03, et elle ne demande de
//     créer AUCUNE donnée.
//   - `fgProblemRepository.melden` n'a que trois appelants d'écran
//     (FgVorschlaege ×3, MaFahrgemeinschaftPanel ×2) et tous portent
//     sur le registre FAHRGN. Aucun écran ne peut donc ouvrir un
//     Problem sur une Fahrt saisie à la main : P01 et N01 se mesurent
//     comme tels, ils ne se supposent pas.
//   - N02 se joue proprement : une SECONDE Fahrt, même chantier, AUTRE
//     JOUR (03.11), doit rester intacte quand on corrige celle du 02.11.
//
//  PERMIS — RÈGLE TENUE : seuls Benoit (M02) et Cem (M03) ont un
//  Führerschein dans ce staging. Je n'en pose AUCUN nouveau pour faire
//  passer une mesure (consigne de campagne). M02 est donc le conducteur
//  qui défaille, M03 le remplaçant ; M01/M04/M05 sont mesurés dans le
//  rôle que leur état permet réellement — passagers — pour P05.
//
//  PRUDENCE PERSONNEL RÉEL (§7) : la feuille « Fahrer » porte tout le
//  roster. Jamais capturée, jamais relevée en bloc.
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, wiederholtPruefen } from "./aides.mjs";

const JOUR = "2026-11-02";          // la Fahrt corrigée
const JOUR_TEMOIN = "2026-11-03";   // la Fahrt témoin de N02
const BAUSTELLE = "T15 SIM5 — Trajet d'exercice";
const SANS_PERMIS = "Daria Muster";   // M04 — aucun Führerschein au dossier
const REMPLACANT = "Cem Muster";      // M03 — permis posé au chapitre 11
const NOUVELLE_ABFAHRT = "05:45";
const NOUVEAU_LIEU = "Sammelplatz Bahnhof 2, Gelsenkirchen";
const MA_LECTEURS = [
  { code: "M03", compte: "p-sim5-m03", nom: "Cem Muster", role: "remplaçant (conducteur)" },
  { code: "M04", compte: "p-sim5-m04", nom: "Daria Muster", role: "passagère ajoutée" },
  { code: "M01", compte: "p-sim5-m01", nom: "Alice Muster", role: "passagère d'origine" },
];

const R = {
  etape: "S066", quand: new Date().toISOString(),
  build_servi_debut: null, build_servi_fin: null,
  jour_corrige: JOUR, jour_temoin: JOUR_TEMOIN,
  assertions: {}, instances: {}, journal: [], refus: [],
};
const dire = (k, v) => { R.journal.push({ [k]: v }); console.log(`  ${k} :`, JSON.stringify(v)); };

const buildServi = (page) => page.evaluate(() => {
  const s = [...document.querySelectorAll("script[src]")].map((x) => x.src);
  return (s.map((u) => (u.match(/index-[A-Za-z0-9_-]+\.js/) || [])[0]).filter(Boolean))[0] || null;
});
const toastTexte = (page) => page.locator('[data-testid="toast"]').first().innerText().catch(() => null);
async function toastChange(page, avant, { timeoutMs = 12000 } = {}) {
  const r = await wiederholtPruefen(async () => {
    const t = await toastTexte(page);
    return { ok: t != null && t !== avant, valeur: t };
  }, { timeoutMs, taktMs: 400 });
  return r.valeur;
}
async function wahlParTexte(page, knopf, texteExact) {
  await knopf.click();
  const ligne = page.locator(`.jw-blatt button.jw-zeile:has-text("${texteExact}")`).first();
  const vu = await ligne.waitFor({ state: "visible", timeout: 8000 }).then(() => true).catch(() => false);
  if (!vu) { await page.keyboard.press("Escape").catch(() => {}); return false; }
  await ligne.click();
  await page.waitForTimeout(300);
  return true;
}
const carteDeLaFahrt = (page) => page.locator('.uk-karte')
  .filter({ hasText: BAUSTELLE }).filter({ hasNot: page.locator('text=Neue Fahrt') }).first();

async function ouvrirFahrten(page) {
  await page.locator('[data-anker="fg.reiter-fahrten"]').click();
  await page.locator('.uk-karte:has-text("Neue Fahrt")').first().waitFor({ state: "visible", timeout: 20000 });
}
async function reglerLeJour(page, jour) {
  const champ = page.locator(".kf-lt-akt input").first();
  await champ.fill(jour);
  await champ.dispatchEvent("change").catch(() => {});
  await page.waitForTimeout(1400);
  return champ.inputValue().catch(() => null);
}

const browser = await chromium.launch({ executablePath: resoudreCheminChromium(), headless: true });
let bureau = null;
const preuves = dossierPreuve("S066");
try {
  bureau = await ouvrirCompte(browser, "p-rolle-fahrgemeinschaft", { pfad: "/fahrgemeinschaft" });
  const page = bureau.page;
  await page.waitForLoadState("networkidle", { timeout: 60000 }).catch(() => {});
  R.build_servi_debut = await buildServi(page);
  console.log("  build servi (début) :", R.build_servi_debut);
  await ouvrirFahrten(page);

  // ---------- ⓪ LA FAHRT TÉMOIN DU 03.11 (garde N02) ----------
  dire("jour_temoin_regle", await reglerLeJour(page, JOUR_TEMOIN));
  if (!(await carteDeLaFahrt(page).count())) {
    const neuve = page.locator('.uk-karte:has-text("Neue Fahrt")').first();
    await neuve.locator('input[list="fg-baustellen"]').fill(BAUSTELLE);
    const k = neuve.locator("button.jw-knopf");
    await wahlParTexte(page, k.nth(0), "Benoit Muster");
    await wahlParTexte(page, k.nth(1), "Privatauto");
    await neuve.locator('input[type="number"]').fill("2");
    const t = neuve.locator('input.inp:not([type="number"]):not([list])');
    await t.nth(0).fill("07:30");
    await t.nth(1).fill("Sammelplatz Témoin 3");
    const av = await toastTexte(page);
    await neuve.locator('button:has-text("Anlegen")').click();
    dire("toast_fahrt_temoin", await toastChange(page, av));
  }
  const temoinAvant = await carteDeLaFahrt(page).innerText().catch(() => null);
  R.assertions.temoin_avant = temoinAvant;

  // ---------- ① LA FAHRT DU 02.11, PUIS LA PORTE DU PERMIS (P03) ----------
  dire("jour_corrige_regle", await reglerLeJour(page, JOUR));
  const carte = carteDeLaFahrt(page);
  dire("fahrt_du_02_11_presente", await carte.count().then((n) => n > 0));
  R.assertions.avant_correction = await carte.innerText().catch(() => null);

  await carte.locator('button:has-text("Fahrt bearbeiten")').click();
  await page.waitForTimeout(600);
  const form = carte.locator(".fgrid");
  // contre-épreuve : un conducteur SANS permis au dossier doit être refusé
  const prisSansPermis = await wahlParTexte(page, form.locator("button.jw-knopf").nth(0), SANS_PERMIS);
  dire("conducteur_sans_permis_selectionnable", prisSansPermis);
  if (prisSansPermis) {
    const av = await toastTexte(page);
    await form.locator('button:has-text("Speichern")').click();
    const t = await toastChange(page, av);
    dire("toast_tentative_sans_permis", t);
    R.assertions.P03_refus_sans_permis = { texte: t, refuse: !!t && !/geändert ✓/i.test(t) };
    if (t && !/geändert ✓/i.test(t)) R.refus.push({ geste: "Fahrer wechseln vers un conducteur sans permis", texte: t });
  }

  // ---------- ② LE VRAI REMPLACEMENT (P02) + TREFFPUNKT/ABFAHRT (P04) ----------
  const formOuvert = await carte.locator(".fgrid").count();
  if (!formOuvert) { await carte.locator('button:has-text("Fahrt bearbeiten")').click(); await page.waitForTimeout(600); }
  const form2 = carte.locator(".fgrid");
  dire("remplacant_selectionne", await wahlParTexte(page, form2.locator("button.jw-knopf").nth(0), REMPLACANT));
  const champsEdit = form2.locator("input.inp");
  await champsEdit.nth(0).fill(NOUVELLE_ABFAHRT);
  await champsEdit.nth(1).fill(NOUVEAU_LIEU);
  const av2 = await toastTexte(page);
  await form2.locator('button:has-text("Speichern")').click();
  const t2 = await toastChange(page, av2);
  dire("toast_remplacement", t2);
  R.assertions.P02_toast = t2;

  // passager ajouté (P04, « passagers corrigés si nécessaire »)
  await page.waitForTimeout(1200);
  const carteB = carteDeLaFahrt(page);
  const av3 = await toastTexte(page);
  await carteB.locator('button:has-text("Mitfahrer")').first().click();
  await page.waitForTimeout(500);
  dire("passager_ajoute_selectionne", await wahlParTexte(page, carteB.locator("button.jw-knopf").first(), SANS_PERMIS));
  await carteB.locator('button:has-text("Einsteigen")').click();
  dire("toast_passager_ajoute", await toastChange(page, av3));

  // ---------- ③ RELECTURE APRÈS RECHARGEMENT ----------
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.waitForLoadState("networkidle", { timeout: 45000 }).catch(() => {});
  await ouvrirFahrten(page);
  await reglerLeJour(page, JOUR);
  await page.waitForTimeout(1200);
  const relu = await carteDeLaFahrt(page).innerText().catch(() => null);
  R.assertions.apres_correction = relu;
  dire("carte_relue_02_11", relu);
  await carteDeLaFahrt(page).screenshot({ path: join(preuves, "S066-carte-apres-remplacement.png") }).catch(() => {});

  await reglerLeJour(page, JOUR_TEMOIN);
  await page.waitForTimeout(1000);
  const temoinApres = await carteDeLaFahrt(page).innerText().catch(() => null);
  R.assertions.temoin_apres = temoinApres;
  R.assertions.N02_temoin_intact = !!temoinAvant && temoinAvant === temoinApres;
  dire("N02_temoin_intact", R.assertions.N02_temoin_intact);

  // ---------- ④ P01/N01 : UN PROBLEM EXISTE-T-IL POUR CETTE FAHRT ? ----------
  await page.locator('[data-anker="fg.reiter-probleme"]').click();
  await page.waitForTimeout(1200);
  const lignes = page.locator('[data-anker="einsatzleiter-fg-fahrer-fehlt"]');
  const n = await lignes.count();
  let aNous = 0;
  for (let i = 0; i < n; i++) {
    const tx = await lignes.nth(i).innerText().catch(() => "");
    if (tx.includes(BAUSTELLE)) aNous += 1;
  }
  R.assertions.P01_probleme_pour_notre_fahrt = aNous;
  dire("probleme_total_et_pour_notre_fahrt", { total: n, pour_notre_fahrt: aNous });

  R.build_servi_fin = await buildServi(page);
} catch (e) {
  R.erreur_bureau = String(e && e.message || e);
  console.log("  ERREUR bureau :", R.erreur_bureau);
} finally {
  if (bureau) await fermerCompte(bureau).catch(() => {});
}

// ---------- ⑤ P05 : LE NOUVEAU TRAJET EST-IL LISIBLE PAR LES PARTICIPANTS ? ----------
for (const m of MA_LECTEURS) {
  let c = null;
  try {
    c = await ouvrirCompte(browser, m.compte, { pfad: "/ma/profil" });
    const p = c.page;
    await p.waitForLoadState("networkidle", { timeout: 60000 }).catch(() => {});
    const panneau = p.locator('[data-anker="mitarbeiter-fahrgemeinschaft"]').first();
    const la = await panneau.waitFor({ state: "visible", timeout: 20000 }).then(() => true).catch(() => false);
    const txt = la ? await panneau.innerText().catch(() => null) : null;
    const o = {
      role_dans_le_trajet: m.role,
      panneau_present: la,
      trajet_visible: !!txt && txt.includes(BAUSTELLE),
      nouvelle_abfahrt_lisible: !!txt && txt.includes(NOUVELLE_ABFAHRT),
      problem_melden_disponible: la ? await panneau.locator('button:has-text("Problem melden")').count() : 0,
      texte_panneau: txt,
    };
    R.instances[`S066-${m.code}`] = o;
    console.log(`  ${m.code} (${m.nom}) :`, JSON.stringify({ ...o, texte_panneau: undefined }));
    if (la) await panneau.screenshot({ path: join(preuves, `S066-${m.code}-panneau-ma.png`) }).catch(() => {});
  } catch (e) {
    R.instances[`S066-${m.code}`] = { erreur: String(e && e.message || e) };
    console.log(`  ERREUR ${m.code} :`, String(e && e.message || e));
  } finally { if (c) await fermerCompte(c).catch(() => {}); }
}

await browser.close().catch(() => {});
writeFileSync(new URL("./_t15-chap13-s066-resultat.json", import.meta.url), JSON.stringify(R, null, 2));
console.log("  build servi (fin) :", R.build_servi_fin);
