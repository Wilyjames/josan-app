// ============================================================
//  LES ORDRES PERMANENTS — SMART lot I (concept V2, clause 384 réponse 3).
//
//  07.10.2026. « Jeden Freitag um 15 Uhr : bereite die LN der Woche vor. » Un
//  ordre permanent n'est pas un ordre qui s'exécute tout seul : c'est un ordre
//  qui REVIENT, et qui attend son oui CHAQUE FOIS. La différence est tout le
//  sujet — une maison où un automate écrit sans qu'on le regarde n'est plus
//  une maison qu'on dirige.
//
//  CE QUE CE FICHIER TIENT.
//   · Il vit sur l'APPAREIL (`josan:assistent:dauerauftraege`), comme la liste
//     des travaux et les veilles : il ne quitte pas la machine de la personne.
//   · Trois états, et pas un de plus : `aktiv`, `pausiert`, `beendet`.
//   · `faellig(liste, jetzt)` est PUR : il rend ce qui est dû, il n'écrit rien,
//     il ne prépare rien. C'est la Lage qui, à l'ouverture, demande la
//     préparation, et c'est la personne qui dit oui.
//   · Une échéance manquée ne se rattrape pas en silence : elle est dite
//     `ueberfaellig`, avec le nombre de fois qu'elle est passée.
//
//  CE QU'IL NE FAIT JAMAIS : exécuter. Aucun appel de porte, aucun minuteur,
//  aucun réveil. Le temps vient de l'hôte (`jetzt`), jamais de l'horloge
//  d'ici : un banc doit pouvoir être vendredi quinze heures.
// ============================================================
import { clean } from "../format.js";

const txt = (v) => clean(v == null ? "" : String(v));

/** La clé de l'appareil. */
export const DAUER_KEY = "josan:assistent:dauerauftraege";

/** Le plafond : au-delà, les ordres terminés les plus anciens sortent. */
export const DAUER_MAX = 20;

/** Les trois états d'un ordre permanent. */
export const DAUER_STAND = Object.freeze({
  AKTIV: "aktiv", PAUSIERT: "pausiert", BEENDET: "beendet",
});
export const DAUER_STAENDE = Object.freeze(Object.values(DAUER_STAND));

/** Les refus de ce module, en allemand ; l'écran les traduit. */
export const DAUER_REFUS = Object.freeze({
  ohne_satz: { code: "ohne_satz", text: "Ein Dauerauftrag ohne Satz ist kein Auftrag." },
  ohne_rhythmus: { code: "ohne_rhythmus", text: "Ohne Rhythmus: es wird nichts eingetragen." },
  unbekannter_stand: { code: "unbekannter_stand", text: "Unbekannter Stand: es wird nichts geändert." },
  nicht_gefunden: { code: "nicht_gefunden", text: "Dieser Dauerauftrag steht nicht in der Liste." },
  ungelesen: { code: "ungelesen", text: "Die Liste wurde nicht gelesen: es wird nichts überschrieben." },
  //  BUGS-947/S033-6, S033-7 — le plafond se dit, il ne se contourne pas.
  //  À ROUTER (la coordination tient src/i18n.auto.js) : cinq traductions,
  //  valeurs dans RAPPORT-L05.md §2.1 ; d'ici là,
  //  `tt` rend l'allemand, qui est juste.
  zu_viele: { code: "zu_viele", text: "Es gibt schon zu viele laufende Daueraufträge. Beende einen, dann geht der neue." },
});

// ------------------------------------------------------------
//  LE RYTHME
// ------------------------------------------------------------
/** Une heure « HH:MM » lisible, ou `null`. Rien n'est arrondi ni deviné. */
export function uhrzeitLesen(wert) {
  const m = /^(\d{1,2})(?::(\d{2}))?$/.exec(txt(wert));
  if (!m) return null;
  const h = +m[1], mi = m[2] ? +m[2] : 0;
  if (h > 23 || mi > 59) return null;
  return `${String(h).padStart(2, "0")}:${String(mi).padStart(2, "0")}`;
}

/** Le rythme, normalisé : `{ wochentag, uhrzeit }` (0 = lundi) ou
 *  `{ taeglich: true, uhrzeit }`. Rien d'autre n'est un rythme. */
