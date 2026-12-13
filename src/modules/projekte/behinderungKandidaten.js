// ============================================================
//  N3 « reste Q2 », contre-audit 6.T7 (13.12.2026) — LES BEHINDERUNGEN DU BAUTAGEBUCH POUR LES CANDIDATS DE NACHTRAG
//  (clé n3:q2_reste_1213 ; l'appelant — ProjekteBereich — ne lit que clé AN).
//  La lecture : bautagebuch_liste (la porte du bureau, 20261113432760 ; 400 jours au plus), les 400 derniers jours de Berlin.
//  Au mieux : un refus (compte sans baustellen.write, Bautagebuch éteint) ou une panne rend [] — les candidats d'hier
//  restent, rien ne casse. Le repository est importé à l'appel (AUS : rien n'est chargé).
//  La règle (quelle Behinderung devient quel candidat) vit dans logic.js (nachtragKandidaten, section 6) : pure.
// ============================================================
export const BH_TAGE = 400;
import { liveRollen, rechteGeladen } from "../../lib/rechteSpeicher.js"; import { verlaufAkteur } from "../../lib/akteurKarte.js"; import { readFromKarte } from "../../data/backendFlag.js";

// N2 13.12 (passe ÉCRANS pose 2, ordre Z1) : le serveur ouvre bautagebuch_liste à baustellen.write sur l'UNION des profils
// du compte (bautagebuch_wer → hat_recht_fuer → rollen_von). Le client juge pareil : la table vivante des droits
// (role_permissions, la même que le serveur) et tous les profils du compte (verlaufAkteur : drole + droles).
// Avant le droit, le serveur refuse TOUT LE MONDE quand le Bautagebuch est éteint (bautagebuch_an : read_from
// « doku:bautagebuch » ≠ "an") — la même carte côté client.
// false SEULEMENT quand on le sait (carte lue et Bautagebuch éteint ; ou table lue, compte connu, aucun profil ne porte le droit) : pas d'appel, pas de 403,
// l'écran reste juste ([] comme le refus d'hier). Sinon null (on ne sait pas) : l'appel d'hier. Aucun droit élargi.
export function bautagebuchDarf({ geladen = rechteGeladen, rollen = () => liveRollen("baustellen.write"), akteur = verlaufAkteur, karte = readFromKarte } = {}) {
  try {
    const k = karte();
    if (k && typeof k === "object" && Object.keys(k).length && k["doku:bautagebuch"] !== "an") return false;   // carte lue, module éteint
    if (!geladen()) return null;
    const r = rollen(); const a = akteur();
    if (!Array.isArray(r) || !a || !a.drole) return null;
    const konto = [a.drole, ...(Array.isArray(a.droles) ? a.droles : [])].map((x) => (x == null ? "" : String(x))).filter(Boolean);
    return konto.some((d) => r.includes(d));
  } catch { return null; }
}

const berlinTag = (d) => { try { return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin" }).format(d); } catch { return ""; } };
const minus = (iso, n) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() - n); return d.toISOString().slice(0, 10); };

/** → les entrées du Bautagebuch (au plus 400 jours), ou [] si la lecture échoue. */
export async function bautagebuchFuerKandidaten({ jetzt = new Date(), liste = null } = {}) {
  const bis = berlinTag(jetzt);
  if (!bis) return [];
  if (!liste && bautagebuchDarf() === false) return [];   // N2 13.12 : le compte n'a pas le droit — l'appel serait refusé (403)
  try {
    const lesen = liste || (await import("../bautagebuch/repository.js")).bautagebuchRepository.liste;
    const l = await lesen(minus(bis, BH_TAGE), bis);
    return Array.isArray(l) ? l : [];
  } catch { return []; }
}
