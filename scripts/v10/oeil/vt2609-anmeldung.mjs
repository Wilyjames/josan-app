// ============================================================
//  VT2609 · LA CONNEXION D UN COMPTE DE CAMPAGNE DANS LA FENETRE OU L ON
//  MESURE (14.09.2026).
//
//  LE FAIT QUI A OBLIGE A L ECRIRE. Les vingt-neuf profils Chrome de la
//  campagne portent chacun la session de son compte. Mesure du 14.09 :
//  `vt2609-profile.mjs` ouvre le profil `unterkunft` et voit l application
//  (« Guten Abend », le menu STEUERUNG) ; six secondes plus tard le lanceur
//  ouvre le MEME dossier de profil et voit le formulaire de connexion. Les
//  deux disent vrai, et c est la mecanique de Supabase qui les separe : le
//  refresh token TOURNE a chaque chargement de l application. Le premier
//  navigateur consomme le jeton du disque, en recoit un neuf, et se ferme ;
//  le second arrive avec un jeton deja depense. C est le meme constat que
//  K-1715 §1, ou une COPIE de session deconnectait l original.
//
//  LA REPARATION EST CELLE QUE LE PROJET A DEJA CHOISIE POUR LES COULOIRS
//  (K-1715 §2) : la session nait DANS la fenetre qui mesure, jamais dans
//  une autre. Un seul navigateur, une seule famille de jetons, aucune
//  course. Ce module fait pour un compte de campagne ce que
//  `anmeldung-im-fenster.mjs` fait pour le profil maitre.
//
//  CE QUI CHANGE PAR RAPPORT AU MAITRE, ET POURQUOI. Le maitre a UN compte
//  et son coffre DPAPI personnel ; la campagne a vingt-neuf comptes qui
//  partagent un mot de passe, range dans `~/JosanV10/rollen-konten.
//  credential.xml`. L adresse, elle, n est pas un secret : elle est ecrite
//  en clair dans la carte du profil (`JOSAN-VT2609.json`, posee par
//  vt2609-profile.mjs) et dans rollen-konten.mjs. On tape donc l adresse,
//  et on colle le mot de passe lu en memoire.
//
//  LES GARDES, mot pour mot celles du coffre :
//    · le secret ne quitte JAMAIS ce module vers une sortie, un fichier, un
//      registre ou git ;
//    · rien de ce qui est rendu ou journalise ne porte le secret ;
//    · un echec de connexion ne devient JAMAIS un vert : il devient SANS
//      MESURE, avec son motif.
// ============================================================
import { join } from "node:path";
import { existsSync, readFileSync } from "node:fs";
import { homedir } from "node:os";
import { sitzungAmSchirm } from "../gemeinsam.mjs";
import { geheimnisLesen } from "./vt2609-profile.mjs";
import { ALLE_ROLLEN, VT2609_KONTEN } from "./rollen-konten.mjs";

export const KAMPAGNE_COFFRE = join(homedir(), "JosanV10", "rollen-konten.credential.xml");

/** La carte d un profil de campagne : quel compte ce dossier porte.
 *  PRESENCE et contenu en clair — aucun secret n est lu ici. */
export function kampagneKarteLesen(profil) {
  if (!profil) return { karte: null, befund: "aucun profil" };
  const datei = join(profil, "JOSAN-VT2609.json");
  if (!existsSync(datei)) return { karte: null, befund: `pas de carte de campagne (${datei})` };
  try {
    const k = JSON.parse(readFileSync(datei, "utf8"));
    if (!k || typeof k.konto !== "string" || !k.konto.includes("@")) return { karte: null, befund: "carte de campagne sans adresse de compte lisible" };
    return { karte: k, befund: `carte de campagne : ${k.kurz || "?"} (${k.art || "?"})` };
  } catch (e) {
    return { karte: null, befund: `carte de campagne illisible : ${String((e && e.message) || e).slice(0, 80)}` };
  }
}

/** Le coffre des comptes de campagne est-il pose sur ce poste ? PRESENCE
 *  seule : rien n est ouvert, rien n est dechiffre, rien n est rendu. */
