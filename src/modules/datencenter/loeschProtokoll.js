// ============================================================
//  14.11.2026 · TRAIN 41 · B3 (audit 22-14) — LE PROTOCOLE DE SUPPRESSION
//  N'EST PLUS RELU À CHAQUE OUVERTURE.
//
//  `DatencenterView` lisait `state:baustelle_delete_audit` à chaque ouverture,
//  sans aucun cache : une clé qui grossit, relue pour rien, sur un écran que
//  l'on ouvre et referme. Ici : une lecture par cinq minutes, une lecture en
//  vol partagée, et une relecture tout de suite après une écriture à nous
//  (`frisch`) — une suppression faite ici se voit aussitôt.
//
//  Pas de react-query : cet écran se rend aussi dans des bancs sans Provider.
// ============================================================
import { sGet } from "../../lib/storage.js";
import { BAUSTELLE_DELETE_AUDIT_KEY } from "../../lib/baustelleCascade.js";

export const LOESCH_PROTOKOLL_MS = 5 * 60_000;
let gemerkt = null;      // { am, liste }
let imFlug = null;

/** Le dernier protocole lu (ou `null`), sans lire. */
export const loeschProtokollGemerkt = () => (gemerkt ? gemerkt.liste : null);

/** Lit le protocole — du cache tant qu'il a moins de cinq minutes. */
export function loeschProtokollLesen(frisch = false, jetzt = Date.now()) {
  if (!frisch && gemerkt && jetzt - gemerkt.am < LOESCH_PROTOKOLL_MS) return Promise.resolve(gemerkt.liste);
  if (imFlug && !frisch) return imFlug;
  const p = sGet(BAUSTELLE_DELETE_AUDIT_KEY, []).then((roh) => {
    const liste = Array.isArray(roh) ? roh : [];
    gemerkt = { am: Date.now(), liste };
    return liste;
  }).finally(() => { if (imFlug === p) imFlug = null; });
  imFlug = p;
  return p;
}

/** Pour les bancs seulement. */
export function _loeschProtokollVergessen() { gemerkt = null; imFlug = null; }
