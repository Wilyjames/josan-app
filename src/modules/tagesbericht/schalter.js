// ============================================================
//  TAGESBERICHT · L'INTERRUPTEUR DU MODULE — clé `tagesbericht:modul` (lot A3, 24.11.2026,
//  SUIVI 1065n), sur le modèle exact de projektierung/schalter.js.
//
//  Éteinte (clé ABSENTE de read_from, ou toute autre valeur que "an") : chaque fonction rend
//  ce qu'elle a reçu, LE MÊME objet, sans le toucher — le cockpit d'hier, octet pour octet.
//  Allumée :
//    · « Mein Tagesbericht » (vue `tagesbericht`) : pour le PROFIL PRINCIPAL du compte seulement
//      (profiles.drole) — un compte à plusieurs profils n'écrit son rapport qu'une fois ;
//    · « Tagesberichte Team » (vue `tagesberichte_team`) : pour la Leitung (sonder.vollzugriff,
//      Administrator et Geschäftsführung — jugé par l'appelant, et de toute façon par le serveur).
//  Aucune vue n'entre dans DISPO_ALLOW ni dans `ansichtenVon` (lib/roles.js ne bouge pas) ; la
//  coque appelle ces fonctions sur des lignes qui existaient déjà (A10, remplacement).
//  La carte se lit par le lecteur pur de la maison (lib/schalterKarte.js, posé par
//  data/backendFlag.js), dans un try/catch comme `ortTeilnameAn` : sans carte, éteint.
//  La carte arrive après le premier rendu : `useTagesberichtSchalter()` (même modèle que
//  `useProjektierungSchalter`) repeint la coque quand la première lecture a répondu.
// ============================================================
import { useSyncExternalStore } from "react";
import { schalterAn } from "../../lib/schalterKarte.js";
import { konfigWarten } from "../../data/backendFlag.js";
import { droleListe, istProfil } from "../../lib/roles.js";
import { TAGESBERICHT_SCHALTER } from "./konstanten.js";

export const TAGESBERICHT_ANSICHT = "tagesbericht";
export const TEAM_ANSICHT = "tagesberichte_team";
/** Le groupe et les entrées de menu du module. */
export const MENUE_GRUPPE = "TAGESBERICHT";
export const MENUE_EINTRAG = "Mein Tagesbericht";
export const MENUE_EINTRAG_TEAM = "Tagesberichte Team";

/** Le module est-il allumé ? Sans carte (démo sans carte, banc, carte pas encore lue, lecteur en panne) : éteint. */
export function tagesberichtAn() {
  try { return schalterAn(TAGESBERICHT_SCHALTER) === true; } catch { return false; }
}

/**
 * `drole` est-il le profil PRINCIPAL du compte ? Le principal est `profiles.drole` (account.drole) ;
 * un compte sans `drole` connu prend le premier de sa liste (`droleListe`). Faux pour un compte qui
 * n'est pas un compte bureau (role ≠ "disposition"), pour ce qui n'est pas un profil, et sans compte.
 */
export function istHauptprofil(account, drole) {
  try {
    if (!account || typeof account !== "object" || !istProfil(drole)) return false;
    if (account.role != null && account.role !== "disposition") return false;
    const haupt = istProfil(account.drole) ? account.drole : droleListe(account)[0];
    return haupt === drole;
  } catch { return false; }
}

/**
 * Le menu (liste des vues permises) d'un profil, module compris quand la clé est allumée.
 * Éteinte, ou rien à ajouter : le tableau REÇU, le même. Chaque vue n'entre qu'une fois (rejeu).
 */
export function tagesberichtMenue(menu, drole, { istHauptprofil: haupt = false, istLeitung = false } = {}) {
  if (!Array.isArray(menu) || !tagesberichtAn() || !istProfil(drole)) return menu;
  const neu = [];
  if (haupt === true && !menu.includes(TAGESBERICHT_ANSICHT)) neu.push(TAGESBERICHT_ANSICHT);
  if (istLeitung === true && !menu.includes(TEAM_ANSICHT)) neu.push(TEAM_ANSICHT);
  return neu.length ? [...menu, ...neu] : menu;
}

const hatKonto = (g) => Array.isArray(g) && Array.isArray(g[1]) && g[1].some((it) => it && it[0] === "konto");
const hatEintrag = (nav, v) => nav.some((g) => Array.isArray(g) && Array.isArray(g[1]) && g[1].some((it) => it && it[0] === v));

/**
 * Le menu peint, avec le groupe du module quand la clé est allumée et qu'une de ses vues est permise.
 * Sa place : juste AVANT « Mein Konto », qui reste le dernier point du menu (comme la
 * Projektierung) ; sans « Mein Konto », le groupe vient en dernier. Rien à peindre, ou déjà
 * peint (rejeu) : le tableau REÇU, le même.
 */
export function tagesberichtNav(nav, allow, icon) {
  if (!Array.isArray(nav) || !Array.isArray(allow) || !tagesberichtAn()) return nav;
  const eintraege = [];
  if (allow.includes(TAGESBERICHT_ANSICHT) && !hatEintrag(nav, TAGESBERICHT_ANSICHT)) eintraege.push([TAGESBERICHT_ANSICHT, MENUE_EINTRAG, icon]);
  if (allow.includes(TEAM_ANSICHT) && !hatEintrag(nav, TEAM_ANSICHT)) eintraege.push([TEAM_ANSICHT, MENUE_EINTRAG_TEAM, icon]);
  if (!eintraege.length) return nav;
  const gruppe = [MENUE_GRUPPE, eintraege];
  const k = nav.findIndex(hatKonto);
  return k === -1 ? [...nav, gruppe] : [...nav.slice(0, k), gruppe, ...nav.slice(k)];
}

/** La carte arrive après le premier rendu : la coque est prévenue une fois, quand la première
 *  lecture a répondu (`konfigWarten`, la même source que useProjektierungSchalter). Ensuite,
 *  chaque rendu relit la clé. Le nettoyage coupe l'annonce d'une lecture encore en vol. */
export function tagesberichtKartenAnkunft(melden) {
  let lebt = true;
  tagesberichtAn();   // lance la lecture de la carte si personne ne l'a fait
  try {
    const warten = konfigWarten();
    if (warten) Promise.resolve(warten).then(() => { if (lebt) melden(); }, () => {});
  } catch { /* lecteur indisponible : éteint */ }
  return () => { lebt = false; };
}

/** À appeler dans la coque, à côté de useProjektierungSchalter : repeint le menu quand la carte
 *  est lue et que la clé change d'état. Clé AUS : la valeur reste false, rien ne se repeint. */
export function useTagesberichtSchalter() {
  return useSyncExternalStore(tagesberichtKartenAnkunft, tagesberichtAn, tagesberichtAn);
}