export function kampagneCoffreVorhanden(datei = KAMPAGNE_COFFRE) {
  // 24.09.2026 — DEUX COFFRES, UNE SEULE QUESTION. `geheimnisLesen` accepte
  // depuis ce jour un second coffre pour les postes sans DPAPI : la variable
  // d environnement JOSAN_V10_KAMPAGNE_PASSWORT. Cette porte-ci se posait la
  // question du SEUL fichier Windows et refusait la connexion avant meme
  // d essayer — la mesure disait « coffre absent » sur un poste qui en
  // portait un. On dit lequel des deux repond ; on ne dit jamais ce qu il
  // contient, pas meme sa longueur.
  const ausUmgebung = String(process.env.JOSAN_V10_KAMPAGNE_PASSWORT || "").trim() !== "";
  if (ausUmgebung) return { da: true, datei, art: "umgebung",
    grund: "coffre des comptes de campagne present (JOSAN_V10_KAMPAGNE_PASSWORT)" };
  let da = false;
  try { da = existsSync(datei); } catch { da = false; }
  return { da, datei, art: da ? "dpapi" : null,
    grund: da ? "coffre des comptes de campagne present" : `coffre des comptes de campagne absent (${datei}, et JOSAN_V10_KAMPAGNE_PASSWORT non posee)` };
}

/** Qui a le droit d etre connecte ici, et pourquoi. Fonction PURE : elle ne
 *  touche ni le disque ni l ecran, elle tranche sur ce qu on lui donne. */
export function kampagneAnmeldungErlaubt({ profil = null, zustand = null, karte = null, coffre = false, coffrePfad = "" } = {}) {
  if (!profil) return { ja: false, code: "kein_profil", grund: "aucun profil : une session naitrait dans un navigateur jetable, pour rien" };
  if (!karte) return { ja: false, code: "keine_karte", grund: "ce profil ne porte pas de carte de campagne (JOSAN-VT2609.json) : on ne sait pas quel compte y connecter" };
  if (!coffre) return { ja: false, code: "kein_coffre", grund: `le coffre des comptes de campagne n'est pas pose sur ce poste (${coffrePfad}) : personne ne peut ouvrir cette session` };
  if (zustand !== "anmeldeformular") return { ja: false, code: "kein_formular", grund: `l'ecran ne montre pas le formulaire de connexion (etat « ${zustand || "inconnu"} ») : il n'y a rien a connecter` };
  return { ja: true, code: "kampagne", grund: `compte de campagne ${karte.kurz || karte.konto} : la session naitra dans cette fenetre` };
}

const warten = (ms) => new Promise((r) => setTimeout(r, ms));

// ============================================================
//  25.10.2026 — L ONGLET N EST PLUS COSMETIQUE, ET CETTE PORTE L IGNORAIT.
//
//  LE FAIT, MESURE (lot postfach-profile, `oeil-logout-diagnose.mjs`) : la
//  connexion d un compte de Disposition REUSSISSAIT (token 200), l app
//  demarrait et lisait la base pendant sept secondes, puis elle appelait
//  elle-meme `POST /auth/v1/logout?scope=local` et l ecran de connexion
//  revenait. Les cinq 401 qui suivaient etaient les lectures en vol qui
//  retombaient sans jeton : des consequences, prises pendant un temps pour la
//  cause. Aucun `refresh_token` n est jamais parti, ce qui disculpe le chemin
//  « session morte » de `supabase.js`.
//
//  LA CAUSE. Depuis le 14.10 (Wortlaut 550, AuthGate.jsx:330-337) l onglet du
//  formulaire LIE la session a son monde, et « Mitarbeiter » est allume
//  d avance. Cette porte-ci date du 14.09 : elle tapait l adresse et le
//  secret sans jamais choisir d onglet. Un compte de Disposition entrait donc
//  par la porte des Mitarbeiter, son monde etait refuse (`weltVerweigern`),
//  et le refus SORT la session — exactement ce qu on observait.
//
//  LE REMEDE EST UN CLIC, et la contre-epreuve l a prouve avant qu il soit
//  pose ici : meme machine, meme paquet fige, meme compte, un clic sur
//  `[data-welt="disposition"]` et la session s ouvre, zero logout, zero 401.
//
//  POURQUOI LE MONDE SE DEDUIT ICI, ET DE CETTE SOURCE-LA. `rollen-konten.mjs`
//  est l autorite des comptes de la campagne — c est elle qui les cree. On ne
//  devine donc rien d un prefixe de nom : un compte y est soit un profil
//  (`ALLE_ROLLEN` → Disposition), soit un homme (`VT2609_KONTEN` →
//  Mitarbeiter). Un compte qu elle ne connait pas ne recoit AUCUN clic : la
//  porte le DIT dans son resultat au lieu de choisir a l aveugle, parce qu un
//  mauvais onglet est precisement le defaut qu on repare.
// ============================================================
const mailKurz = (m) => String(m || "").trim().toLowerCase().split("@")[0];

