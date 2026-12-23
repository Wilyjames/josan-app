// ============================================================
//  ZWILLING NEU · Z1 (23.12.2026) — CE QUE LE PRÜFASSISTENT A TROUVÉ POUR UN MOIS, dit aussi hors de son écran (clé zwilling:nach_planspiel_1223).
//  Hier, le bandeau « Zwilling · Lohn » disait « 0, ruhig » pendant que 119 points bloquaient la clôture : le bandeau ne lit que la file.
//  Gardé : le mois, le NOMBRE de points qui bloquent, et si le mois est clos. Jamais un nom, un montant ni des heures. En mémoire de la session, par
//  compte ; rien n'est lu ni écrit, rien n'est calculé ici : c'est le nombre que l'écran de la paie affiche lui-même.
// ============================================================
import { useEffect, useSyncExternalStore } from "react";
import { konto } from "../zwillingNeu/kern/konto.js";
import { zwillingNeuAn } from "../zwillingNeu/kern/schalter.js";

/** Les écrans du Lohn où le bandeau en parle. */
export const LOHN_SICHTEN = Object.freeze(["lohn", "lohnauto", "lohnmonat"]);
export const PRUEF_ANKER = "lohn-pruefassistent";
const MONATE = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
export const monatWort = (m) => { const x = /^(\d{4})-(\d{2})$/.exec(String(m || "")); return x && MONATE[+x[2] - 1] ? `${MONATE[+x[2] - 1]} ${x[1]}` : null; };

let S = null; const hoerer = new Set();
/** @param x { monat: "2026-12", punkte: 119, geschlossen: bool, leicht: true = aucun point grave, d'autres points de la clôture sont ouverts } ; illisible : rien ne change. */
export function lohnStandSetzen(x) {
  if (!x || !monatWort(x.monat) || !Number.isInteger(x.punkte) || x.punkte < 0) return;
  const n = { wer: konto(), monat: x.monat, punkte: x.punkte, geschlossen: x.geschlossen === true, leicht: x.leicht === true };
  if (S && Object.keys(n).every((k) => S[k] === n[k])) return;
  S = n; for (const f of [...hoerer]) f();
}
/** Le dernier mois contrôlé dans cette session, ou null : pas encore contrôlé (jamais 0). Un autre compte n'en voit rien. */
export const lohnStand = () => (S && S.wer === konto() ? S : null);
export const lohnStandVergessen = () => { S = null; };
const abonnieren = (f) => { hoerer.add(f); return () => hoerer.delete(f); };
export const useLohnStand = () => useSyncExternalStore(abonnieren, lohnStand, lohnStand);
/** L'écran du Prüfassistent dit ce qu'il affiche. Clé éteinte : rien. */
export function useLohnStandMelden(monat, schwere, geschlossen, offen = 0) {   // offen : les points de la clôture que l'écran liste (A6) ; null : clôture pas lue, alors « nichts offen » ne se dit pas
  useEffect(() => { if (zwillingNeuAn() && (schwere || geschlossen || offen !== null)) lohnStandSetzen({ monat, punkte: schwere || offen || 0, leicht: !schwere && offen > 0, geschlossen: !!geschlossen }); }, [monat, schwere, geschlossen, offen]);
}

/** Une phrase, ou null quand rien ne bloque. */
export const lohnSatz = (x) => (!x || x.geschlossen || !x.punkte ? null : x.leicht ? `${monatWort(x.monat)}: ${x.punkte === 1 ? "1 Punkt ist" : `${x.punkte} Punkte sind`} vor dem Abschluss noch offen` : `${monatWort(x.monat)}: ${x.punkte === 1 ? "1 schwerer Punkt verhindert" : `${x.punkte} schwere Punkte verhindern`} den Abschluss`);
/** La ligne du bandeau sur un écran du Lohn : ce qui bloque ; pas encore contrôlé : « nicht gemessen », jamais « ruhig » ; contrôlé et libre : null. */
export function lohnFall(view, ansichten = [], stand = lohnStand()) {
  if (!LOHN_SICHTEN.includes(view)) return null;
  const sicht = ansichten.includes("lohnauto") ? "lohnauto" : null, basis = { id: "lohn-abschluss", regel: "monat_nicht_abschliessbar", ziel: view, sicht, anker: sicht ? PRUEF_ANKER : null };
  if (!stand) return { ...basis, text: "Offene Punkte des Monats noch nicht geprüft", schwere: "info", nichtGemessen: true, erst: !!sicht };
  const text = lohnSatz(stand); return text ? { ...basis, text, schwere: stand.leicht ? "orange" : "rot", anzahl: stand.punkte, ursache: stand.leicht ? "So zählt es der Monatsabschluss." : "Der Prüfassistent hat sie im Lohn dieses Monats gefunden." } : null;
}
