// ============================================================
//  TUTORIAL · LE REGISTRE ÉLARGI DES CHAPITRES. (T33, 12.11.2026.)
//
//  POURQUOI CE REGISTRE EXISTE, ET PAS UNE LIGNE DE PLUS DANS `lib`. Le
//  registre de la maison (`src/lib/tutorial/kapitel/index.js`) est FERMÉ : ses
//  seize profils arrivent par seize imports statiques dans un objet figé, sans
//  point d'extension. Et `src/lib/**` appartient à une autre ligne de travail :
//  ce lot n'y écrit pas. Le tutoriel garde donc son registre de maison intact,
//  et ce module AJOUTE par-dessus les chapitres des grands domaines.
//
//  LA RÈGLE DU REGISTRE : la maison d'abord, le module ensuite, et JAMAIS DEUX
//  FOIS LE MÊME DOMAINE pour un profil. Si `lib` écrit un jour le chapitre d'un
//  domaine que ce module sert, le chapitre du module s'efface de lui-même —
//  aucune liste à tenir à jour, aucune divergence possible.
//
//  LES DEUX LECTEURS hors `lib` passent par ici (`modules/tutorial/
//  TutorialHost.jsx`, `modules/tutorial-integriert/TutorialAnstoss.jsx`) ; les
//  fonctions de `lib` gardent leur sens et leur portée.
// ============================================================
import { kapitelFuer, alleKapitel, PROFIL_TEXT, PROFILE } from "../../../lib/tutorial/kapitel/index.js";
import { BUERO_PROFILE, DOMAENEN, domaeneVonSicht, domaenenVon, sichtFuer } from "./domaenen.js";
import { HAUS_KAPITEL } from "./haus.js";
import { FUEHRUNG_KAPITEL } from "./beruf-fuehrung.js";
import { BETRIEB_KAPITEL } from "./beruf-betrieb.js";

export { BUERO_PROFILE, DOMAENEN, domaeneVonSicht, domaenenVon, sichtFuer };
export { PROFIL_TEXT, PROFILE };

/** Les fabriques de chapitres de ce module, dans l'ordre de la journée. */
const FABRIKEN = Object.freeze([...HAUS_KAPITEL, ...FUEHRUNG_KAPITEL, ...BETRIEB_KAPITEL]);

const txt = (v) => String(v == null ? "" : v).trim();

/** Les domaines qu'un profil a DÉJÀ servis par un chapitre de la maison. */
function hausDomaenen(profil) {
  const satz = new Set();
  for (const k of kapitelFuer(profil)) {
    const d = domaeneVonSicht(k.sicht);
    if (d) satz.add(d);
  }
  return satz;
}

/** Les listes sont calculées UNE fois par profil : un chapitre est une donnée
 *  figée, et l'écran comme les bancs comparent des identités. */
const GEDAECHTNIS = new Map();
const LEER = Object.freeze([]);

/** Les chapitres QUE CE MODULE AJOUTE pour un profil : un par grand domaine
 *  que la maison ne sert pas encore. Le Mitarbeiter n'est pas du bureau : ses
 *  chapitres couvrent déjà ses cinq onglets, et il ne reçoit rien d'ici. */
export function modulKapitelFuer(profil) {
  const p = txt(profil);
  if (!BUERO_PROFILE.includes(p)) return LEER;
  const schon0 = GEDAECHTNIS.get(p);
  if (schon0) return schon0;
  const schon = hausDomaenen(p);
  const ids = new Set(kapitelFuer(p).map((k) => k.id));
  const out = [];
  for (const fabrik of FABRIKEN) {
    const k = fabrik(p);
    if (!k) continue;
    const d = domaeneVonSicht(k.sicht);
    if (d && schon.has(d)) continue;
    if (ids.has(k.id)) continue;
    ids.add(k.id);
    if (d) schon.add(d);
    out.push(k);
  }
  const fertig = Object.freeze(out);
  GEDAECHTNIS.set(p, fertig);
  return fertig;
}

/** TOUS les chapitres d'un profil : ceux de la maison, puis ceux des domaines.
 *  Jamais `null` : un profil inconnu rend une liste vide, et l'écran le dit. */
const ALLE_GEDAECHTNIS = new Map();
export function kapitelFuerAlle(profil) {
  const p = txt(profil);
  const schon = ALLE_GEDAECHTNIS.get(p);
  if (schon) return schon;
  const fertig = Object.freeze([...kapitelFuer(p), ...modulKapitelFuer(p)]);
  ALLE_GEDAECHTNIS.set(p, fertig);
  return fertig;
}

/** Tous les chapitres du dépôt, maison et module : ce que les bancs relisent. */
export function alleKapitelAlle() {
  const haus = alleKapitel();
  const modul = BUERO_PROFILE.flatMap((p) => modulKapitelFuer(p));
  return Object.freeze([...haus, ...modul]);
}

export function kapitelNachAlle(profil, id) {
  return kapitelFuerAlle(profil).find((k) => k.id === id) || null;
}

/** Les chapitres d'UN profil sur UNE vue, maison et module. C'est ce que
 *  l'amorce d'un écran montre. */
export function sichtKapitelAlle(profil, sicht) {
  const s = txt(sicht);
  if (!s) return [];
  return kapitelFuerAlle(profil).filter((k) => k.sicht === s);
}

// ============================================================
//  M3 · 08.12.2026 · audit modC — UN CHAPITRE NE S'OFFRE QUE SUR UNE VUE QUE
//  LE MENU VIVANT OUVRE. Les chapitres sont posés sur la table FIGÉE du code
//  (`DISPO_ALLOW`, domaenen.js `sichtFuer`, et les chapitres de `lib`) ; la
//  matrice des droits (role_permissions, `ansichtenVon`) peut retirer une vue
//  à un profil. Le chapitre restait offert : « Üben » rechargeait l'app,
//  l'hôte cherchait 15 s une entrée de menu qui n'existe pas, puis retombait
//  sur l'accueil sans un mot — proposé puis refusé. Même règle que
//  `schale/startWahl.js` (P47b) : le menu VIVANT, jamais la table figée.
//  Le Mitarbeiter (onglets, pas de menu de bureau) n'est pas filtré.
// ============================================================
import { ansichtenVon, istProfil } from "../../../lib/roles.js";

/** Les chapitres de `liste` dont la vue est dans le menu vivant de `profil` (`schluessel` : sa clé, si l'écran l'a déjà). */
export function imMenue(profil, liste, schluessel = null) {
  const l = Array.isArray(liste) ? liste : [];
  if (!istProfil(profil)) return l;
  const menu = new Set(typeof schluessel === "string" ? schluessel.split(",").filter(Boolean) : (ansichtenVon(profil) || []));   // `schluessel` : menueSchluessel(profil), déjà lu par l'écran
  const aus = l.filter((k) => k && menu.has(k.sicht));
  return aus.length === l.length ? l : Object.freeze(aus);
}

/** Le menu vivant d'un profil, en clé (pour les mémos de l'écran). */
export const menueSchluessel = (profil) => (istProfil(profil) ? (ansichtenVon(profil) || []).join(",") : "");