/** Le monde de la porte pour ce compte : "disposition", "mitarbeiter", ou
 *  `null` quand l autorite des comptes ne le connait pas. Fonction pure. */
export function weltFuerKonto(konto) {
  const k = mailKurz(konto);
  if (!k) return null;
  if (VT2609_KONTEN.some((c) => mailKurz(c.mail) === k)) return "mitarbeiter";
  if (ALLE_ROLLEN.some((r) => mailKurz(r.mail) === k)) return "disposition";
  return null;
}

/** Choisit l onglet DANS la page, et verifie qu il a pris. Rend un constat ;
 *  il n y a pas d echec fatal ici : un paquet d avant le 14.10 n a pas
 *  d onglets, et sur celui-la l ancienne conduite etait la bonne. */
export async function weltWaehlenImFenster(page, welt) {
  if (!welt) return { gewaehlt: null, grund: "monde inconnu pour ce compte : aucun onglet choisi (la porte n en invente pas un)" };
  const wahl = `[data-welt="${welt}"]`;
  try {
    const da = await page.$(wahl);
    if (!da) return { gewaehlt: null, grund: `l ecran ne porte pas d onglet ${welt} (paquet d avant le 14.10) : rien a choisir` };
    await da.click();
    await warten(120);
    const an = await page.evaluate((s) => {
      const b = document.querySelector(s);
      return !!b && b.getAttribute("aria-pressed") === "true";
    }, wahl);
    return an
      ? { gewaehlt: welt, grund: `onglet ${welt} choisi avant la frappe` }
      : { gewaehlt: null, grund: `l onglet ${welt} n a pas pris le clic (aria-pressed reste faux)` };
  } catch (e) {
    return { gewaehlt: null, grund: `onglet ${welt} injouable : ${String((e && e.message) || e).slice(0, 80)}` };
  }
}

/** Connecte le compte de la carte DANS la page donnee, et RELIT l ecran.
 *  Rend { lebt, zustand, geste, grund, sekunden } — jamais le secret. */
