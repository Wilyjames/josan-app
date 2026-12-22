// ============================================================
//  V2 · RESSOURCEN · transfer1222.js (C2-VITESSE-SERVEUR, 22.12.2026) — LE TEMPS DE TRANSFERT DU MATÉRIEL (concept 7.8 l. 555, R49).
//  « Une radio de retour n'est utilisable sur B qu'après contrôle et transfert. » Clé fix:v2_material_transfer_1222 (AUS).
//  Le défaut (recette des 60 cas, D7) : deux Schichten du plan ne se disputaient un article que si leurs heures se recouvrent. Une radio
//  rendue à 6 h sur A était donc « bereit » à 6 h sur B.
//  La règle : une ligne garde ses pièces NACHLAUF_MIN minutes de plus (60 : retour + contrôle + transfert, la valeur de kalender.js et de
//  resilienz/modell.js) pour TOUTE AUTRE Baustelle ; sur la même Baustelle, la Schicht suivante les prend tout de suite.
//  Les réservations de l'app sont datées au JOUR (materialLesen.js) : on ne sait pas l'heure du retour, elles restent comme avant.
//  Fiche : docs/schalter/fix-v2-material-transfer-1222.md. PUR (le lecteur de clé de schalterKarte.js est pur).
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { NACHLAUF_MIN } from "./kalender.js";

export const V2_TRANSFER_1222 = "fix:v2_material_transfer_1222";
export const transferMin = () => { try { return schalterAn(V2_TRANSFER_1222) === true ? NACHLAUF_MIN : 0; } catch { return 0; } };
export const TRANSFER_TEXT = "wird direkt davor oder danach auf einer anderen Baustelle gebraucht — für Rückgabe, Prüfung und Transport fehlt die Zeit";

/**
 * Qui se sert sur le morceau de temps `stueck`, dans l'ordre : protégés d'abord ; à protection égale, la ligne qui rend ses pièces
 * passe avant celle qui commence.
 * @param meine  toutes les lignes de l'article  [{ b:{ segment, baustelle, geschuetzt }, p:{ menge } }]
 * @param aktiv  celles dont la Schicht couvre le morceau
 * @param nach   minutes de transfert (0 = clé AUS → `aktiv` tel quel)
 * @returns [{ x, menge }] — `menge` d'une ligne en transfert : ce que la même Baustelle n'a pas déjà repris
 */
export function reihenfolge({ meine, aktiv, stueck, nach, norm }) {
  if (!nach) return aktiv.map((x) => ({ x, menge: x.p.menge }));
  const hier = new Map();
  for (const x of aktiv) { const k = norm(x.b.baustelle); hier.set(k, (hier.get(k) || 0) + x.p.menge); }
  const unterwegs = [];
  for (const x of meine) {
    if (!(x.b.segment.bis <= stueck.von && stueck.von < x.b.segment.bis + nach)) continue;
    const k = norm(x.b.baustelle), uebernommen = Math.min(x.p.menge, hier.get(k) || 0);
    if (uebernommen) hier.set(k, hier.get(k) - uebernommen);
    const menge = Math.round((x.p.menge - uebernommen) * 100) / 100;
    if (menge > 0) unterwegs.push({ x, menge });
  }
  if (!unterwegs.length) return aktiv.map((x) => ({ x, menge: x.p.menge }));
  const alle = [...unterwegs, ...aktiv.map((x) => ({ x, menge: x.p.menge }))];
  return [...alle.filter((e) => e.x.b.geschuetzt === true), ...alle.filter((e) => e.x.b.geschuetzt !== true)];
}
