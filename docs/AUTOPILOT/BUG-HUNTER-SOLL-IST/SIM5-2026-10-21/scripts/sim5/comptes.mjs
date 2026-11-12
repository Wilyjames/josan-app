// ============================================================
//  SIM5-2026-10-21 · LOT 0 · UN COMPTE, UN CONTEXTE, SUR LE STAGING EN LIGNE.
//
//  Ne réinvente rien : la porte de connexion de la maison
//  (scripts/v10/oeil/vt2609-anmeldung.mjs, par scripts/v10/lauf4/ecran/
//  anmelden.mjs) et le pool de contextes (scripts/v10/lauf4/ecran/konten.mjs)
//  existent déjà et savent déjà ouvrir un compte sur une adresse QUELCONQUE
//  du staging (`basisPruefen` refuse tout ce qui n'est pas staging). On les
//  RÉUTILISE ici avec deux seuls changements :
//    1. l'adresse de base = le staging EN LIGNE (pas une copie figée locale) ;
//    2. le dossier d'état = C:\Users\wilfr\JosanV10\sim5-state (la campagne
//       SIM5 a son propre dossier, séparé de lauf4-state et de
//       lauf4-state-staging-reel : un compte, un seul contexte, sur une
//       seule machine — mémoire « un compte = un seul contexte a la fois »).
//    3. LA GARDE posée sur chaque contexte est celle du JEU RÉEL
//       (garde-reseau.mjs), pas celle du jeu à blanc.
//
//  Comptes jouables : les 15 p-rolle-* (scripts/v10/oeil/rollen-konten.mjs,
//  ALLE_ROLLEN) et, dès que S002 les aura créés, p-sim5-m01..m05.
// ============================================================
import { fileURLToPath, pathToFileURL } from "node:url";
import { join } from "node:path";
import { readFileSync, existsSync } from "node:fs";
import { homedir } from "node:os";
import { resoudreCheminChromium } from "../../../../../../scripts/v10/lauf4/ecran/chromium-resoudre.mjs";
import { kampagneCoffreVorhanden } from "../../../../../../scripts/v10/oeil/vt2609-anmeldung.mjs";
import {
  stateDir, statePfad, stateBefund, stateSchreiben, kontoPruefen, kontoMail, originVon, KontextPool,
} from "../../../../../../scripts/v10/lauf4/ecran/konten.mjs";
import { basisPruefen, journalGefahr, kontoAnmelden } from "../../../../../../scripts/v10/lauf4/ecran/anmelden.mjs";
import { ALLE_ROLLEN } from "../../../../../../scripts/v10/oeil/rollen-konten.mjs";
import { gardeJeuPoser, supabaseHosts, STAGING_ORIGIN } from "./garde-reseau.mjs";
import { connecter } from "./porte.mjs";

/** « disposition » pour les 15 p-rolle-* (bureau), « mitarbeiter » pour les
 *  p-sim5-m0X (mesure du 21.10 : l'onglet par défaut de l'écran de
 *  connexion vaut « mitarbeiter », et un compte Disposition laissé dessus
 *  est refusé avec « keine Mitarbeiter-Akte » — Wortlaut 550). */
export const mondeDuCompte = (konto) => (/^p-sim5-m\d\d$/.test(String(konto)) ? "mitarbeiter" : "disposition");

/** Adapte porte.mjs#connecter à la forme attendue par
 *  scripts/v10/lauf4/ecran/anmelden.mjs#kontoAnmelden : `porte(page, {karte, sekunden})`. */
async function porteSim5(page, { karte, sekunden } = {}) {
  return connecter(page, { konto: karte.kurz, mail: karte.konto, welt: mondeDuCompte(karte.kurz), sekunden });
}

