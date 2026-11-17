// ============================================================
//  PROJEKTIERUNG · LE VERDICT DE L'ABGLEICH, PARTAGÉ AVEC LE WOCHENPLAN
//
//  Concept d'optimisation, Baustein 1 (« Go » du propriétaire, 17.11.2026) :
//  le contrôle doit venir à l'utilisateur là où il travaille. Le raccord de la
//  coque (`ProjektierungAnschluss`) calcule déjà l'Abgleich der Besetzung pour
//  la cloche ; il le dépose ICI, et deux petits lecteurs le montrent :
//    · `KastenSipla`     : une ligne sur le Kasten de la Schicht ;
//    · `PlanSendenSipla` : une phrase dans la ligne « Plan senden ».
//  Aucun calcul en double, aucune lecture de plus : un seul rendu, plusieurs
//  lecteurs. `null` = pas (encore) calculé : les lecteurs se taisent.
//
//  Banc : __tests__/abgleichStand.test.js
// ============================================================
import { useSyncExternalStore } from "react";
import { ABGLEICH_STAND } from "./besetzungAbgleich.js";

let stand = null;              // { heute, schichten } | null
const hoerer = new Set();

/** Dépose le rendu de `abgleichGesamt()` (ou `null` : rien de connu). */
export function abgleichStandSetzen(wert) {
  const neu = wert && Array.isArray(wert.schichten) ? { heute: wert.heute || null, schichten: wert.schichten } : null;
  if (neu === null && stand === null) return;
  stand = neu;
  for (const h of [...hoerer]) {
    try { h(); } catch { /* un lecteur en panne ne retient pas les autres */ }
  }
}

export function abgleichStandLesen() { return stand; }
const abonnieren = (h) => { hoerer.add(h); return () => { hoerer.delete(h); }; };

/** Le verdict partagé, lu par un composant (se rejoue quand il change). */
export function useAbgleichStand() { return useSyncExternalStore(abonnieren, abgleichStandLesen, abgleichStandLesen); }

// Le plus grave d'abord : un Kasten qui cite deux plans porte le pire des deux.
const RANG = [ABGLEICH_STAND.ABWEICHUNG, ABGLEICH_STAND.NICHT_BESETZT, ABGLEICH_STAND.OFFEN, ABGLEICH_STAND.PASST];

/**
 * Le verdict d'un Kasten (`weekTag|bi|tag`, la clé de wochenplan.js).
 * @returns {{stand:string, schichten:Array}|null}  null = ce Kasten n'est pas jugé
 */
export function kastenStand(wert, schluessel) {
  if (!wert || !Array.isArray(wert.schichten) || !schluessel) return null;
  const schichten = wert.schichten.filter((s) => s && s.schluessel === schluessel);
  if (!schichten.length) return null;
  const schlimmster = RANG.find((r) => schichten.some((s) => s.stand === r)) || ABGLEICH_STAND.OFFEN;
  return { stand: schlimmster, schichten };
}

/**
 * Les Schichten jugées d'une semaine du Wochenplan, comptées par état.
 * @returns {{geprueft:number, passt:number, abweichung:number, nichtBesetzt:number, offen:number, erste:object|null}}
 */
export function wochenStand(wert, weekTag) {
  const leer = { geprueft: 0, passt: 0, abweichung: 0, nichtBesetzt: 0, offen: 0, erste: null };
  if (!wert || !Array.isArray(wert.schichten) || !weekTag) return leer;
  const kopf = `${weekTag}|`;
  const schichten = wert.schichten.filter((s) => s && typeof s.schluessel === "string" && s.schluessel.startsWith(kopf));
  const zahl = (k) => schichten.filter((s) => s.stand === k).length;
  return {
    geprueft: schichten.length, passt: zahl(ABGLEICH_STAND.PASST), abweichung: zahl(ABGLEICH_STAND.ABWEICHUNG),
    nichtBesetzt: zahl(ABGLEICH_STAND.NICHT_BESETZT), offen: zahl(ABGLEICH_STAND.OFFEN),
    erste: schichten.find((s) => s.stand === ABGLEICH_STAND.ABWEICHUNG) || null,
  };
}

/** La phrase d'un Kasten, par état. */
export const KASTEN_WORT = Object.freeze({
  passt: "Besetzung entspricht dem Sicherungsplan",
  abweichung: "Besetzung weicht vom Sicherungsplan ab",
  nicht_besetzt: "Nach Sicherungsplan noch nicht besetzt",
  offen: "Abgleich mit dem Sicherungsplan nicht vollständig möglich",
});

// ── Le verdict de l'écran « Abgleich » du module, pour « Heute zu tun » (Baustein 5) ──
// L'écran de l'accueil calcule l'Abgleich (dossiers chargés, registre) ; la liste « Heute zu
// tun », plus haut sur la même page, le lit ici au lieu de le recalculer. `null` = pas encore rendu.
let ergebnis = null;
const ergebnisHoerer = new Set();
export function abgleichErgebnisSetzen(wert) {
  const neu = wert && Array.isArray(wert.schichten) ? wert : null;
  if (neu === ergebnis) return;
  ergebnis = neu;
  for (const h of [...ergebnisHoerer]) {
    try { h(); } catch { /* un lecteur en panne ne retient pas les autres */ }
  }
}
export function abgleichErgebnisLesen() { return ergebnis; }
const ergebnisAbonnieren = (h) => { ergebnisHoerer.add(h); return () => { ergebnisHoerer.delete(h); }; };
export function useAbgleichErgebnis() { return useSyncExternalStore(ergebnisAbonnieren, abgleichErgebnisLesen, abgleichErgebnisLesen); }

/** Pour les bancs. */
export function _abgleichStandLeeren() { stand = null; hoerer.clear(); ergebnis = null; ergebnisHoerer.clear(); }
