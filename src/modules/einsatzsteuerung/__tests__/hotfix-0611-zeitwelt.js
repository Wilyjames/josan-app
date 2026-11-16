// ============================================================
//  REVUE einsatzsteuerung 11.11 — L'HORLOGE DES DEUX BANCS hotfix-0611-rpc-*.
//
//  Le scénario a été écrit le 06.11 sur la KW 46 (09.11–15.11.2026), envoi
//  le 06.11. Le serveur lit `now()` (Europe/Berlin), que PGlite ne laisse pas
//  figer : dès le 10.11, lundi et mardi devenaient des jours PASSÉS, que la
//  règle laisse confirmer — les bancs rougissaient sans qu'une ligne de code
//  ait bougé. Le scénario est donc décalé d'un nombre ENTIER de semaines, le
//  plus petit qui garde le jour d'envoi (06.11 + 7k) à aujourd'hui ou après :
//  mêmes jours de semaine, mêmes écarts, mêmes attendus. Rien n'est assoupli.
// ============================================================
import { heuteIso } from "../../../lib/dates.js";

const TAG_MS = 86400000;
const ENVOI_TAG = "2026-11-06";
const plusTage = (iso, n) => new Date(Date.parse(`${iso}T12:00:00Z`) + n * TAG_MS).toISOString().slice(0, 10);
const abstand = Math.ceil((Date.parse(`${heuteIso()}T12:00:00Z`) - Date.parse(`${ENVOI_TAG}T12:00:00Z`)) / TAG_MS);
/** Le décalage, en jours (multiple de 7, ≥ 0). */
export const VERSCHIEBUNG = Math.max(0, Math.ceil(abstand / 7)) * 7;

/** Un jour « AAAA-MM-JJ » du scénario, décalé. */
export const tag = (iso) => plusTage(iso, VERSCHIEBUNG);
/** Un horodatage du scénario, décalé de la même durée (heure UTC gardée). */
export const zeit = (iso) => new Date(Date.parse(iso) + VERSCHIEBUNG * TAG_MS).toISOString();

/** Minuit à Berlin de ce jour, en instant UTC (comme la base porte `monday`). */
function berlinMitternacht(iso) {
  const h = Number(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Berlin", hour: "2-digit", hourCycle: "h23" })
    .format(new Date(`${iso}T00:00:00Z`)));   // 1 en hiver, 2 en été
  return new Date(Date.parse(`${iso}T00:00:00Z`) - h * 3600000).toISOString();
}
/** Le repère `tag` d'une semaine dont le lundi est `montagIso` (« 09.11-15.11.26 »). */
export function wochenTag(montagIso) {
  const f = (iso) => `${iso.slice(8, 10)}.${iso.slice(5, 7)}`;
  const so = plusTage(montagIso, 6);
  return `${f(montagIso)}-${f(so)}.${so.slice(2, 4)}`;
}
/** Année et numéro ISO de la semaine d'un lundi. */
export function isoWoche(montagIso) {
  const d = new Date(`${montagIso}T12:00:00Z`);
  const do_ = new Date(d.getTime() + 3 * TAG_MS);   // le jeudi
  const jahr = do_.getUTCFullYear();
  const erster = new Date(Date.UTC(jahr, 0, 4));
  const kw = 1 + Math.round(((do_ - erster) / TAG_MS - 3 + ((erster.getUTCDay() + 6) % 7)) / 7);
  return { jahr, kw };
}

/** La semaine du scénario (KW 46 décalée) et ses voisines. */
export const MONTAG_ISO = tag("2026-11-09");
export const TAG = wochenTag(MONTAG_ISO);
export const MONTAG = berlinMitternacht(MONTAG_ISO);
export const VORWOCHE_TAG = wochenTag(plusTage(MONTAG_ISO, -7));
export const NACHWOCHE_ISO = plusTage(MONTAG_ISO, 7);
export const NACHWOCHE_TAG = wochenTag(NACHWOCHE_ISO);
export const KW = isoWoche(MONTAG_ISO);
