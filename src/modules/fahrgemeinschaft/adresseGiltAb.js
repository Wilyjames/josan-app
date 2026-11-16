// ============================================================
//  T44 · 42 FZ-14 — UNE ADRESSE CORRIGÉE NE RÉÉCRIT PAS LE PASSÉ.
//
//  CE QUI EST MESURÉ : l'adresse de départ d'un salarié n'a aucune date
//  d'effet. `startpunktVon` (logic.js §5C) retombe sur `ma.start`, le champ
//  courant de la fiche — un seul mot, sans histoire. Deux sources sur trois
//  sont pourtant déjà datées : l'Unterkunft l'est (`maUnterkunftAm`, von/bis)
//  et le départ manuel est « borné au jour concerné ». Le domicile, non.
//  Résultat : on corrige une adresse aujourd'hui, et TOUTES les courses
//  passées — l'analyse de la Fahrgemeinschaft, l'écart en km, l'économie
//  annoncée — sont recalculées avec une adresse où la personne n'habitait
//  pas encore.
//
//  CLÉ NEUVE, ÉTEINTE : `fahrgemeinschaft:adresse_gilt_ab`.
//   AUS (absente, autre valeur, carte illisible) : `ma.start`, le champ
//     courant, exactement comme aujourd'hui — aucun champ de plus n'est lu
//     ni écrit.
//   AN : la correction porte « valable à partir de » (`startAbDatum`), et
//     l'adresse d'avant est gardée avec la sienne (`startFrueher`). Une
//     course d'un jour ANTÉRIEUR lit l'adresse qui valait CE jour-là.
//
//  AUCUNE MIGRATION : ces deux champs vivent dans la fiche (blob des
//  Stammdaten), à côté de `start` ; aucune colonne, aucun déclencheur. La
//  forme est celle que L04 a déjà posée pour les conditions du Bureau
//  (`konditionDatieren` : la valeur courante, sa date d'effet, et `frueher`).
//
//  CE MODULE NE LIT NI N'ÉCRIT AUCUN MAGASIN : deux fonctions pures.
//  Fiche : docs/schalter/fahrgemeinschaft-adresse-gilt-ab.md
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";

export const ADRESSE_GILT_AB_SCHALTER = "fahrgemeinschaft:adresse_gilt_ab";

let forciert = null;

/** Vrai seulement si la carte porte la clef (ou si un banc l'a forcée). */
export function adresseGiltAbAn() {
  if (forciert !== null) return forciert;
  try { return schalterAn(ADRESSE_GILT_AB_SCHALTER) === true; } catch { return false; }
}
/** Banc seulement : `true`/`false` force la clef, `null` rend la main à la carte. */
export function adresseGiltAbSetzen(an) { forciert = an == null ? null : !!an; }

const tag = (x) => { const s = String(x || "").slice(0, 10); return /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : ""; };

/**
 *  L'adresse de domicile qui valait AU JOUR `datum`, ou "" .
 *  AUS : `ma.start`, le champ courant — mot pour mot ce que lisait la ligne
 *  d'avant, quel que soit le jour.
 *  AN  : `ma.start` dès que le jour atteint `ma.startAbDatum` ; avant, la
 *  dernière de `ma.startFrueher` dont la date d'effet est déjà passée. Une
 *  entrée sans date d'effet vaut depuis toujours. Sans histoire, sans date :
 *  `ma.start`, comme sous AUS — poser la clef seule ne change donc RIEN.
 */
export function wohnadresseAm(ma, datum) {
  const jetzt = String((ma && ma.start) || "");
  if (!adresseGiltAbAn()) return jetzt;
  const d = tag(datum), ab = tag(ma && ma.startAbDatum);
  if (!d || !ab || d >= ab) return jetzt;
  const frueher = (Array.isArray(ma && ma.startFrueher) ? ma.startFrueher : [])
    .filter((f) => f && String(f.adresse || "").trim() && (!f.abDatum || tag(f.abDatum) <= d))
    .sort((a, b) => String(a.abDatum || "").localeCompare(String(b.abDatum || "")));
  return frueher.length ? String(frueher[frueher.length - 1].adresse) : jetzt;
}

/**
 *  Ce qu'il faut écrire dans la fiche pour corriger l'adresse « à partir de
 *  `abDatum` » — un OBJET DE CHAMPS, aucune écriture faite ici.
 *  AUS, ou sans date d'effet : `{ start }` seul, exactement l'écriture
 *  d'aujourd'hui. L'ancienne adresse n'est ni gardée ni perdue : elle est
 *  remplacée, comme avant.
 *  AN avec une date : l'ancienne adresse descend dans `startFrueher` avec la
 *  date depuis laquelle ELLE valait, et la nouvelle prend `startAbDatum`.
 */
export function adresseDatieren(ma, neueAdresse, abDatum) {
  const neu = String(neueAdresse == null ? "" : neueAdresse).trim();
  const d = tag(abDatum);
  if (!adresseGiltAbAn() || !d) return { start: neu };
  const alt = String((ma && ma.start) || "").trim();
  const f0 = Array.isArray(ma && ma.startFrueher) ? ma.startFrueher : [];
  const frueher = f0.filter((x) => x && String(x.adresse || "").trim() && tag(x.abDatum) < d)
    .map((x) => ({ adresse: String(x.adresse), abDatum: tag(x.abDatum) || null }));
  if (alt && alt !== neu) frueher.push({ adresse: alt, abDatum: tag(ma && ma.startAbDatum) || null });
  return { start: neu, startAbDatum: d, ...(frueher.length ? { startFrueher: frueher } : {}) };
}
