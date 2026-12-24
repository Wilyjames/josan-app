// ============================================================
//  JUMEAU-2 (24.12.2026, COORD : « écris le Rückgängig dans la porte de chaque geste ») — LE BILD D'UN RETOUR.
//  Avant d'agir, la porte garde ce que le geste change ; Rückgängig remet exactement cela, et rien d'autre :
//    · changé  → les champs changés, avec leur valeur d'avant et celle que le geste a posée ;
//    · retiré  → l'objet entier et sa place.
//  Si quelqu'un a changé un de ces champs entre-temps, le retour refuse et le dit : le travail d'un autre n'est jamais écrasé.
//  Un champ que le geste n'a pas touché (un commentaire ajouté depuis) ne gêne pas et reste.
//  L'ordre ne garde que des valeurs simples (ausfuehren.js, `flach`) : le bild voyage en texte. PUR : ni lecture, ni horloge.
// ============================================================
import { INZWISCHEN } from "./rueckweg.js";
export const RUECK_TEXT = Object.freeze({
  geaendert: INZWISCHEN,
  weg: "Das gibt es nicht mehr. Nichts zurückgenommen.",
  da: "Das gibt es schon wieder. Nichts zurückgenommen.",
  ohne: "Dieser Schritt lief vor der Rücknahme-Möglichkeit. Bitte von Hand zurückstellen.",
});
/** Une phrase fixe, sans nom, que l'écran peut montrer telle quelle (`sagbar`, comme dans ausfuehren.js). */
export const sagbar = (text) => Object.assign(new Error(text), { sagbar: true });

const gleich = (a, b) => JSON.stringify(a === undefined ? null : a) === JSON.stringify(b === undefined ? null : b);

/** `ohne` : les champs que le retour ne rejoue pas (histoires, horodatages). null = le geste n'a rien changé. */
export function bildVon(vor, nach, { ohne = [], platz = null } = {}) {
  if (!vor) return null;
  if (!nach) return { weg: vor, ...(Number.isInteger(platz) ? { platz } : {}) };
  const aus = new Set(ohne), alt = {}, neu = {}, fehlte = [];   // fehlte : le champ n'existait pas avant, le retour l'enlève
  for (const k of new Set([...Object.keys(vor), ...Object.keys(nach)])) {
    if (aus.has(k) || gleich(vor[k], nach[k])) continue;
    if (k in vor) alt[k] = vor[k]; else fehlte.push(k);
    neu[k] = k in nach ? nach[k] : null;
  }
  return Object.keys(neu).length ? { alt, neu, ...(fehlte.length ? { fehlte } : {}) } : null;
}
/** L'entrée d'avant, à partir de celle d'aujourd'hui. Lève une phrase claire quand le retour n'est plus possible. */
export function zurueckAus(jetzt, bild) {
  if (bild && bild.weg) { if (jetzt) throw sagbar(RUECK_TEXT.da); return bild.weg; }
  if (!bild || !bild.alt || !bild.neu) throw sagbar(RUECK_TEXT.ohne);
  if (!jetzt) throw sagbar(RUECK_TEXT.weg);
  if (Object.keys(bild.neu).some((k) => !gleich(jetzt[k], bild.neu[k]))) throw sagbar(RUECK_TEXT.geaendert);
  const raus = { ...jetzt, ...bild.alt }; for (const k of bild.fehlte || []) delete raus[k];
  return raus;
}
export const packen = (x) => (x ? JSON.stringify(x) : null);
export function auspacken(text) {
  let x; try { x = typeof text === "string" && text ? JSON.parse(text) : null; } catch { x = null; }
  if (!x) throw sagbar(RUECK_TEXT.ohne);
  return x;
}
/** Un ordre exécuté avant ce retour n'a pas de bild : pas de bouton pour lui (gesten.js, `rueckGeht`). */
export const mitBild = (ergebnis) => !!(ergebnis && typeof ergebnis.wieder === "string" && ergebnis.wieder);
