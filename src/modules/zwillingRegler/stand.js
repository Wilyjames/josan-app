// ============================================================
//  Z1 · ÉTAPE 1 (13.12.2026) — LE CATALOGUE, TABLE DE DISTRIBUTION UNIQUE (clé zwilling:katalog_verteilung_1213).
//
//  Ce fichier tient l'état LU du serveur (zwilling_katalog_stand) et la règle pure qui dit à quels profils une ligne va.
//  Il n'importe ni React ni le réseau : la file de décisions (src/lib/entscheidungen.js) le lit à chaque calcul.
//
//  AUS (clé absente ou ≠ "an", carte illisible) : katalogVerteilung() rend null → la file d'hier, à l'octet.
//  AN mais état pas encore lu (ou lecture tombée) : null aussi — rien n'est retiré, rien n'est ajouté au hasard.
//  AN et état lu : chaque profil reçoit EN PLUS ce que le catalogue lui donne, et ce que reçoivent les profils qu'il
//  remplace aujourd'hui (Vertretung). Rien n'est retiré à quiconque : le retrait de l'ancien est l'étape 8, avec
//  l'accord de la propriétaire. Les droits restent ceux d'aujourd'hui (regelDarf, jugé sur le profil réel).
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";   // A61 (DOSSIER) : le lecteur PUR de la même carte read_from (backendFlag le pose), plus le magasin
import { REGEL_ANKER } from "./anker.js";

export const VERTEILUNG_SCHALTER = "zwilling:katalog_verteilung_1213";

/** Les 15 profils de l'app (roles.js) : « cockpit » dans le catalogue veut dire tous ceux-ci. */
export const BUERO_PROFILE = Object.freeze(["master", "chefin", "teamleiter", "einsatzleiter", "statistiker", "kraftstoff",
  "fuhrpark", "verwaltung", "lohn", "material", "lnb", "projektmanager", "unterkunft", "fahrgemeinschaft", "qm"]);
/** Destinataires hors bureau que le catalogue connaît aussi. */
export const TERRAIN_PROFILE = Object.freeze(["mitarbeiter", "sakra"]);
export const COCKPIT = "cockpit";
const BEKANNT = new Set([...BUERO_PROFILE, ...TERRAIN_PROFILE, COCKPIT]);

export function verteilungAn() {
  try { return schalterAn(VERTEILUNG_SCHALTER) === true; } catch { return false; }
}

/** Z1 · HF4 (13.12, contre-audit Mission Z1 l. 181-182) : clé zwilling:eine_verteilung_1213 — le navigateur LIT la règle de
 *  distribution du serveur (zwilling_verteil_profile, livrée par zwilling_katalog_stand sous `meine`) au lieu de la refaire avec
 *  le seul profil de session. AUS : `meine` n'est ni lu ni gardé — la règle d'hier, à l'octet. */
export const EINE_VERTEILUNG_SCHALTER = "zwilling:eine_verteilung_1213";
export function eineVerteilungAn() {
  try { return schalterAn(EINE_VERTEILUNG_SCHALTER) === true; } catch { return false; }
}

/** Les profils d'une ligne, « cockpit » déplié, inconnus écartés, sans doublon, dans l'ordre de roles.js. */
export function profileDerZeile(v) {
  const roh = Array.isArray(v) ? v.map((x) => String(x || "").trim()).filter((x) => BEKANNT.has(x)) : [];
  const set = new Set();
  for (const p of roh) {
    if (p === COCKPIT) BUERO_PROFILE.forEach((b) => set.add(b));
    else set.add(p);
  }
  return [...BUERO_PROFILE, ...TERRAIN_PROFILE].filter((p) => set.has(p));
}

let STAND = null;
let VERSION = 0;
const HOERER = new Set();

/** Pose l'état lu du serveur ({ zeilen: [{id, v}], vertreten: [{profil, durch}] }) ; null l'efface. */
export function verteilungStandSetzen(neu) {
  if (!neu || !Array.isArray(neu.zeilen)) {
    STAND = null;
  } else {
    const zeilen = new Map();
    for (const z of neu.zeilen) if (z && typeof z.id === "string") zeilen.set(z.id, profileDerZeile(z.v));
    // la Vertretung du jour, pour la personne connectée : [{ profil: q (remplacé), durch: p (mon profil qui le couvre) }]
    const vertreten = (Array.isArray(neu.vertreten) ? neu.vertreten : [])
      .filter((x) => x && BUERO_PROFILE.includes(x.profil) && BUERO_PROFILE.includes(x.durch) && x.profil !== x.durch)
      .map((x) => Object.freeze({ profil: x.profil, durch: x.durch }));
    const meine = eineVerteilungAn() && Array.isArray(neu.meine)   // HF4 : la règle du serveur (Träger résolu) ; AUS : absent
      ? Object.freeze(BUERO_PROFILE.filter((x) => neu.meine.includes(x))) : null;
    STAND = Object.freeze({ zeilen, vertreten: Object.freeze(vertreten), gelesenAm: neu.gelesenAm || null, ...(meine ? { meine } : {}) });
  }
  VERSION += 1;
  HOERER.forEach((f) => { try { f(); } catch { /* un écouteur ne casse pas les autres */ } });
}
export const verteilungStand = () => STAND;
export const verteilungVersion = () => VERSION;
export function verteilungAbonnieren(f) { HOERER.add(f); return () => HOERER.delete(f); }

/** L'état utilisable par la file : null quand la clé est éteinte ou rien n'a été lu. */
export function katalogVerteilung() {
  return verteilungAn() && STAND ? STAND : null;
}

/** Les profils que le catalogue nomme pour une règle de la file (null : règle sans ligne, ou ligne inconnue). */
export function katalogProfileFuerRegel(regel, stand = STAND) {
  const a = REGEL_ANKER[String(regel || "")];
  if (!a || !stand) return null;
  const v = stand.zeilen.get(a.id);
  return v ? v : null;
}

/** Les profils au nom desquels ce profil reçoit aujourd'hui : lui-même, puis ceux qu'il couvre en Vertretung. */
export function empfangsProfile(profil, stand = STAND) {
  const p = String(profil || "");
  // HF4 (clé zwilling:eine_verteilung_1213) : si ce profil est l'un de MES profils de distribution selon le serveur
  // (zwilling_verteil_profile), il reçoit au nom de tous ceux-là — la règle est lue, plus refaite. Sinon : la ligne d'hier.
  const meine = stand && Array.isArray(stand.meine) && stand.meine.includes(p) ? stand.meine : [p];
  const v = stand && Array.isArray(stand.vertreten) ? stand.vertreten.filter((x) => meine.includes(x.durch)).map((x) => x.profil) : [];
  return [p, ...meine.filter((q) => q !== p), ...v.filter((q) => q !== p && !meine.includes(q))];
}

/** Le catalogue donne-t-il cette règle à ce profil (directement, ou par une Vertretung du jour) ? */
export function katalogGibt(profil, regel, stand = STAND) {
  const liste = katalogProfileFuerRegel(regel, stand);
  if (!liste) return false;
  return empfangsProfile(profil, stand).some((p) => liste.includes(p));
}
