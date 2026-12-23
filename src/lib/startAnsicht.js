// ============================================================
//  05.11.2026 · LA PREMIÈRE VUE EST L'ACCUEIL (Inhaber, Proprietaire :
//  « force toujours la première ouverture de l'application à l'accueil..
//  après une déconnexion et une reconnexion... une reconnexion après une
//  déconnexion pour la disposition doit toujours erstmal mener à l'accueil »,
//  puis « sinon ça peut tourner indéfiniment et créer des loop »).
//
//  CE QUI SE PASSAIT. L'écran vit dans le CHEMIN de l'URL
//  (`/plan/kw45-2026/kasten-3`, lib/navigation/adresse.js). Au montage, la
//  coque Dispo (App.jsx, « Au montage : l'adresse du chargement … est relue
//  une fois ») ouvre l'écran que porte ce chemin. Or le chemin SURVIT à tout :
//  au rechargement, à la PWA rouverte, au formulaire de connexion après
//  « Abmelden » ou après une session tombée. La reconnexion rouvrait donc la
//  vue d'avant — et une vue qui plante ou recharge ramenait sur elle-même.
//
//  LA RÈGLE.
//   ① Au démarrage de la page (onglet neuf, PWA rouverte, rechargement) :
//     le chemin redevient l'accueil, une fois, avant le premier rendu.
//   ② À chaque connexion (login frais, reconnexion après « Abmelden »,
//     reprise après une session tombée) : la même chose, une fois par
//     connexion, avant que l'app ne se monte. Un renouvellement de jeton
//     n'est PAS une connexion (même compte, garde inchangée).
//   ③ À la déconnexion : le chemin redevient l'accueil tout de suite, et la
//     garde de connexion retombe — la prochaine connexion repartira à l'accueil.
//  L'accueil, c'est « / » : la coque prend alors la vue d'accueil du profil
//  (`startAnsicht`, roles.js) ; le portail Mitarbeiter prend son plan
//  (`/ma/plan`, lib/maStartPlan.js), qui compte aussi comme accueil ici.
//
//  EXCEPTIONS. Le lien d'invitation et de réinitialisation du mot de passe
//  (lib/ankunft.js, `type=recovery` / `type=invite`) : rien ne bouge, le
//  formulaire doit s'afficher. La query et le hash sont TOUJOURS gardés :
//  `?notif=` (la cloche s'ouvre, NotificationBell), `?mat=` (QR du matériel),
//  le jeton d'auth du hash, `?dev=` du harnais.
//
//  23.12.2026 · UNE EXCEPTION DE PLUS, étroite (modules/pwa/rueckkehr.js) :
//  quand l'APP se recharge elle-même pour une nouvelle version alors que le
//  Planspiel est ouvert, ce démarrage-là, et lui seul, garde le chemin ; la
//  session reprise du même compte aussi. Une déconnexion, un autre compte,
//  un second rechargement dans les deux minutes : l'accueil, comme avant.
//
//  ANTI-BOUCLE. Ce module ne recharge JAMAIS la page et n'écrit jamais
//  d'entrée d'historique : `history.replaceState` seul, sur l'entrée
//  courante. Il n'agit qu'à trois instants (démarrage, connexion,
//  déconnexion), chacun gardé par un drapeau ; aucun effet ne dépend de la
//  vue. Un chemin déjà à l'accueil n'est pas réécrit. Aucune donnée n'est
//  stockée : le drapeau vit dans la page, comme la connexion qu'il garde.
// ============================================================
import { ankunftGemerkt } from "./ankunft.js";
import { MA_START_ADRESSE } from "./maStartPlan.js";
import { rueckkehrNehmen, GILT_MS } from "../modules/pwa/rueckkehr.js";

export const STARTSEITE = "/";

/** Les chemins qui SONT déjà l'accueil (Dispo et portail Mitarbeiter). */
export function istStartseite(pfad) {
  const p = String(pfad == null ? "/" : pfad).replace(/\/+$/, "") || "/";
  return p === STARTSEITE || p === MA_START_ADRESSE;
}

