// ============================================================
//  TUTORIAL · LE MOTEUR, PUR. (Wortlaut 346 ; docs/KONZEPT-TUTORIAL-V1.md,
//  sections 3 et 5, lot A.)
//
//  Un CHAPITRE est une donnée :
//    { id, profil, modul, titel, wozu, minuten, sicht,
//      schritte: [{ id, anker, satz, geste, beweis }],
//      merke: [satz, …], fehler: [satz, …] }
//   · `sicht`   la vue de l'app où le chapitre se joue (celle que le menu ouvre) ;
//   · `anker`   l'élément que l'étape montre, par son `data-anker` — le même
//               nom que les recettes d'écran, pour qu'un banc puisse vérifier
//               qu'il existe encore ; `null` pour une étape qui ne montre rien
//               (une phrase d'ouverture, une conclusion) ;
//   · `geste`   ce que l'on fait : « lesen », « tippen », « schreiben »,
//               « wischen », « unterschreiben » ;
//   · `beweis`  ce qui prouve que le geste est fait, quand la personne essaie
//               elle-même : `{ art: "anker_da" | "anker_weg" | "klick", anker }`.
//
//  Ce fichier ne touche ni l'écran ni le stockage : il dit où l'on en est, ce
//  qui suit, et ce qui a été vu. Le stockage de l'appareil lui est INJECTÉ.
//
//  TROIS ÉTATS PARTOUT. Un progrès non lu (`null`) n'est pas un progrès vide :
//  « je n'ai pas pu lire ce que tu as déjà vu » ne se montre pas comme « tu
//  n'as rien vu ».
// ============================================================
const txt = (v) => String(v == null ? "" : v).trim();

export const GESTEN = Object.freeze(["lesen", "tippen", "schreiben", "wischen", "unterschreiben"]);
export const BEWEIS_ARTEN = Object.freeze(["anker_da", "anker_weg", "klick"]);
export const SCHRITTE_HOECHSTENS = 7;
import { FORTSCHRITT_KEY } from "./schluessel.js"; export { FORTSCHRITT_KEY };

/** Pourquoi un chapitre est refusé. Des codes ; un banc les lit. */
export const KAPITEL_REFUS = Object.freeze({
  ohne_id: "ohne_id", ohne_profil: "ohne_profil", ohne_wozu: "ohne_wozu", ohne_sicht: "ohne_sicht",
  ohne_schritte: "ohne_schritte", zu_viele_schritte: "zu_viele_schritte", schritt_ohne_satz: "schritt_ohne_satz",
  unbekannte_geste: "unbekannte_geste", geste_ohne_anker: "geste_ohne_anker", unbekannter_beweis: "unbekannter_beweis",
  doppelte_schritt_id: "doppelte_schritt_id",
});

/**
 *  Un chapitre est-il bien formé ? Rend `null`, ou `{ code, schritt }`.
 *  Jamais plus de sept étapes (concept, section 3.2) : au-delà, on ne retient
 *  plus rien, et le chapitre se coupe en deux.
 */
export function kapitelPruefen(k) {
  if (!k || !txt(k.id)) return { code: KAPITEL_REFUS.ohne_id, schritt: null };
  if (!txt(k.profil)) return { code: KAPITEL_REFUS.ohne_profil, schritt: null };
  if (!txt(k.wozu)) return { code: KAPITEL_REFUS.ohne_wozu, schritt: null };
  if (!txt(k.sicht)) return { code: KAPITEL_REFUS.ohne_sicht, schritt: null };
  const s = Array.isArray(k.schritte) ? k.schritte : [];
  if (!s.length) return { code: KAPITEL_REFUS.ohne_schritte, schritt: null };
  if (s.length > SCHRITTE_HOECHSTENS) return { code: KAPITEL_REFUS.zu_viele_schritte, schritt: null };
  const ids = new Set();
  for (const x of s) {
    const id = txt(x && x.id);
    if (!txt(x && x.satz)) return { code: KAPITEL_REFUS.schritt_ohne_satz, schritt: id || null };
    if (ids.has(id)) return { code: KAPITEL_REFUS.doppelte_schritt_id, schritt: id };
    ids.add(id);
    const geste = txt(x.geste) || "lesen";
    if (!GESTEN.includes(geste)) return { code: KAPITEL_REFUS.unbekannte_geste, schritt: id };
    // Un geste se fait SUR quelque chose : sans ancre, il n'y a rien à toucher.
    if (geste !== "lesen" && !txt(x.anker)) return { code: KAPITEL_REFUS.geste_ohne_anker, schritt: id };
    if (x.beweis && !BEWEIS_ARTEN.includes(txt(x.beweis.art))) return { code: KAPITEL_REFUS.unbekannter_beweis, schritt: id };
  }
  return null;
}

/** Toutes les ancres qu'un chapitre cite : c'est ce que le banc des ancres relit. */
export function kapitelAnker(k) {
  const out = new Set();
  for (const x of (k && k.schritte) || []) {
    if (txt(x && x.anker)) out.add(txt(x.anker));
    if (x && x.beweis && txt(x.beweis.anker)) out.add(txt(x.beweis.anker));
  }
  return [...out];
}