// Cloud K9 (mesure du 21.10, lot 0) : le chemin Windows litteral de le propriétaire,
// resolu par `path.resolve` sur un POSIX, n'est PAS refuse par la garde de
// `stateDir` (son nom commence par « C: », qui passe le test `/^[A-Za-z]:/`
// prevu pour un DISQUE Windows) — il atterrit comme un dossier au nom
// litteral « C:\Users\... » A L'INTERIEUR du depot (sous la racine du
// paquet), exactement ce que la doctrine interdit (« un etat de session
// porte un jeton et ne vit jamais dans le depot »). Sur un poste non-Windows,
// on pose donc le dossier d'etat sous le HOME reel de la machine, jamais
// sous le chemin Windows tel quel.
export const SIM5_STATE_DIR = stateDir({
  stateDir: process.platform === "win32" ? "C:\\Users\\wilfr\\JosanV10\\sim5-state" : join(homedir(), "JosanV10", "sim5-state"),
});
export const STAGING = STAGING_ORIGIN;

/** Les 15 comptes de bureau (p-rolle-<drole>), tels que rollen-konten.mjs
 *  les nomme. Court-noms (sans @josan-test.invalid), pour les CLI. */
export const COMPTES_ROLLE = Object.freeze(ALLE_ROLLEN.map((r) => r.mail.split("@")[0]));

/** Les 5 comptes MA de la campagne — n'existent qu'après S002 (invitation
 *  depuis la fiche, Team & Rollen). Ce module ne les CRÉE jamais. */
export const COMPTES_MA = Object.freeze(["p-sim5-m01", "p-sim5-m02", "p-sim5-m03", "p-sim5-m04", "p-sim5-m05"]);

/** Écritures en cours de geste, comptées par la garde — remis à zéro par
 *  `nouveauGeste()`, relu par `gesteEchoue()` après chaque pas du scénario. */
let abandons = [];
let gesteCourant = { id: null, uhr: null };
export function nouveauGeste(id, uhr = new Date().toISOString()) { gesteCourant = { id, uhr }; abandons = []; return gesteCourant; }
export function gesteEchoue() { return abandons.length > 0; }
export function abandonsDuGeste() { return [...abandons]; }
function melde(note) { abandons.push(note); console.error(`  [GARDE] ABANDONNÉ : ${note.methode} ${note.host}${note.pfad} — ${note.grund}`); }

/** L'état d'un compte, sans rien ouvrir (konten.mjs#stateBefund). */
export function etatCompte(konto, { dir = SIM5_STATE_DIR, origin = STAGING } = {}) {
  const pfad = statePfad(dir, konto);
  if (!existsSync(pfad)) return { konto: kontoPruefen(konto), ok: false, grund: "jamais connecté (aucun état enregistré)" };
  let brut;
  try { brut = JSON.parse(readFileSync(pfad, "utf8")); }
  catch (e) { return { konto: kontoPruefen(konto), ok: false, grund: `état illisible : ${e.message}` }; }
  const b = stateBefund(brut, origin);
  return { konto: kontoPruefen(konto), ok: b.ok, grund: b.grund };
}

/**
 * Ouvre UN compte sur le staging en ligne : reconnecte par la porte de la
 * maison si l'état est mort ou absent, puis rend un contexte Playwright AVEC
 * la garde du jeu réel déjà posée. `browser` : instance Chromium/Chrome déjà
 * lancée (une seule à la fois — mémoire RAM). Rend { context, page, konto }.
 */
