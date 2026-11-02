// ============================================================
//  T15 · CHAPITRE 13 · S065 « Nous préparons un trajet à la main »
//  (Fahrgemeinschaft → Fahrten). Périmètre du lot : S065-M01, S065-M02.
//
//  LU AVANT D'ÉCRIRE (jamais deviné) :
//   - FahrgemeinschaftBereich.jsx, onglet « Fahrten » : le formulaire
//     « + Neue Fahrt » porte Ziel(Baustelle, input libre + datalist),
//     Fahrer, Fahrzeug, Plätze, Abfahrt, Abfahrtsort, Ziel-Adresse, et
//     « Anlegen ». Les listes de choix sont des JosanWahl (clause 459) :
//     bouton `.jw-knopf`, feuille `.jw-blatt` POSÉE DANS LE CORPS du
//     document (createPortal), lignes `button.jw-zeile[data-wert]`.
//   - `anlegen` passe par `fahrgemeinschaftRepository.anlegen`, qui
//     refuse un Fahrer sans Führerschein valide (règle 7 / clause 170)
//     et appelle `monatSperrePruefen(datum, "Fahrt anlegen")`
//     (repository.js:129). Octobre 2026 est CLOS (chap. 11 et 12) : la
//     Fahrt se pose donc sur le 02.11.2026 (lundi de la KW45, la semaine
//     que joue la campagne — CONSIGNES-SIM5.md §281), pas sur aujourd'hui.
//   - DEUX REGISTRES (repository.js:385) : la Fahrt saisie ici vit dans
//     FAHRG_KEY ; le panneau du salarié (App.jsx#MaFahrgemeinschaftPanel,
//     /ma/profil, ancre « mitarbeiter-fahrgemeinschaft ») lit
//     `fahrgemeinschaftenRepository` = FAHRGN_KEY. C'est exactement ce
//     que P02/P03 mettent à l'épreuve : on le MESURE, on ne le conclut pas.
//   - Führerschein : seuls Benoit (M02) et Cem (M03) en ont un dans ce
//     staging (posé au chapitre 11, précondition nommée du contrat
//     « Capacité/permis/date connus »). Le conducteur sera donc Benoit.
//
//  PRUDENCE PERSONNEL RÉEL (CONSIGNES-SIM5.md §7) : la feuille du choix
//  « Fahrer » porte TOUT le roster du staging. Elle n'est JAMAIS capturée
//  ni relevée en bloc — on lit seulement le `data-wert` des lignes dont le
//  texte est exactement l'un de nos cinq noms, puis on la referme.
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, wiederholtPruefen } from "./aides.mjs";

const JOUR = "2026-11-02";                       // lundi KW45, hors du mois clos
const BAUSTELLE = "T15 SIM5 — Trajet d'exercice";
const ABFAHRT = "06:15";
const ABFAHRTSORT = "Sammelplatz Musterweg 1, Gelsenkirchen";
const MA = [
  { code: "M01", compte: "p-sim5-m01", nom: "Alice Muster" },
  { code: "M02", compte: "p-sim5-m02", nom: "Benoit Muster" },
];
const CONDUCTEUR = "Benoit Muster";   // M02 — le seul de mon périmètre qui ait un permis
const PASSAGER = "Alice Muster";      // M01