// ------------------------------------------------------------
//  LE PARCOURS D'UN CHAPITRE.
// ------------------------------------------------------------
/** L'état d'un parcours : le chapitre, l'étape, et le mode (« zeigen » : le
 *  Tutorial fait le geste ; « probieren » : la personne le fait). */
export function laufStart(kapitel, { modus = "zeigen" } = {}) {
  const nein = kapitelPruefen(kapitel);
  if (nein) return { refus: nein };
  return { kapitel, index: 0, modus: modus === "probieren" ? "probieren" : "zeigen", fertig: false };
}

export const laufSchritt = (lauf) => (lauf && lauf.kapitel ? lauf.kapitel.schritte[lauf.index] || null : null);

/** Où l'on en est, pour la barre : « 3 / 6 ». */
export function laufStand(lauf) {
  if (!lauf || !lauf.kapitel) return null;
  const von = lauf.kapitel.schritte.length;
  return { schritt: Math.min(lauf.index + 1, von), von, erster: lauf.index === 0, letzter: lauf.index >= von - 1, fertig: !!lauf.fertig };
}

/** L'étape suivante. Après la dernière, le parcours est FINI, et il le reste. */
export function laufWeiter(lauf) {
  if (!lauf || !lauf.kapitel || lauf.fertig) return lauf;
  if (lauf.index >= lauf.kapitel.schritte.length - 1) return { ...lauf, fertig: true };
  return { ...lauf, index: lauf.index + 1 };
}

export function laufZurueck(lauf) {
  if (!lauf || !lauf.kapitel) return lauf;
  return { ...lauf, fertig: false, index: Math.max(0, lauf.fertig ? lauf.index : lauf.index - 1) };
}

/**
 *  « Ich probiere es » : le geste de la personne prouve-t-il l'étape ?
 *  `gesehen` est ce que l'écran a observé : `{ anker: Set|Array des ancres
 *  présentes, klick: l'ancre du dernier toucher }`. Une étape sans preuve
 *  déclarée ne se juge pas : elle rend `null` (« nicht geprüft »), jamais vrai.
 */
export function beweisErbracht(schritt, gesehen) {
  const b = schritt && schritt.beweis;
  if (!b) return null;
  const da = new Set(gesehen && gesehen.anker ? [...gesehen.anker] : []);
  const anker = txt(b.anker);
  if (b.art === "anker_da") return da.has(anker);
  if (b.art === "anker_weg") return !da.has(anker);
  if (b.art === "klick") return txt(gesehen && gesehen.klick) === anker;
  return null;
}

// ------------------------------------------------------------
//  LE PROGRÈS, SUR L'APPAREIL. `speicher` est injecté (localStorage au
//  montage de l'écran) : ce fichier ne le touche jamais de lui-même.
// ------------------------------------------------------------
/** Ce qui a été vu : `{ [kapitelId]: { gesehen: n, zuletzt: iso } }`, ou
 *  `null` quand le stockage ne se lit pas. */
export function fortschrittLesen(speicher) {
  if (!speicher || typeof speicher.getItem !== "function") return null;
  try {
    const roh = speicher.getItem(FORTSCHRITT_KEY);
    if (roh == null) return {};
    const o = JSON.parse(roh);
    return o && typeof o === "object" && !Array.isArray(o) ? o : null;
  } catch { return null; }
}

/** Un chapitre mené à son terme : compté, daté. Rend le progrès écrit, ou
 *  `null` si le stockage a refusé (mode privé, quota). */
export function fortschrittMerken(speicher, kapitelId, { jetzt = null } = {}) {
  const id = txt(kapitelId);
  const alt = fortschrittLesen(speicher);
  if (!id || alt == null) return null;
  const vorher = alt[id] && typeof alt[id] === "object" ? alt[id] : null;
  const neu = { ...alt, [id]: { gesehen: (vorher && Number(vorher.gesehen) > 0 ? Number(vorher.gesehen) : 0) + 1,
    zuletzt: txt(jetzt) || new Date().toISOString() } };
  try { speicher.setItem(FORTSCHRITT_KEY, JSON.stringify(neu)); return neu; } catch { return null; }
}

/** L'état d'un chapitre pour sa carte : « offen », « gesehen », « wiederholt »,
 *  ou `null` quand le progrès n'a pas pu être lu. */
export function kapitelStand(fortschritt, kapitelId) {
  if (fortschritt == null) return null;
  const e = fortschritt[txt(kapitelId)];
  const n = e && Number(e.gesehen) > 0 ? Number(e.gesehen) : 0;
  return n === 0 ? "offen" : n === 1 ? "gesehen" : "wiederholt";
}

/** Le compte d'un profil : chapitres vus sur chapitres proposés. */
export function profilStand(fortschritt, kapitelListe) {
  const liste = Array.isArray(kapitelListe) ? kapitelListe : [];
  if (fortschritt == null) return { gemessen: false, gesehen: null, von: liste.length };
  return { gemessen: true, von: liste.length,
    gesehen: liste.filter((k) => kapitelStand(fortschritt, k.id) !== "offen").length };
}