export function rhythmusLesen(roh) {
  const r = roh && typeof roh === "object" ? roh : null;
  if (!r) return null;
  const uhrzeit = uhrzeitLesen(r.uhrzeit);
  if (!uhrzeit) return null;
  if (r.taeglich === true) return { taeglich: true, uhrzeit };
  //  BUGS-947/S037-3 — MÊME FAUTE QUE `rhythmusWorte`, ET CELLE-CI ÉCRIT.
  //  `Number(null)` et `Number("")` valent ZÉRO, donc lundi : un rythme sans
  //  jour était ENREGISTRÉ comme « chaque lundi », et l'ordre permanent se
  //  déclenchait un jour que personne n'avait choisi.
  if (r.wochentag == null || r.wochentag === "") return null;
  const t = Number(r.wochentag);
  if (!Number.isInteger(t) || t < 0 || t > 6) return null;
  return { wochentag: t, uhrzeit };
}

/** Le lundi vaut 0 dans la maison ; `Date#getDay` met dimanche à 0. */
const wochentagVon = (d) => (d.getDay() + 6) % 7;

/**
 *  LA PROCHAINE ÉCHÉANCE, strictement APRÈS `von`.
 *
 *  Rend une date ISO complète (avec l'heure), ou `null` si le rythme n'est pas
 *  lisible. Le calcul reste dans le fuseau de l'appareil : c'est là que la
 *  personne lit « vendredi quinze heures ».
 */
export function naechsterTermin(rhythmus, von = null) {
  const r = rhythmusLesen(rhythmus);
  if (!r) return null;
  const start = von instanceof Date ? new Date(von) : new Date(von || Date.now());
  if (isNaN(start)) return null;
  const [h, mi] = r.uhrzeit.split(":").map(Number);
  const kandidat = new Date(start);
  kandidat.setHours(h, mi, 0, 0);
  if (r.taeglich) {
    if (kandidat <= start) kandidat.setDate(kandidat.getDate() + 1);
    return kandidat.toISOString();
  }
  const heute = wochentagVon(kandidat);
  let plus = (r.wochentag - heute + 7) % 7;
  if (plus === 0 && kandidat <= start) plus = 7;
  kandidat.setDate(kandidat.getDate() + plus);
  return kandidat.toISOString();
}

// ------------------------------------------------------------
//  L'APPAREIL
// ------------------------------------------------------------
function listeLesen(speicher) {
  if (!speicher || typeof speicher.getItem !== "function") return null;
  let roh;
  try { roh = speicher.getItem(DAUER_KEY); } catch { return null; }
  if (roh == null || roh === "") return [];
  try {
    const v = JSON.parse(roh);
    return Array.isArray(v) ? v.filter((x) => x && typeof x === "object") : null;
  } catch { return null; }
}

function listeSchreiben(speicher, liste) {
  if (!speicher || typeof speicher.setItem !== "function") return false;
  try { speicher.setItem(DAUER_KEY, JSON.stringify(liste)); return true; } catch { return false; }
}

/** La liste, la plus récente d'abord ; `null` quand le stockage n'a pas
 *  répondu — et `null` ne veut pas dire « aucun ordre permanent ». */
export const dauerauftraegeLesen = (speicher) => listeLesen(speicher);

//  BUGS-947/S033-6, S033-7 — UN PLAFOND QUI NE PLAFONNAIT RIEN. `beschneiden`
//  ne retire que les ordres TERMINÉS : vingt-et-un ordres actifs ou en pause
//  restaient donc tous, et DAUER_MAX ne voulait plus rien dire — la liste
//  grossissait sans limite, et l'écran la relit entière à chaque question.
//  On ne jette pas pour autant l'ordre permanent de quelqu'un : il est le
//  réglage d'une personne, pas un cache. Le plafond se dit donc DEVANT, et
//  c'est elle qui choisit lequel finir (`dauerauftragMerken`).
function beschneiden(liste) {
  if (liste.length <= DAUER_MAX) return liste;
  const zuviel = liste.length - DAUER_MAX;
  const weg = new Set();
  for (let i = liste.length - 1; i >= 0 && weg.size < zuviel; i -= 1) {
    if (txt(liste[i] && liste[i].stand) === DAUER_STAND.BEENDET) weg.add(i);
  }
  return liste.filter((_, i) => !weg.has(i));
}