const R = {
  etape: "S065", quand: new Date().toISOString(),
  build_servi_debut: null, build_servi_fin: null,
  jour_joue: JOUR, instances: {}, journal: [], refus: [],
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

/** Choisit une valeur dans un JosanWahl SANS jamais relever la feuille entière.
 *  Rend le `data-wert` retenu, ou null. */
async function wahlParTexte(page, knopf, texteExact) {
  await knopf.click();
  const ligne = page.locator(`.jw-blatt button.jw-zeile:has-text("${texteExact}")`).first();
  const vu = await ligne.waitFor({ state: "visible", timeout: 8000 }).then(() => true).catch(() => false);
  if (!vu) { await page.keyboard.press("Escape").catch(() => {}); return null; }
  const wert = await ligne.getAttribute("data-wert");
  await ligne.click();
  await page.waitForTimeout(300);
  return wert;
}

/** La carte de NOTRE Fahrt (jamais « la première trouvée » — leçon du ch. 8). */
const carteDeLaFahrt = (page) =>
  page.locator('.uk-karte').filter({ hasText: BAUSTELLE }).filter({ hasNot: page.locator('text=Neue Fahrt') }).first();

async function reglerLeJour(page) {
  const champ = page.locator(".kf-lt-akt input").first();
  await champ.fill(JOUR);
  await champ.dispatchEvent("change").catch(() => {});
  await page.waitForTimeout(1200);
  return champ.inputValue().catch(() => null);
}

async function ouvrirFahrten(page) {
  await page.locator('[data-anker="fg.reiter-fahrten"]').click();
  await page.locator('.uk-karte:has-text("Neue Fahrt")').first().waitFor({ state: "visible", timeout: 20000 });
}

const browser = await chromium.launch({ executablePath: resoudreCheminChromium(), headless: true });
let bureau = null;
const preuves = dossierPreuve("S065");
try {
  // ---------- ① LE BUREAU POSE LE TRAJET ----------
  bureau = await ouvrirCompte(browser, "p-rolle-fahrgemeinschaft", { pfad: "/fahrgemeinschaft" });
  const page = bureau.page;
  await page.waitForLoadState("networkidle", { timeout: 60000 }).catch(() => {});
  R.build_servi_debut = await buildServi(page);
  console.log("  build servi (début) :", R.build_servi_debut);

  await ouvrirFahrten(page);
  dire("jour_regle", await reglerLeJour(page));
  dire("cartes_avant", await page.locator('.uk-karte').count());

  const neuve = page.locator('.uk-karte:has-text("Neue Fahrt")').first();
  await neuve.locator('input[list="fg-baustellen"]').fill(BAUSTELLE);
  const knopfs = neuve.locator("button.jw-knopf");
  const wertFahrer = await wahlParTexte(page, knopfs.nth(0), CONDUCTEUR);
  dire("fahrer_choisi_wert", wertFahrer ? "(id retenu)" : null);
  R.instances.fahrer_trouve_dans_la_liste = !!wertFahrer;
  const wertFzg = await wahlParTexte(page, knopfs.nth(1), "Privatauto");
  dire("fahrzeug_choisi", wertFzg);

  const champs = neuve.locator("input.inp");
  // ordre du JSX : Ziel(Baustelle) · [JosanWahl x2] · Plätze · Abfahrt · Abfahrtsort · Ziel-Adresse
  await neuve.locator('input[type="number"]').fill("3");
  const textes = neuve.locator('input.inp:not([type="number"]):not([list])');
  await textes.nth(0).fill(ABFAHRT);
  await textes.nth(1).fill(ABFAHRTSORT);
  dire("nb_champs_texte_formulaire", await textes.count());

  const avantToast = await toastTexte(page);
  await neuve.locator('button:has-text("Anlegen")').click();
  const t1 = await toastChange(page, avantToast);
  dire("toast_apres_anlegen", t1);
  if (t1 && /geschlossen|nicht mehr möglich|Führerschein|fehlt/i.test(t1)) R.refus.push({ geste: "Fahrt anlegen", texte: t1 });

  await page.waitForTimeout(1500);
  const carte = carteDeLaFahrt(page);
  const posee = await carte.count().then((n) => n > 0);
  dire("carte_posee", posee);

  if (posee) {
    // ---------- ② UN PASSAGER MONTE ----------
    const avantT2 = await toastTexte(page);
    await carte.locator('button:has-text("Mitfahrer")').first().click();
    await page.waitForTimeout(500);
    const wertP = await wahlParTexte(page, carte.locator("button.jw-knopf").first(), PASSAGER);
    dire("passager_trouve", !!wertP);
    await carte.locator('button:has-text("Einsteigen")').click();
    const t2 = await toastChange(page, avantT2);
    dire("toast_apres_einsteigen", t2);
    if (t2 && /geschlossen|nicht mehr möglich/i.test(t2)) R.refus.push({ geste: "Einsteigen", texte: t2 });

    // ---------- ③ P01 : LE TRAJET CONSERVE SES CHAMPS (après rechargement) ----------
    await page.reload({ waitUntil: "domcontentloaded" });
    await page.waitForLoadState("networkidle", { timeout: 45000 }).catch(() => {});
    await ouvrirFahrten(page);
    await reglerLeJour(page);
    await page.waitForTimeout(1200);
    const carte2 = carteDeLaFahrt(page);
    const relu = await carte2.innerText().catch(() => null);
    R.instances.carte_relue_apres_rechargement = relu;
    dire("carte_relue", relu);
    // la carte ne porte QUE nos gens — capture scopée autorisée
    await carte2.screenshot({ path: join(preuves, "S065-carte-fahrt-bureau.png") }).catch(() => {});
    R.instances.P01 = {
      baustelle: !!relu && relu.includes(BAUSTELLE),
      abfahrt: !!relu && relu.includes(ABFAHRT),
      abfahrtsort: !!relu && relu.includes("Musterweg 1"),
      fahrer: !!relu && relu.includes(CONDUCTEUR),
      passager: !!relu && relu.includes(PASSAGER),
    };
    // P04 : le responsable relit qui est réellement prévu
    R.instances.P04_liste_relue = R.instances.P01.fahrer && R.instances.P01.passager;
  }
  R.build_servi_fin = await buildServi(page);
} catch (e) {
  R.erreur_bureau = String(e && e.message || e);
  console.log("  ERREUR bureau :", R.erreur_bureau);
} finally {
  if (bureau) await fermerCompte(bureau).catch(() => {});
}

// ---------- ④ P02/P03/N01/N02 : CE QUE VOIENT LE CONDUCTEUR ET LE PASSAGER ----------
for (const m of MA) {
  let c = null;
  try {
    c = await ouvrirCompte(browser, m.compte, { pfad: "/ma/profil" });
    const p = c.page;
    await p.waitForLoadState("networkidle", { timeout: 60000 }).catch(() => {});
    const panneau = p.locator('[data-anker="mitarbeiter-fahrgemeinschaft"]').first();
    const la = await panneau.waitFor({ state: "visible", timeout: 20000 }).then(() => true).catch(() => false);
    const txt = la ? await panneau.innerText().catch(() => null) : null;
    const o = {
      panneau_present: la,
      trajet_visible: !!txt && txt.includes(BAUSTELLE),
      gestes: {
        ich_komme: la ? await panneau.locator('button:has-text("Ich komme")').count() : 0,
        problem_melden: la ? await panneau.locator('button:has-text("Problem melden")').count() : 0,
        kann_nicht: la ? await panneau.locator('button:has-text("Kann nicht mitfahren")').count() : 0,
      },
      texte_panneau: txt,
    };
    R.instances[`S065-${m.code}`] = o;
    console.log(`  ${m.code} (${m.nom}) :`, JSON.stringify({ ...o, texte_panneau: undefined }));
    if (la) await panneau.screenshot({ path: join(preuves, `S065-${m.code}-panneau-ma.png`) }).catch(() => {});
  } catch (e) {
    R.instances[`S065-${m.code}`] = { erreur: String(e && e.message || e) };
    console.log(`  ERREUR ${m.code} :`, String(e && e.message || e));
  } finally { if (c) await fermerCompte(c).catch(() => {}); }
}

await browser.close().catch(() => {});
writeFileSync(new URL("./_t15-chap13-s065-resultat.json", import.meta.url), JSON.stringify(R, null, 2));
console.log("  build servi (fin) :", R.build_servi_fin);
