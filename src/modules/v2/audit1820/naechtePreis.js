// ============================================================
//  V2 · AUDIT 18-20 · naechtePreis.js — concept §18.1 R07 (et §3.4 H2) : « Demande de 90 nuits à 50 € pour une
//  personne → total simulé de 4 500 € si toute la période est calculée. Sinon limite visible, aucun prix présenté
//  comme complet. » L'audit a trouvé les 90 nuits calculées (ressourcen/betten.js) mais AUCUN total simulé : ce calcul
//  le pose, à côté, sans rien modifier dans ressourcen/ (moteur aktiviert). PUR : aucune lecture, aucune écriture.
//  Le prix par nuit est une ENTRÉE (simulation) : rien n'est inventé ; sans prix → « nicht gemessen ».
// ============================================================
import { aufenthaltNaechte } from "../kern/index.js";

const NICHT = "nicht gemessen";
const tausender = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
// C2-RELECTURE-C2-MOTEURS (I25) : un montant se compte en CENTIMES entiers (avant : arrondi à l'euro → « 3 Nächte × 12 € =
// 37 € » pour 12,34 €, « 84 Nächte × 0 € = 34 € » pour 0,40 €, summe 37.019999999999996). Euros entiers : texte inchangé.
const euroCent = (c) => `${tausender(Math.trunc(c / 100))}${c % 100 ? `,${String(c % 100).padStart(2, "0")}` : ""} €`;

/**
 * Total simulé d'un séjour.
 * @param {{ anreise: string, abreise: string, personen?: number, preisJeNacht?: number|null, berechnet?: number|null }} e
 *   berechnet : nuits-personnes réellement calculées (défaut : toutes). Moins que la demande → limite visible, aucun total.
 * @returns {{ soll: number, berechnet: number, preisJeNacht: number|null, summe: number|null, teilsumme: number|null,
 *   vollstaendig: boolean, grenze: string|null, text: string }}
 */
export function naechteKosten({ anreise, abreise, personen = 1, preisJeNacht = null, berechnet = null } = {}) {
  const p = Number.isInteger(personen) && personen > 0 ? personen : 0;
  const soll = aufenthaltNaechte(anreise, abreise).length * p;
  const b = Number.isInteger(berechnet) && berechnet >= 0 ? Math.min(berechnet, soll) : soll;
  const preis = typeof preisJeNacht === "number" && Number.isFinite(preisJeNacht) && preisJeNacht >= 0 ? preisJeNacht : null;
  const vollstaendig = soll > 0 && b === soll;
  const grenze = soll > 0 && b < soll ? `${b} von ${soll} Nächten berechnet` : null;
  if (preis === null) {
    return { soll, berechnet: b, preisJeNacht: null, summe: null, teilsumme: null, vollstaendig, grenze,
      text: `${soll} Nächte · Preis je Nacht ${NICHT} · Summe ${NICHT}` };
  }
  const preisCent = Math.round(preis * 100);
  if (!vollstaendig) {
    return { soll, berechnet: b, preisJeNacht: preis, summe: null, teilsumme: (b * preisCent) / 100, vollstaendig: false, grenze,
      text: soll === 0 ? `Keine Nacht angefragt · Summe ${NICHT}` : `${grenze} · Teilsumme ${euroCent(b * preisCent)} · Summe unvollständig, kein Gesamtpreis` };
  }
  return { soll, berechnet: b, preisJeNacht: preis, summe: (soll * preisCent) / 100, teilsumme: (soll * preisCent) / 100, vollstaendig: true, grenze: null,
    text: `${soll} Nächte × ${euroCent(preisCent)} = ${euroCent(soll * preisCent)} (simuliert, ganzer Zeitraum berechnet)` };
}