export async function anmeldenVt2609ImFenster(page, { karte, sekunden = 30, aufProfilwahl = null, welt = undefined } = {}) {
  const depart = Date.now();
  const seit = () => Math.round((Date.now() - depart) / 100) / 10;

  const avant = await sitzungAmSchirm(page, { sekunden, aufProfilwahl });
  if (avant.lebt) return { lebt: true, zustand: avant.zustand, geste: "schon_offen", grund: avant.grund, sekunden: seit() };
  if (avant.zustand !== "anmeldeformular") return { lebt: false, zustand: avant.zustand, geste: "nichts", grund: avant.grund, sekunden: seit() };

  // La forme est verifiee AVANT de deranger le coffre : un ecran qui n est
  // pas celui attendu ne merite pas qu on sorte un secret.
  const forme = await page.evaluate(() => ({
    mails: document.querySelectorAll("form input[type=email]").length,
    pws: document.querySelectorAll("form input[type=password]").length,
    knopf: document.querySelectorAll("form button[type=submit]").length,
  }));
  if (forme.mails !== 1 || forme.pws !== 1 || forme.knopf < 1) {
    return { lebt: false, zustand: "anmeldeformular", geste: "nichts", sekunden: seit(),
      grund: `le formulaire de connexion n'est pas celui attendu (mails=${forme.mails} pws=${forme.pws} knopf=${forme.knopf})` };
  }

  // L ONGLET D ABORD : il lie la session a son monde, et il se choisit avant
  // la frappe — le clic remet `err` a zero et re-rend le formulaire. `welt`
  // explicite l emporte sur la deduction ; `null` demande expressement qu on
  // ne clique pas (pour qui veut jouer l ancienne conduite).
  const weltZiel = welt === undefined ? weltFuerKonto(karte && karte.konto) : welt;
  const weltLage = await weltWaehlenImFenster(page, weltZiel);

  let pw = null;
  try { pw = geheimnisLesen(); } catch (e) {
    return { lebt: false, zustand: "anmeldeformular", geste: "nichts", sekunden: seit(),
      welt: weltLage, grund: `le coffre des comptes de campagne n'a pas pu etre lu : ${String((e && e.message) || e).slice(0, 120)}` };
  }

  let zeichen = { mail: 0, pw: 0 };
  try {
    await page.click("form input[type=email]", { clickCount: 3 });
    await page.type("form input[type=email]", karte.konto, { delay: 5 });
    await page.click("form input[type=password]", { clickCount: 3 });
    await page.fill("form input[type=password]", pw);   // 04.11.2026 : fill, pas type — le « Call log » de Playwright recopiait le texte tapé dans le message d'erreur
    // On compte les signes POSES, jamais leur contenu : un champ a zero signe
    // est un defaut d instrument (fenetre sans focus), pas un mauvais mot de
    // passe, et les deux se corrigent ailleurs.
    zeichen = await page.evaluate(() => ({
      mail: (document.querySelector("form input[type=email]") || {}).value.length || 0,
      pw: (document.querySelector("form input[type=password]") || {}).value.length || 0,
    }));
  } catch (e) {
    // 04.11.2026 FUITE : une erreur de frappe portait le mot de passe dans son « Call log ».
    // Le message ne sort que purgé : jamais le secret, jamais le journal d'appels.
    const roh = String((e && e.message) || e);
    const rein = (pw ? roh.split(pw).join("•••") : roh).split(/\n\s*Call log:/i)[0].slice(0, 160);
    throw new Error(`saisie du formulaire impossible : ${rein}`);
  } finally { pw = null; }

  if (!zeichen.mail || !zeichen.pw) {
    return { lebt: false, zustand: "anmeldeformular", geste: "nichts", sekunden: seit(), zeichen,
      welt: weltLage, grund: `un champ du formulaire est reste vide (adresse ${zeichen.mail} signes, mot de passe ${zeichen.pw}) : la fenetre n'a pas pris la frappe` };
  }

  // Le bouton est `disabled` pendant que la requete vole (AuthGate) : un clic
  // sur un bouton desactive ne fait rien et ne leve rien. On lit son etat.
  const aus = await page.evaluate(() => {
    const b = document.querySelector("form button[type=submit]");
    if (!b || b.disabled) return false;
    b.click();
    return true;
  });
  if (!aus) return { lebt: false, zustand: "anmeldeformular", geste: "nichts", sekunden: seit(), zeichen,
      welt: weltLage, grund: "le bouton de connexion etait desactive au moment du clic : rien n'a ete soumis" };

  // ============================================================
  //  ON ATTEND QUE LE FORMULAIRE PARTE, ET ON LIT CE QU IL DIT S IL RESTE.
  //
  //  14.09.2026 — la premiere version rendait « apres soumission, l'ecran
  //  dit anmeldeformular » et s arretait la. C est un constat sans cause :
  //  un mot de passe refuse, une adresse inconnue, un quota de securite et
  //  une fenetre trop pressee rendent tous les quatre la meme phrase, et
  //  aucun des quatre ne se repare au meme endroit. L ecran, lui, ECRIT la
  //  cause dans son bandeau d erreur (AuthGate, `.jg-err` / [role=alert]).
  //  On l attend comme le fait vt2609-profile.mjs — jusqu a 45 s, au demi-
  //  seconde — et on rend ce bandeau tel quel.
  // ============================================================
  const etat = () => page.evaluate(() => {
    const t = (document.body && document.body.innerText) || "";
    const err = [...document.querySelectorAll(".jg-err, [role=alert]")].map((e) => (e.innerText || "").replace(/\s+/g, " ").trim()).filter(Boolean);
    return {
      formular: !!document.querySelector("form input[type=password]"),
      // La barre laterale EST la maison : tant qu elle n est pas la, l app
      // n a pas fini de se poser, quoi que dise la disparition du formulaire.
      seitenleiste: !!document.querySelector(".side, nav.side, aside.side"),
      profilwahl: t.indexOf("Profil wählen") >= 0,
      keineRolle: t.indexOf("keiner Rolle zugeordnet") >= 0,
      fehler: err.join(" · ").slice(0, 200),
      text: t.replace(/\s+/g, " ").slice(0, 120),
    };
  });
  // ============================================================
  //  LE FORMULAIRE QUI DISPARAIT N EST PAS ENCORE UNE MAISON OUVERTE.
  //
  //  Mesure du 14.09 sur `profil-vt2609-chefin`, releve toutes les deux
  //  secondes : t+2 s le formulaire a disparu et le jeton est ecrit, mais
  //  l ecran dit « Wird geladen … » ; t+4 s « JOSAN COCKPIT WIRD GELADEN » ;
  //  t+6 s seulement la barre laterale parait. Une version qui rendait la
  //  main des la disparition du formulaire passait la suite a un garde qui
  //  rechargeait la page au milieu du demarrage, et ce garde concluait
  //  « le formulaire de connexion TIENT » sur une session qui venait de
  //  naitre. On attend donc la MAISON, pas l absence du formulaire.
  // ============================================================
  let e = null;
  for (let i = 0; i < 90; i++) {
    await warten(500);
    try { e = await etat(); } catch { continue; }
    if (e.seitenleiste || e.profilwahl || e.keineRolle || e.fehler) break;
  }
  if (!e) {
    return { lebt: false, zustand: "unlesbar", geste: "angemeldet", sekunden: seit(), zeichen,
      welt: weltLage, grund: "l'ecran n'a pas pu etre lu une seule fois apres la soumission : la page navigue sans se poser" };
  }
  if (e.formular) {
    return { lebt: false, zustand: "anmeldeformular", geste: "abgewiesen", sekunden: seit(), zeichen, welt: weltLage,
      grund: e.fehler ? `l'ecran refuse la connexion : « ${e.fehler} »`
        : `le formulaire tient encore ${Math.round(seit())} s apres la soumission, sans message d'erreur (ecran : « ${e.text} »)` };
  }
  // La maison est ouverte : on le dit sans repasser par un garde qui
  // rechargerait la page. La barre laterale vue est une mesure, pas un indice.
  if (e.seitenleiste) {
    return { lebt: true, zustand: "seitenleiste", geste: "angemeldet", sekunden: seit(), zeichen, welt: weltLage,
      grund: `session ouverte pour ${karte.kurz || karte.konto} (barre laterale a l'ecran apres ${Math.round(seit())} s)` };
  }
  if (e && e.keineRolle) {
    return { lebt: false, zustand: "keinZugang", geste: "angemeldet", sekunden: seit(), zeichen, welt: weltLage,
      grund: `le compte ${karte.kurz || karte.konto} est connecte mais n'est associe a AUCUN role` };
  }

  const apres = await sitzungAmSchirm(page, { sekunden: Math.max(sekunden, 45), jetonLebt: true, aufProfilwahl });
  return {
    lebt: !!apres.lebt, zustand: apres.zustand, geste: "angemeldet", sekunden: seit(), zeichen, welt: weltLage,
    grund: apres.lebt ? `session ouverte pour ${karte.kurz || karte.konto}` : `apres soumission, l'ecran dit « ${apres.zustand} » — ${apres.grund || "sans motif"}`,
  };
}
