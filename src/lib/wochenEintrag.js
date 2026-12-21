// ============================================================
//  HF 19.11.2026 (homonym-lesen) — LA LECTURE D'UNE ENTRÉE DE SEMAINE, PAR LA MÊME RÈGLE PARTOUT.
//
//  Sous `ma:homonym_kein_namensrueckfall` (A22, AUS par défaut), l'entrée NEUVE d'une semaine
//  s'écrit sous « <tag>_<maId> » (bestaetigung/homonymSchluessel.js, wKeyNeu / wKeyFuerEintrag),
//  avec le nom inscrit DANS l'entrée (`name`). Les lecteurs qui demandaient encore
//  `conf2[wKey(tag, nom)]` ne la voyaient pas : carte « offen », cloche muette, porte de paie fermée.
//
//  Ce module est le jumeau PUR de `eintragLesen` / `wKeySuchen` — même ordre, même règle :
//    · maId connu : « <tag>_<maId> », puis « <tag>_<nom> » (eintragLesen). Pas de balayage :
//      une homonyme d'un AUTRE maId ne doit jamais être lue pour celle-ci (A22).
//    · maId inconnu : « <tag>_<nom> », puis la clé de CE jour dont l'entrée porte ce nom
//      (wKeySuchen(…, null)).
//  Il vit dans src/lib parce que les lecteurs purs (lib/woche.js — la porte de la paie —,
//  bestaetigung/logic.js, zeitbefund/adapter.js, lib/planung) n'importent pas backendFlag.js :
//  l'interrupteur entre par lib/schalterKarte.js, que backendFlag alimente dans l'app (T40).
//
//  AUS : la lecture est EXACTEMENT celle d'hier — `karte[wKey(tag, nom)]`, rien d'autre.
//  Aucun interrupteur neuf : c'est la clé A22 qui commande.
// ============================================================
import { schalterAn } from "./schalterKarte.js";
import { namensSchluessel, gleicherName } from "./format.js";

/** La clé A22 — la même chaîne que bestaetigung/homonymSchluessel.js (A22_SCHALTER). */
export const A22_LESE_SCHALTER = "ma:homonym_kein_namensrueckfall";

/** L'interrupteur, lu sans jamais jeter : sans carte, AUS. */
export function a22LesenAn() {
  try { return schalterAn(A22_LESE_SCHALTER) === true; } catch { return false; }
}

const maIdText = (maId) => (maId === 0 || maId ? String(maId).trim() : "");
const nameKey = (tag, name) => `${tag}_${namensSchluessel(name)}`;
const hat = (karte, k) => Object.prototype.hasOwnProperty.call(karte, k);

//  Le balayage par le nom inscrit, indexé une fois par carte : la porte de la paie lit des
//  milliers d'Einsätze contre une carte de toutes les semaines. Les cartes lues ici sont des
//  instantanés (react-query, la porte TOR, un sGet) ; le premier trouvé gagne, comme wKeySuchen.
const INDEX = new WeakMap();
function namensIndex(karte) {
  let idx = INDEX.get(karte);
  if (idx) return idx;
  idx = new Map();
  for (const k of Object.keys(karte)) {
    const e = karte[k];
    if (!e || typeof e !== "object" || !e.name) continue;
    const i = k.indexOf("_");
    if (i < 1) continue;
    const s = `${k.slice(0, i)}|${namensSchluessel(e.name)}`;
    if (!idx.has(s)) idx.set(s, k);
  }
  INDEX.set(karte, idx);
  return idx;
}

/** La clé de l'entrée DÉJÀ écrite pour (tag, nom, maId), ou null. `an` : l'interrupteur (banc). */
export function wochenEintragSchluessel(karte, tag, name, maId = null, an = a22LesenAn()) {
  if (!karte || typeof karte !== "object") return null;
  const alt = nameKey(tag, name);
  if (!an) return hat(karte, alt) ? alt : null;
  const id = maIdText(maId);
  if (id) {
    const neu = `${tag}_${id}`;
    if (hat(karte, neu)) return neu;
    //  une carte normalisée (schluesselKarteNormalisieren : minuscules) garde la maId en minuscules
    const neuKlein = `${tag}_${namensSchluessel(id)}`;
    if (neuKlein !== neu && hat(karte, neuKlein)) return neuKlein;
    return hat(karte, alt) ? alt : null;
  }
  if (hat(karte, alt)) return alt;
  const k = namensIndex(karte).get(`${tag}|${namensSchluessel(name)}`);
  if (!k || !hat(karte, k)) return null;
  const e = karte[k];
  return e && typeof e === "object" && gleicherName(e.name, name) ? k : null;
}

