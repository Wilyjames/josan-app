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
import { geheimnisLesen } from "../../../../../../scripts/v10/oeil/vt2609-profile.mjs";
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

/**
 * LA PORTE PATIENTE DE S5.
 *
 * Mesure du 21.10 (S5) : `porte.mjs#connecter` rend « le formulaire de
 * connexion TIENT » alors que la connexion REUSSIT. Mesure de la cause, au
 * reseau et a l'ecran : `POST /auth/v1/token` repond **200**, le formulaire
 * disparait vers t+2,5 s, mais `nav.side-nav` n'arrive que vers **t+10 s**.
 * Entre les deux, la boucle d'apres-soumission de `connecter` lit un ecran
 * qu'elle juge « arrete » et abandonne — c'est une COURSE, pas un refus :
 * les deux premieres connexions du jour ont reussi avec le meme code.
 *
 * Cette porte-ci fait exactement les memes gestes (meme ordre que la porte
 * generale : remplir, basculer le monde, soumettre) mais n'ecoute QUE la
 * maison : elle attend `nav.side-nav` ou « Profil wahlen » jusqu'a 90 s, et
 * ne conclut au refus que si le formulaire est TOUJOURS la a la fin, en
 * disant alors ce que le bandeau a ecrit.
 *
 * Le secret n'est jamais journalise, ni rendu, ni passe en argument : il est
 * lu ici, tape, puis lache. Seule sa longueur pourrait etre dite.
 */
