// ============================================================
//  TUTORIAL INTÉGRÉ · REPRENDRE UNE VISITE APRÈS UN RECHARGEMENT.
//  (05.11.2026 ; demande du propriétaire : « le tutoriel doit faire attention
//  aux updates de front end en cours ».)
//
//  L'écran est refait en continu et chaque nouvelle version se recharge seule
//  (lib/versionsWache.js, le message « neue-version » du worker). Pendant
//  qu'une visite est OUVERTE, ce rechargement attend : la surcouche s'inscrit
//  comme une saisie en cours (modules/pwa/neue-version.js, `eingabeBeginnt`).
//  Il part donc APRÈS « Beenden », ou sur un F5 de la personne.
//
//  CE FICHIER garde la trace de la visite (écran, étape) dans le
//  `sessionStorage` de l'onglet, pour que le bouton d'aide propose, une seule
//  fois, de reprendre là où l'on était :
//   · une visite ouverte au moment du rechargement → proposée ;
//   · une visite fermée en cours de route, puis une NOUVELLE version → proposée ;
//   · une visite finie, ou fermée sans changement de version → rien.
//  La trace est EFFACÉE dès qu'elle est lue : jamais de boucle, jamais de
//  modal, rien ne s'ouvre de soi-même.
//
//  Pur : le stockage et l'horloge sont INJECTÉS, comme partout dans lib/tutorial.
// ============================================================

const txt = (v) => String(v == null ? "" : v).trim();

export const FORTSETZEN_KEY = "josan:tutorial:seite-offen";
/** Au-delà, la visite est vieille : on ne la propose plus. */
export const FORTSETZEN_FRIST_MS = 30 * 60 * 1000;

/** Note l'état de la visite. `offen` : la surcouche est à l'écran. */
export function besuchMerken(lager, { profil, sicht, index = 0, offen = true, buendel = null } = {}, jetzt = Date.now()) {
  if (!lager || typeof lager.setItem !== "function" || !txt(profil) || !txt(sicht)) return false;
  const rec = { profil: txt(profil), sicht: txt(sicht), index: Math.max(0, Math.floor(+index) || 0), offen: !!offen, buendel: buendel || null, t: jetzt };
  try { lager.setItem(FORTSETZEN_KEY, JSON.stringify(rec)); return true; } catch { return false; }
}

/** Oublie la visite (finie, ou proposée). */
export function besuchVergessen(lager) {
  try { if (lager && typeof lager.removeItem === "function") lager.removeItem(FORTSETZEN_KEY); } catch { /* gesperrt */ }
}

/**
 *  L'offre de reprise, lue UNE fois au chargement : `{ profil, sicht, index }`
 *  ou `null`. La trace est effacée quoi qu'il arrive (offrir une fois, puis
 *  oublier). `buendel` est le paquet d'entrée qui tourne MAINTENANT.
 */
export function fortsetzenAngebot(lager, { buendel = null } = {}, jetzt = Date.now()) {
  if (!lager || typeof lager.getItem !== "function") return null;
  let rec;
  try { rec = JSON.parse(lager.getItem(FORTSETZEN_KEY) || "null"); } catch { rec = null; }
  besuchVergessen(lager);
  if (!rec || typeof rec !== "object" || !txt(rec.profil) || !txt(rec.sicht)) return null;
  if (!(jetzt - (+rec.t || 0) < FORTSETZEN_FRIST_MS)) return null;
  const neueVersion = !!rec.buendel && rec.buendel !== (buendel || null);
  if (!rec.offen && !neueVersion) return null;
  return { profil: txt(rec.profil), sicht: txt(rec.sicht), index: Math.max(0, Math.floor(+rec.index) || 0) };
}

// ------------------------------------------------------------
//  LA MAIN PASSÉE ENTRE LE BOUTON ET LA SURCOUCHE (mémoire de la page, sans
//  stockage) : le bouton d'aide dit « reprends à l'étape n », la surcouche le
//  prend en s'ouvrant. App.jsx n'a rien à transporter.
// ------------------------------------------------------------
let vorgemerkt = null;

export function fortsetzenVormerken(profil, sicht, index) {
  vorgemerkt = txt(profil) && txt(sicht) ? { profil: txt(profil), sicht: txt(sicht), index: Math.max(0, Math.floor(+index) || 0) } : null;
}

/** Prend (et efface) l'étape notée pour CET écran de CE profil, ou `null`. */
export function fortsetzenNehmen(profil, sicht) {
  const v = vorgemerkt;
  vorgemerkt = null;
  return v && v.profil === txt(profil) && v.sicht === txt(sicht) ? v.index : null;
}
