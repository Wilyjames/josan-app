// ============================================================
//  A4 · 23.12.2026 — ZUWEISEN AB HEUTE (clé `ressourcen:zuweisen_ab_heute_1223`, AUS par défaut).
//  « Zuordnen » (véhicule) et « zuweisen » (lit) prennent la période de la semaine du plan : un mercredi, la personne
//  est inscrite depuis lundi, pour des jours où elle avait une autre voiture ou un autre lit. Un Bußgeld de lundi
//  propose alors le mauvais conducteur. AN : une période qui a commencé commence aujourd'hui. Une période entièrement
//  passée (inscription après coup, voulue) et une période future restent telles quelles. AUS : l'objet reçu, tel quel.
// ============================================================
import { schalterAn } from "./schalterKarte.js";   // le lecteur pur : ce fichier est lu par des règles sans appareil
import { heuteIso } from "./dates.js";

export const AB_HEUTE_SCHALTER = "ressourcen:zuweisen_ab_heute_1223";
export function abHeuteAn() { try { return schalterAn(AB_HEUTE_SCHALTER) === true; } catch { return false; } }

export function abHeute(zeitraum, { an = abHeuteAn(), heute = heuteIso() } = {}) {
  if (!an || !zeitraum || !zeitraum.von || String(zeitraum.von).slice(0, 10) >= heute) return zeitraum;
  if (zeitraum.bis && String(zeitraum.bis).slice(0, 10) < heute) return zeitraum;
  return { ...zeitraum, von: heute };
}

/** « zuweisen » avec une date choisie (Unterkunft, tranché le 23.12.) : chaque personne commence ce jour-là, ou plus tard
 *  si sa Schicht commence plus tard. Qui n'a plus de Schicht à partir de ce jour n'est pas inscrit (`ohne`). */
export function abTag(wahl, ab) {
  const alle = Array.isArray(wahl) ? wahl : [];
  const mit = alle.filter((p) => !p.bis || String(p.bis).slice(0, 10) >= ab);
  return { mit: mit.map((p) => (p.von && String(p.von).slice(0, 10) < ab ? { ...p, von: ab } : p)), ohne: alle.filter((p) => !mit.includes(p)) };
}