/** Les ordres qui COURENT encore : actifs ou en pause. Un ordre terminé ne
 *  prend pas de place sous le plafond, puisque `beschneiden` sait le retirer. */
const laufende = (liste) => (Array.isArray(liste) ? liste : [])
  .filter((a) => a && txt(a.stand) !== DAUER_STAND.BEENDET).length;

/**
 *  UN ORDRE PERMANENT NEUF.
 *
 *  @param p `{ satz, rhythmus, person, jetzt }` — `satz` est la phrase telle
 *           que la personne l'a dite, parce que c'est elle qui sera relue et
 *           préparée à chaque échéance.
 */
export function dauerauftragNeu({ satz, rhythmus, person = null, jetzt = null } = {}) {
  const s = txt(satz);
  if (!s) return { refus: DAUER_REFUS.ohne_satz };
  const r = rhythmusLesen(rhythmus);
  if (!r) return { refus: DAUER_REFUS.ohne_rhythmus };
  const zeit = jetzt || new Date().toISOString();
  return {
    id: "dau-" + zeit + "-" + Math.random().toString(36).slice(2, 8),
    satz: s,
    rhythmus: r,
    stand: DAUER_STAND.AKTIV,
    person: txt(person && typeof person === "object" ? person.name : person) || null,
    naechster: naechsterTermin(r, zeit),
    letzter: null,
    zeit,
    geaendert: null,
  };
}

/** Ajoute en tête ; `null` si la liste n'a pas pu être lue. */
export function dauerauftragMerken(speicher, auftrag) {
  if (!auftrag || auftrag.refus) return null;
  const alt = dauerauftraegeLesen(speicher);
  if (alt === null) return null;
  //  S033-6, S033-7 : le plafond compte les ordres qui COURENT. Au-delà, un
  //  refus nommé — jamais un ordre de quelqu'un jeté en silence.
  if (laufende(alt) >= DAUER_MAX) return { refus: DAUER_REFUS.zu_viele };
  const neu = beschneiden([auftrag, ...alt]);
  return listeSchreiben(speicher, neu) ? neu : null;
}

/** Le changement d'état : actif, en pause, terminé. */
export function dauerauftragSetzen(speicher, id, stand, jetzt = null) {
  const s = txt(stand);
  if (!DAUER_STAENDE.includes(s)) return { refus: DAUER_REFUS.unbekannter_stand };
  const alt = dauerauftraegeLesen(speicher);
  if (alt === null) return { refus: DAUER_REFUS.ungelesen };
  const i = alt.findIndex((a) => a && txt(a.id) === txt(id));
  if (i < 0) return { refus: DAUER_REFUS.nicht_gefunden };
  const zeit = jetzt || new Date().toISOString();
  //  Une reprise recalcule la prochaine échéance depuis MAINTENANT : un ordre
  //  repris ne part pas en courant pour rattraper les semaines de sa pause.
  const naechster = s === DAUER_STAND.AKTIV
    ? naechsterTermin(alt[i].rhythmus, zeit) : alt[i].naechster;
  const auftrag = { ...alt[i], stand: s, naechster, geaendert: zeit };
  const neu = alt.map((a, k) => (k === i ? auftrag : a));
  return listeSchreiben(speicher, neu) ? { liste: neu, auftrag } : { refus: DAUER_REFUS.ungelesen };
}

/** L'échéance est passée : on note le tour fait et on pose le suivant. C'est
 *  l'écran qui l'appelle APRÈS le oui, jamais avant. */
export function dauerauftragGetan(speicher, id, jetzt = null) {
  const alt = dauerauftraegeLesen(speicher);
  if (alt === null) return { refus: DAUER_REFUS.ungelesen };
  const i = alt.findIndex((a) => a && txt(a.id) === txt(id));
  if (i < 0) return { refus: DAUER_REFUS.nicht_gefunden };
  const zeit = jetzt || new Date().toISOString();
  const auftrag = { ...alt[i], letzter: zeit, naechster: naechsterTermin(alt[i].rhythmus, zeit), geaendert: zeit };
  const neu = alt.map((a, k) => (k === i ? auftrag : a));
  return listeSchreiben(speicher, neu) ? { liste: neu, auftrag } : { refus: DAUER_REFUS.ungelesen };
}