/** 23.12.2026 · LES PASSAGES. Une page de passage n'est pas une vue : elle ne s'ouvre que pour lire quelque chose, puis elle
 *  rend la main à une autre page, d'elle-même. La ramener à l'accueil la viderait de son sens (le chemin EST sa commande).
 *  Liste FERMÉE, une seule entrée : « /planspiel-fassung-laden » (src/modules/planspielFassung, route de src/router.jsx), qui lit
 *  les données de la Fassung du Planspiel avec la session, puis rend la main à la page statique « /planspiel-fassung/ ».
 *  La coque Dispo n'y est jamais montée : aucune vue ne peut donc y revenir sur elle-même (la raison d'être de la règle). */
export const DURCHGAENGE = Object.freeze(["/planspiel-fassung-laden"]);
export function istDurchgang(pfad) {
  const p = String(pfad == null ? "" : pfad).replace(/\/+$/, "");
  return DURCHGAENGE.includes(p);
}

/** Rein : l'URL relative vers laquelle remplacer, ou null (rien à faire).
 *  `art` = l'arrivée par lien d'e-mail (recovery / invite) : jamais touchée. */
export function startseiteZiel({ pfad = "/", search = "", hash = "", art = null } = {}) {
  if (art) return null;
  if (istStartseite(pfad)) return null;
  if (istDurchgang(pfad)) return null;
  return STARTSEITE + String(search || "") + String(hash || "");
}

function ankunftArt() {
  try { return ankunftGemerkt().art; } catch { return null; }
}

/** Remplace l'entrée courante par l'accueil quand il le faut. true = réécrit. */
export function zurStartseite({ fenster = typeof window !== "undefined" ? window : null, art } = {}) {
  if (!fenster || !fenster.location || !fenster.history || typeof fenster.history.replaceState !== "function") return false;
  const l = fenster.location;
  const ziel = startseiteZiel({ pfad: l.pathname, search: l.search, hash: l.hash, art: art === undefined ? ankunftArt() : art });
  if (!ziel) return false;
  try { fenster.history.replaceState(null, "", ziel); return true; } catch { return false; }
}

/** Une garde par page. Les bancs en créent une par « chargement » simulé. */
export function startWaechter() {
  let gestartet = false;
  let verbunden = null;   // l'identité de la connexion déjà conduite à l'accueil
  let rueck = null;       // le retour après une mise à jour automatique (modules/pwa/rueckkehr.js) : vaut pour CE démarrage
  const uhr = (opt) => (opt && opt.jetzt) || Date.now();
  return {
    /** ① Démarrage de la page : une seule fois. Après une mise à jour automatique depuis le Planspiel, le chemin reste. */
    beimStart(opt) {
      if (gestartet) return false;
      gestartet = true;
      rueck = rueckkehrNehmen({ ...(opt && opt.fenster ? { fenster: opt.fenster } : {}), jetzt: uhr(opt) });
      return rueck ? false : zurStartseite(opt);
    },
    /** ② Connexion : une seule fois par compte connecté, jusqu'à la déconnexion. */
    beiAnmeldung(kennung, opt) {
      const k = kennung == null ? "" : String(kennung);
      if (!k || verbunden === k) return false;
      verbunden = k;
      const r = rueck; rueck = null;
      if (r && r.konto === k && uhr(opt) - r.um <= GILT_MS) return false;   // la session reprise du même compte, juste après la mise à jour
      return zurStartseite(opt);
    },
    /** ③ Déconnexion : la garde retombe, le chemin revient à l'accueil. */
    beiAbmeldung(opt) { verbunden = null; rueck = null; return zurStartseite(opt); },
    get zustand() { return { gestartet, verbunden }; },
  };
}

const seite = startWaechter();
export const startseiteBeimStart = (opt) => seite.beimStart(opt);
export const startseiteBeiAnmeldung = (kennung, opt) => seite.beiAnmeldung(kennung, opt);
export const startseiteBeiAbmeldung = (opt) => seite.beiAbmeldung(opt);
