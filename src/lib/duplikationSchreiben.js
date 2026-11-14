// ============================================================
//  EXT-26 · 28.10.2026 — 3.5.4 · LA DUPLICATION D'UN KASTEN SOUS LA
//  LISTEN-WACHE.
//
//  « Duplizieren » réindexe les magasins à clé de Kasten
//  (`nachDuplikationReindexieren`, baustelleCascade.js) : le Kasten `bi+1`
//  devient `bi+2`, etc. Pour `state:ln` (gardé, forme objet) les anciennes
//  clés `<woche>|<bi+1>|…` DISPARAISSENT de la valeur réécrite — sans
//  annonce, trg_19_app_state_listen_wache refuse l'écriture entière
//  (P0001 schrumpfen_verboten) et l'écran dit « Nummerierung konnte nicht
//  überall nachgezogen werden ».
//
//  Ici : chaque paire `[clé, valeur]` s'écrit comme avant, dans la file de
//  sa clé ; pour une clé gardée, les entrées que la réindexation retire
//  (`fehlendeEintraege` sur la valeur LUE) sont annoncées et partent par la
//  geste `app_state_setzen_mit_entfernen`. Les clés non gardées : inchangé.
//  Rend `Promise.allSettled` dans l'ordre des paires (App.jsx le lit ainsi).
// ============================================================
//
//  H3 (appjsx-dup) · 06.11.2026 — UNE LECTURE TOMBÉE N'EST PAS UN MAGASIN.
//  `sGet` ne lève jamais : une lecture tombée rend le repli `{}`, la mémoire
//  de l'onglet ou le miroir, sans version. Décalée puis réécrite, elle
//  écrasait le magasin du serveur (aucun compare-and-swap). Désormais :
//   · si UNE des clés lues (ou à écrire) n'a pas de lecture fraîche
//     (`frischGelesen`) ou porte un Lesefehler (`leseFehlerFuer`), RIEN ne
//     part : toutes les paires sont rendues `rejected` (App.jsx dit alors
//     « Nummerierung … bitte die Seite neu laden ») ;
//   · une paire que la réindexation ne change pas n'est pas réécrite
//     (rendue `fulfilled`, sans écriture).
// ============================================================
import { sSet, sSeriell, frischGelesen } from "./storage.js";
import { positionsUmbau } from "./umzug/d6Ziele.js";   // UMZUG U6 R8/R9 : die Umnummerierung nimmt den heutigen Weg
import { fehlendeEintraege } from "./schrumpfRefus.js";
import { leseFehlerFuer } from "./leseFehler.js";
import { schalterAn as _schalterAn } from "../data/backendFlag.js";   // P97 · relecture a2-droits ② : le durcissement d'écriture a sa clé, AUS

export const DUPLIKATION_GRUND = "Baustelle dupliziert — Nummerierung nachgezogen";
/** P97 · relecture a2-droits ② (14.11) — LE DURCISSEMENT A SA CLÉ, ET ELLE EST AUS.
 *  Refuser d'écrire quand une lecture n'est pas fraîche est un comportement
 *  NEUF : sans la clé, l'app d'aujourd'hui écrit comme avant (c'est le défaut
 *  H3, mais c'est l'état de la prod). Sous EIN seulement, rien ne part et les
 *  paires sont rendues `rejected` — l'écran dit alors « bitte die Seite neu
 *  laden ». Absente / autre valeur / illisible = AUS. */
export const DUPLIKAT_LESUNG_STRENG = "plan:duplikat_lesung_streng";
export function duplikatLesungStrengAn() { try { return _schalterAn(DUPLIKAT_LESUNG_STRENG) === true; } catch { return false; } }
export const DUPLIKATION_LESUNG_UNSICHER = "Duplizieren: ein Speicher konnte nicht sicher gelesen werden — die Nummerierung wurde NICHT nachgezogen, nichts wurde überschrieben";

const stabilW = (v) => (Array.isArray(v) ? v.map(stabilW)
  : v && typeof v === "object" ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, stabilW(v[k])])) : v);
const gleich = (a, b) => { try { return JSON.stringify(stabilW(a)) === JSON.stringify(stabilW(b)); } catch { return false; } };
const lesungUnsicher = (k) => { try { return !frischGelesen(k) || !!leseFehlerFuer(k); } catch { return true; } };

export function duplikationSchreiben(paare, gelesen) {
  const alt = gelesen || {};
  const liste = paare || [];
  const schluessel = [...new Set([...Object.keys(alt), ...liste.map(([k]) => k)])];
  const unsicher = duplikatLesungStrengAn() ? schluessel.filter(lesungUnsicher) : [];   // AUS : on écrit comme l'app d'aujourd'hui
  if (unsicher.length) {
    console.warn("[duplikation] Lesung unsicher, nichts geschrieben", unsicher);
    return Promise.resolve(liste.map(() => ({ status: "rejected", reason: Object.assign(new Error(DUPLIKATION_LESUNG_UNSICHER), { unsicher }) })));
  }
  return positionsUmbau(() => Promise.allSettled(liste.map(([k, v]) => {
    if (duplikatLesungStrengAn() && Object.prototype.hasOwnProperty.call(alt, k) && gleich(alt[k], v)) return Promise.resolve(undefined);   // AUS : la paire inchangée est réécrite, comme avant
    const weg = fehlendeEintraege(k, alt[k], v);
    return sSeriell(k, () => (weg.length ? sSet(k, v, { entfernen: weg, grund: DUPLIKATION_GRUND }) : sSet(k, v)));
  })));
}