// ------------------------------------------------------------
//  CE QUI EST DÛ
// ------------------------------------------------------------
/**
 *  CE QUI EST DÛ À CETTE HEURE — pur, et sans effet.
 *
 *  Rend `null` si la liste n'a pas été lue (et l'écran écrit alors « nicht
 *  gemessen », jamais « rien à faire »). Sinon `[{ auftrag, faellig_seit,
 *  verpasst }]` : `verpasst` compte les échéances passées depuis la dernière
 *  fois, pour qu'un ordre oublié pendant trois semaines le DISE au lieu de
 *  paraître ponctuel.
 */
export function faellig(liste, jetzt = null) {
  if (!Array.isArray(liste)) return null;
  const nun = jetzt instanceof Date ? new Date(jetzt) : new Date(jetzt || Date.now());
  if (isNaN(nun)) return null;
  const out = [];
  for (const a of liste) {
    if (!a || txt(a.stand) !== DAUER_STAND.AKTIV) continue;
    const faelligAb = Date.parse(txt(a.naechster));
    if (!Number.isFinite(faelligAb) || faelligAb > nun.getTime()) continue;
    //  Combien de fois l'échéance est passée : une par semaine (ou par jour)
    //  depuis celle qui est due. Compté, jamais rattrapé en silence.
    //  BUGS-947/S034-2 — DEUX JOURS NE FONT PAS TOUJOURS 48 HEURES. Le pas
    //  était un nombre de millisecondes fixe et le quotient arrondi VERS LE
    //  BAS : la nuit du passage à l'heure d'été dure 23 h, celle du retour
    //  25 h, si bien que deux échéances manquées se comptaient pour une
    //  (`floor(47/24) === 1`). On arrondit au plus proche : le pas reste la
    //  période du rythme, et l'écart d'une heure d'une bascule ne retranche
    //  plus une échéance entière. (Le jour de Berlin lui-même appartient à
    //  `naechsterTermin`, qui pose l'heure murale ; ici on ne compte que des
    //  périodes écoulées.)
    const schritt = a.rhythmus && a.rhythmus.taeglich ? 86400000 : 7 * 86400000;
    const verpasst = Math.max(0, Math.floor((nun.getTime() - faelligAb + 3600000) / schritt));   // T-05 : vers le bas, tolérance 1 h (note en fin de fichier)
    out.push({ auftrag: a, faelligSeit: new Date(faelligAb).toISOString(), verpasst });
  }
  return out;
}

/** Ce que la liste dit, pour l'écran : `null` tant qu'elle n'a pas été lue. */
export function dauerauftraegeLage(liste, { jetzt = null } = {}) {
  if (!Array.isArray(liste)) return null;
  const je = {};
  for (const s of DAUER_STAENDE) je[s] = liste.filter((a) => a && txt(a.stand) === s).length;
  const dran = faellig(liste, jetzt) || [];
  return { jeStand: je, aktiv: liste.filter((a) => a && txt(a.stand) === DAUER_STAND.AKTIV), faellig: dran };
}
// ------------------------------------------------------------
//  T-05 (audit transverse 11.11) — `faellig` : « verpasst » ne compte que des
//  échéances RÉELLEMENT passées. Arrondir au plus proche comptait une échéance
//  dès la moitié de la période : un ordre hebdomadaire dû le vendredi, lu le
//  mardi suivant, affichait « verpasst 1 » alors qu'aucune autre échéance
//  n'était passée (HeuteReiter montrait un retard qui n'existait pas). On
//  compte donc VERS LE BAS, avec une tolérance d'UNE HEURE qui garde intact
//  S034-2 : la nuit courte de 23 h rend bien 2 échéances, la nuit longue de
//  25 h aussi. Écrit en fin de module : aucune ligne ne se décale.
// ------------------------------------------------------------