/** L'entrée d'une semaine (conf2 ou conf). AUS : `karte[wKey(tag, nom)]`, octet pour octet. */
export function wochenEintrag(karte, tag, name, maId = null, an = a22LesenAn()) {
  if (!karte || typeof karte !== "object") return undefined;
  if (!an) return karte[nameKey(tag, name)];
  const k = wochenEintragSchluessel(karte, tag, name, maId, true);
  return k == null ? undefined : karte[k];
}

/** Une clé de carte appartient-elle à cette personne ? Pour les lecteurs qui PARCOURENT la carte
 *  (dossier Verwaltung, Prüfassistent) : AUS, la seule partie nom de la clé ; AN, aussi la clé par
 *  maId (maId connue) ou l'entrée qui porte ce nom (maId inconnue) — même règle que la lecture. */
export function schluesselGehoertZu(k, eintrag, name, maId = null, an = a22LesenAn()) {
  const s = String(k == null ? "" : k);
  const i = s.indexOf("_");
  if (i < 0) return false;
  const rest = s.slice(i + 1);
  if (rest === namensSchluessel(name)) return true;
  if (!an) return false;
  const id = maIdText(maId);
  if (id) return rest === id || rest === namensSchluessel(id);   // maId connue : jamais la clé d'un autre maId
  return !!(eintrag && typeof eintrag === "object" && eintrag.name && gleicherName(eintrag.name, name));
}

// ============================================================
//  1059-F (M8.r2, 23.11.2026) — SOUS A22, L'ENTRÉE « <tag>_<maId> » NE MASQUE PLUS L'ENTRÉE PAR NOM : ELLES SE FUSIONNENT.
//  Mesuré en staging (diag 1059-E) : nom UNIQUE, 7 cellules dont le jour a une entrée « <tag>_<maId> » PARTIELLE à côté
//  de l'entrée « <tag>_<nom> » ; `wochenEintrag` rendait la première SEULE → 5 Schichten « offen », hors paie (−12 h).
//  Règle (AN seulement ; AUS : `karte[wKey(tag, nom)]`, octet pour octet) :
//   · l'entrée lue est celle de `wochenEintragSchluessel` (inchangé) ; si c'est l'entrée maId et qu'une entrée par
//     NOM existe aussi ce jour-là, ses Schichten complètent celles de l'entrée maId, Schicht par Schicht ;
//     la Schicht présente dans l'entrée maId GAGNE (elle a été écrite pour CETTE fiche) ;
//   · HOMONYMES : une entrée par nom qui porte un `maId` d'une AUTRE fiche n'est jamais fusionnée ; et la fusion se
//     fait par clé de Schicht « b<block>:t<tag>:p<rang> » — la Schicht de A est rangée sous la cellule (le rang) de A,
//     le lecteur de B lit la cellule de B : la réponse de A n'est jamais lue pour B (banc 1059-E, cas homonyme).
//   · les autres champs (ts, name, maId…) restent ceux de l'entrée maId.
// ============================================================
export function wochenEintragFusion(karte, tag, name, maId = null, an = a22LesenAn()) {
  if (!karte || typeof karte !== "object") return undefined;
  if (!an) return karte[nameKey(tag, name)];
  const k = wochenEintragSchluessel(karte, tag, name, maId, true);
  const e = k == null ? undefined : karte[k];
  const id = maIdText(maId), alt = nameKey(tag, name);
  if (!id || k == null || k === alt || !hat(karte, alt)) return e;
  const n = karte[alt];
  if (!e || typeof e !== "object" || !n || typeof n !== "object") return e;
  const nId = maIdText(n.maId);
  if (nId && nId !== id && namensSchluessel(nId) !== namensSchluessel(id)) return e;   // l'entrée par nom d'une AUTRE fiche
  //  1059-G Q1 (M3) : une entrée par nom SANS maId (peut-être partagée) ne fournit QUE les Schichten À RANG
  //  « b<bloc>:t<jour>:p<rang> ». Une clé sans rang « b<bloc>:t<jour> » y est ambiguë entre homonymes du même bloc et
  //  du même jour : elle ne vient que de l'entrée maId. Entrée par nom au maId de CETTE fiche : toutes ses Schichten.
  const sn0 = (n.schichten && typeof n.schichten === "object") ? n.schichten : {};
  const sn = nId ? sn0 : Object.fromEntries(Object.entries(sn0).filter(([s]) => /:p\d+$/.test(s)));
  if (!Object.keys(sn).length) return e;
  return { ...e, schichten: { ...sn, ...((e.schichten && typeof e.schichten === "object") ? e.schichten : {}) } };
}
