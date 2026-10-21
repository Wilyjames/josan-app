// ============================================================
//  SIM5-2026-10-21 · LIGNE S5 (les formes) · OUVRIR UN COMPTE DE S5.
//
//  Fichier propre a la ligne S5 (prefixe s5-) : aucune autre ligne ne
//  l'ecrit, aucun fichier partage n'est modifie.
//
//  POURQUOI CE FICHIER EXISTE (mesure du 21.10, S5, reprise) :
//  comptes.mjs#ouvrirCompte delegue la CONNEXION a
//  scripts/v10/lauf4/ecran/anmelden.mjs#kontoAnmelden, qui pose sur le
//  contexte de connexion la garde du JEU A BLANC
//  (scripts/v10/lauf4/ecran/netz.mjs#gardeSetzen, `lesenOffen: true`).
//  Cette garde-la ne connait qu'UNE origine, celle de `basis`, et n'ouvre
//  /auth/v1/ que sur un hote `*.supabase.co`. Elle n'est PAS la garde du
//  jeu reel demandee par CONSIGNES-SIM5.md §3
//  (`RUN/scripts/sim5/garde-reseau.mjs`, « Pose-la sur chaque contexte de
//  navigateur »). Ici, on pose la garde DU JEU REEL des le contexte de
//  connexion : la production reste interdite, et l'hote Supabase du
//  staging passe en toutes methodes — la porte des sessions comprise.
//
//  Le secret ne transite jamais par ici : porte.mjs#connecter le lit
//  lui-meme (geheimnisLesen) et le tape au clavier. Ce fichier n'imprime
//  ni ne stocke que des noms d'hote, des chemins et des statuts.
// ============================================================
import { existsSync, readFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { resoudreCheminChromium } from "../../../../../../scripts/v10/lauf4/ecran/chromium-resoudre.mjs";
import { kampagneCoffreVorhanden } from "../../../../../../scripts/v10/oeil/vt2609-anmeldung.mjs";
import { statePfad, stateBefund, stateSchreiben, kontoPruefen, kontoMail, originVon } from "../../../../../../scripts/v10/lauf4/ecran/konten.mjs";
import { basisPruefen } from "../../../../../../scripts/v10/lauf4/ecran/anmelden.mjs";
import { gardeJeuPoser, supabaseHosts, STAGING_ORIGIN } from "./garde-reseau.mjs";
import { connecter } from "./porte.mjs";
import { SIM5_STATE_DIR, mondeDuCompte } from "./comptes.mjs";

/** Les deux seuls comptes de la ligne S5 — PERIMETRES-SIM5.md. Toute autre
 *  valeur est refusee ici meme : un compte d'une autre ligne se volerait son
 *  jeton de rafraichissement. */
export const COMPTES_S5 = Object.freeze(["p-rolle-unterkunft", "p-rolle-fahrgemeinschaft"]);

export function compteS5Pruefen(konto) {
  const k = kontoPruefen(konto);
  if (!COMPTES_S5.includes(k)) throw new Error(`${k} n'appartient pas a la ligne S5 (PERIMETRES-SIM5.md) : refuse`);
  return k;
}

export const STAGING = STAGING_ORIGIN;

/** L'etat d'un compte, sans rien ouvrir. */
export function etatCompte(konto, { dir = SIM5_STATE_DIR, origin = STAGING } = {}) {
  const k = compteS5Pruefen(konto);
  const pfad = statePfad(dir, k);
  if (!existsSync(pfad)) return { konto: k, ok: false, grund: "jamais connecte (aucun etat enregistre)" };
  try {
    const b = stateBefund(JSON.parse(readFileSync(pfad, "utf8")), origin);
    return { konto: k, ok: b.ok, grund: b.grund };
  } catch (e) { return { konto: k, ok: false, grund: `etat illisible : ${e.message}` }; }
}

/**
 * Ouvre UN compte de S5 sur le staging en ligne, garde du jeu reel posee
 * des le premier octet. Rend { context, page, konto, refus, journal }.
 * `refus` : les requetes abandonnees par la garde (host, methode, chemin,
 * motif — jamais un en-tete, jamais une valeur).
 */
export async function ouvrirCompteS5(browser, konto, {
  dir = SIM5_STATE_DIR, basis = STAGING, log = console.log,
  viewport = { width: 1440, height: 900 }, locale = "de-DE",
} = {}) {
  const k = compteS5Pruefen(konto);
  basisPruefen(basis); // refuse tout ce qui n'est pas le staging
  const hotes = supabaseHosts();
  const refus = [];
  const melde = (n) => { refus.push(n); log(`  [GARDE] ABANDONNE : ${n.methode} ${n.host}${n.pfad} — ${n.grund}`); };

  const et = etatCompte(k, { dir, origin: basis });
  if (!et.ok) {
    log(`  ${k} : ${et.grund} — connexion par la porte de la maison (garde du JEU REEL)…`);
    const coffre = kampagneCoffreVorhanden();
    if (!coffre.da) throw new Error(`coffre de campagne absent : ${coffre.grund}`);
    const ctxA = await browser.newContext({ locale, timezoneId: "Europe/Berlin", viewport });
    try {
      const garde = await gardeJeuPoser(ctxA, { hotes, compte: k, melde, geste: () => ({ id: `anmeldung:${k}` }) });
      if (!garde) throw new Error("la garde du jeu reel n'a pas pu etre posee sur le contexte de connexion");
      const pA = await ctxA.newPage();
      await pA.goto(basis, { waitUntil: "domcontentloaded", timeout: 90000 });
      const r = await connecter(pA, { konto: k, mail: kontoMail(k), welt: mondeDuCompte(k), sekunden: 45 });
      if (!r.lebt) throw new Error(`connexion refusee pour ${k} : ${r.grund}${refus.length ? ` ; ${refus.length} requete(s) abandonnee(s) par la garde : ${[...new Set(refus.map((x) => `${x.methode} ${x.host}${x.pfad}`))].join(", ")}` : ""}`);
      mkdirSync(dir, { recursive: true });
      const w = stateSchreiben(statePfad(dir, k), await ctxA.storageState(), originVon(basis));
      log(`  ${k} : ${w.geschrieben ? "etat ecrit" : w.grund} (${r.sekunden} s, zustand=${r.zustand})`);
      if (!w.geschrieben) throw new Error(`etat non ecrit pour ${k} : ${w.grund}`);
    } finally { await ctxA.close().catch(() => {}); }
  }

  const state = JSON.parse(readFileSync(statePfad(dir, k), "utf8"));
  const context = await browser.newContext({ storageState: state, locale, timezoneId: "Europe/Berlin", viewport });
  const garde = await gardeJeuPoser(context, { hotes, compte: k, melde, geste: () => ({ id: `jeu:${k}` }) });
  if (!garde) { await context.close().catch(() => {}); throw new Error(`garde du jeu reel non posee sur le contexte de ${k}`); }
  const page = await context.newPage();
  return { context, page, konto: k, refus };
}

/** Reecrit l'etat apres usage (toujours : le jeton tourne a chaque chargement). */
export async function fermerCompteS5({ context, konto }, { dir = SIM5_STATE_DIR, basis = STAGING, log = console.log } = {}) {
  try {
    const r = stateSchreiben(statePfad(dir, konto), await context.storageState(), originVon(basis));
    log(`  ${konto} : ${r.geschrieben ? "etat reecrit" : r.grund}`);
  } catch (e) { log(`  ${konto} : etat non reecrit — ${e.message}`); }
  finally { await context.close().catch(() => {}); }
}

/** Un seul navigateur par session (CONSIGNES §10). */
export async function navigateurS5({ visible = false } = {}) {
  const { chromium } = await import("@playwright/test");
  const executablePath = resoudreCheminChromium();
  return chromium.launch(executablePath ? { headless: !visible, executablePath } : { headless: !visible, channel: "chrome" });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2);
  const arg = (n, d = null) => { const i = args.indexOf(`--${n}`); return i >= 0 && args[i + 1] && !args[i + 1].startsWith("--") ? args[i + 1] : d; };
  const spec = arg("konten", "");
  const konten = spec ? spec.split(",").map((s) => s.trim()).filter(Boolean) : [...COMPTES_S5];
  (async () => {
    if (args.includes("--pruefen")) {
      for (const k of konten) { const e = etatCompte(k); console.log(`${e.ok ? "vivant " : "absent "} ${e.konto} : ${e.grund}`); }
      return;
    }
    const browser = await navigateurS5();
    let erreurs = 0;
    try {
      for (const k of konten) {
        try {
          const c = await ouvrirCompteS5(browser, k);
          await c.page.goto(STAGING, { waitUntil: "domcontentloaded", timeout: 90000 });
          const { hausInDerSeite, wiederholtPruefen } = await import("../../../../../../scripts/v10/lauf4/ecran/seite.mjs");
          const h = await wiederholtPruefen(async () => { const x = await c.page.evaluate(hausInDerSeite); return { ok: x.haus, ...x }; }, { timeoutMs: 40000, taktMs: 500 });
          console.log(`${h.ok ? "ok   " : "TIEDE"} ${k} : maison posee=${h.ok} ; ${c.refus.length} requete(s) abandonnee(s)`);
          await fermerCompteS5(c);
        } catch (e) { erreurs++; console.log(`ECHEC ${k} : ${e.message}`); }
      }
    } finally { await browser.close().catch(() => {}); }
    process.exitCode = erreurs ? 1 : 0;
  })().catch((e) => { console.error(`s5-ouvrir.mjs : ${e.message}`); process.exitCode = 2; });
}