export async function connecterPatient(page, { konto, mail, welt = "disposition", attenteMs = 90000 } = {}) {
  const depart = Date.now();
  const seit = () => Math.round((Date.now() - depart) / 100) / 10;
  const etat = () => page.evaluate(() => ({
    maison: !!document.querySelector("nav.side-nav") || !!document.querySelector(".maapp, nav.tabbar"),
    profilwahl: !!document.querySelector(".pw-h1"),
    formulaire: !!document.querySelector("form input[type=password]"),
    bandeau: [...document.querySelectorAll(".jg-err, [role=alert]")].map((e) => (e.innerText || "").trim()).filter(Boolean).join(" | "),
  }));

  // On attend que l'ecran SOIT quelque chose : juste apres `goto`, React n'a
  // encore rien pose, et conclure la serait lire un sol vide (mesure du
  // 21.10 : « ni maison ni formulaire » sur un compte, la maison en 19 s sur
  // l'autre — c'etait l'attente qui manquait, pas le compte).
  let e0 = null;
  const finAttente = Date.now() + 60000;
  for (;;) {
    e0 = await etat().catch(() => null);
    if (e0 && (e0.maison || e0.profilwahl || e0.formulaire)) break;
    if (Date.now() > finAttente) return { lebt: false, zustand: "inconnu", sekunden: seit(), grund: "ni maison, ni « Profil wahlen », ni formulaire de connexion en 60 s" };
    await new Promise((r) => setTimeout(r, 750));
  }
  if (e0.maison) return { lebt: true, zustand: "schon_offen", grund: "la maison etait deja posee", sekunden: seit() };
  if (e0.profilwahl) return { lebt: true, zustand: "profilwahl", grund: "« Profil wahlen » est a l'ecran", sekunden: seit() };

  const forme = await page.evaluate(() => ({
    mails: document.querySelectorAll("form input[type=email]").length,
    pws: document.querySelectorAll("form input[type=password]").length,
    knopf: document.querySelectorAll("form button[type=submit]").length,
  }));
  if (forme.mails !== 1 || forme.pws !== 1 || forme.knopf < 1) {
    return { lebt: false, zustand: "anmeldeformular", sekunden: seit(), grund: `le formulaire n'est pas celui attendu (mails=${forme.mails} pws=${forme.pws} knopf=${forme.knopf})` };
  }

  let pw = null, zeichen = { mail: 0, pw: 0 };
  try {
    pw = geheimnisLesen();
    await page.click("form input[type=email]", { clickCount: 3 });
    await page.type("form input[type=email]", mail || konto, { delay: 5 });
    await page.click("form input[type=password]", { clickCount: 3 });
    await page.type("form input[type=password]", pw, { delay: 5 });
    zeichen = await page.evaluate(() => ({
      mail: (document.querySelector("form input[type=email]") || {}).value?.length || 0,
      pw: (document.querySelector("form input[type=password]") || {}).value?.length || 0,
    }));
  } catch (e) {
    return { lebt: false, zustand: "anmeldeformular", sekunden: seit(), grund: `le coffre n'a pas pu etre lu ou tape : ${(e && e.message) || e}` };
  } finally { pw = null; }
  if (!zeichen.mail || !zeichen.pw) return { lebt: false, zustand: "anmeldeformular", sekunden: seit(), zeichen, grund: `un champ est reste vide (adresse ${zeichen.mail} signes, mot de passe ${zeichen.pw} signes) : defaut d'instrument, pas un mauvais mot de passe` };

  // L'onglet du monde se bascule APRES avoir rempli, comme la porte generale
  // (ordre prouve, pas devine). Un build sans data-welt ne fait rien cliquer.
  await page.evaluate((w) => { const t = document.querySelector(`form button[data-welt="${w}"]`); if (t && t.getAttribute("aria-pressed") !== "true") t.click(); }, welt === "mitarbeiter" ? "mitarbeiter" : "disposition");
  await new Promise((r) => setTimeout(r, 800));
  const apresBascule = await page.evaluate(() => ({
    mail: (document.querySelector("form input[type=email]") || {}).value?.length || 0,
    pw: (document.querySelector("form input[type=password]") || {}).value?.length || 0,
  }));
  if (!apresBascule.mail || !apresBascule.pw) return { lebt: false, zustand: "anmeldeformular", sekunden: seit(), grund: "la bascule du monde a vide les champs : rien n'a ete soumis" };

  const clic = await page.evaluate(() => { const b = document.querySelector("form button[type=submit]"); if (!b) return { da: false }; if (b.disabled) return { da: true, deaktiviert: true }; b.click(); return { da: true, deaktiviert: false }; });
  if (!clic.da) return { lebt: false, zustand: "anmeldeformular", sekunden: seit(), grund: "aucun bouton de soumission" };
  if (clic.deaktiviert) return { lebt: false, zustand: "anmeldeformular", sekunden: seit(), grund: "le bouton « Anmelden » etait desactive : rien n'a ete soumis" };

  const fin = Date.now() + attenteMs;
  let dernier = null;
  for (;;) {
    await new Promise((r) => setTimeout(r, 1000));
    dernier = await etat().catch(() => null);
    if (dernier && (dernier.maison || dernier.profilwahl)) {
      return { lebt: true, zustand: dernier.maison ? "angemeldet" : "profilwahl", grund: dernier.maison ? "la maison est posee" : "« Profil wahlen » est a l'ecran", sekunden: seit() };
    }
    if (Date.now() > fin) break;
  }
  return { lebt: false, zustand: dernier && dernier.formulaire ? "anmeldeformular" : "unentschieden", sekunden: seit(),
    grund: dernier && dernier.bandeau ? `le formulaire a repondu : « ${dernier.bandeau.slice(0, 200)} »`
      : `ni la maison ni « Profil wahlen » en ${Math.round(attenteMs / 1000)} s (formulaire encore la : ${dernier && dernier.formulaire ? "oui" : "non"})` };
}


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
      let r = await connecterPatient(pA, { konto: k, mail: kontoMail(k), welt: mondeDuCompte(k) });
      if (!r.lebt && /ni la maison ni|formulaire a repondu/.test(r.grund)) {
        // Un seul second essai, sur une page neuve : une course perdue n'est
        // pas un refus, et un refus VRAI se repete (il ne se contourne pas).
        log(`  ${k} : premier essai sans maison (${r.grund}) — un second essai, page neuve.`);
        await pA.goto(basis, { waitUntil: "domcontentloaded", timeout: 90000 });
        await new Promise((x) => setTimeout(x, 3000));
        r = await connecterPatient(pA, { konto: k, mail: kontoMail(k), welt: mondeDuCompte(k) });
      }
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