export async function ouvrirCompte(browser, konto, { dir = SIM5_STATE_DIR, basis = STAGING, log = console.log, viewport = { width: 1440, height: 900 }, pfad = "/" } = {}) {
  const k = kontoPruefen(konto);
  basisPruefen(basis); // refuse tout ce qui n'est pas le staging — jamais la production
  const hotes = supabaseHosts();
  const et = etatCompte(k, { dir, origin: basis });
  if (!et.ok) {
    log(`  ${k} : ${et.grund} — connexion par la porte de la maison…`);
    const gefahr = journalGefahr();
    if (gefahr) throw new Error(`connexion refusée : ${gefahr}`);
    const coffre = kampagneCoffreVorhanden();
    if (!coffre.da) throw new Error(`coffre de campagne absent : ${coffre.grund}`);
    const r = await kontoAnmelden(browser, { konto: k, basis, dir, log, porte: porteSim5, schreiben: stateSchreiben });
    if (!r.lebt) throw new Error(`connexion refusée pour ${k} : ${r.grund}`);
  }
  const state = JSON.parse(readFileSync(statePfad(dir, k), "utf8"));
  const context = await browser.newContext({ storageState: state, locale: "de-DE", timezoneId: "Europe/Berlin", viewport });
  const garde = await gardeJeuPoser(context, { hotes, compte: k, melde, geste: () => gesteCourant });
  if (!garde) { await context.close().catch(() => {}); throw new Error(`la garde réseau n'a pas pu être posée sur le contexte de ${k} : connexion refusée`); }
  const page = await context.newPage();
  // Mesure du 21.10 (lot 0 cloud, essai de fumée reel) : CE contexte est
  // NEUF (storageState rejoue le jeton, mais la page elle-meme nait sur
  // about:blank) — sans navigation explicite ici, un appelant qui relit la
  // maison tout de suite (fumee.mjs#essaiCompte) la cherche sur une page
  // vide et echoue systematiquement, meme quand la connexion elle-meme a
  // reussi (« etat ecrit »). La porte de connexion (kontoAnmelden) navigue
  // dans SON PROPRE contexte, jamais celui-ci. On charge donc l'app ici,
  // sous la garde du jeu REEL deja posee (gardeJeuPoser ci-dessus, pas la
  // garde du jeu a blanc de kontoAnmelden) : c'est elle qui doit juger
  // chaque requete de ce premier chargement.
  // `pfad` (defaut « / ») permet d'arriver directement sur un ecran nomme :
  // les chapitres en ont besoin, l'essai de fumee s'en passe.
  await page.goto(new URL(pfad || "/", basis).toString(), { waitUntil: "domcontentloaded", timeout: 90000 });
  return { context, page, konto: k };
}

/** Réécrit l'état d'un compte après usage (toujours, même en échec de pas). */
export async function fermerCompte({ context, konto }, { dir = SIM5_STATE_DIR, basis = STAGING, log = console.log } = {}) {
  try {
    const state = await context.storageState();
    const r = stateSchreiben(statePfad(dir, konto), state, originVon(basis));
    log(`  ${konto} : ${r.geschrieben ? "état réécrit" : r.grund}`);
  } finally { await context.close().catch(() => {}); }
}

export { resoudreCheminChromium, KontextPool };

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2);
  const arg = (n, d = null) => { const i = args.indexOf(`--${n}`); return i >= 0 && args[i + 1] && !args[i + 1].startsWith("--") ? args[i + 1] : d; };
  const flag = (n) => args.includes(`--${n}`);
  (async () => {
    const spec = arg("konten", "");
    const konten = spec ? spec.split(",").map((s) => s.trim()).filter(Boolean) : COMPTES_ROLLE;
    if (flag("pruefen")) {
      for (const k of konten) { const e = etatCompte(k); console.log(`${e.ok ? "vivant " : "absent "} ${e.konto} : ${e.grund}`); }
      process.exit(0);
    }
    const { chromium } = await import("@playwright/test");
    // Cloud K9 : la révision Chromium attendue par Playwright 1.64 n'est pas
    // celle préinstallée sous PLAYWRIGHT_BROWSERS_PATH, et `channel: "chrome"`
    // suppose un Google Chrome système absent de ce conteneur (mesure du
    // 21.10, lot 0 cloud : « Chromium distribution 'chrome' is not found »).
    // `resoudreCheminChromium()` trouve le binaire déjà là ; `undefined` sur
    // un poste qui a bien son Chrome (ex. machine de le propriétaire) laisse Playwright
    // choisir seul, comme avant.
    const executablePath = resoudreCheminChromium();
    const browser = await chromium.launch(executablePath ? { headless: !flag("visible"), executablePath } : { headless: !flag("visible"), channel: "chrome" });
    let erreurs = 0;
    try {
      for (const k of konten) {
        try {
          const c = await ouvrirCompte(browser, k);
          console.log(`ok    ${k} : contexte ouvert, garde posée`);
          await fermerCompte(c);
        } catch (e) { erreurs++; console.log(`ÉCHEC ${k} : ${e.message}`); }
      }
    } finally { await browser.close().catch(() => {}); }
    process.exit(erreurs ? 1 : 0);
  })().catch((e) => { console.error(`comptes.mjs : ${e.message}`); process.exit(2); });
}
