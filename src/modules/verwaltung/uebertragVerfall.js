// 30.10.2026 · Audit 18-K4 — les deux règles pures de la sentinelle
// `components/UebertragVerfallWaechter.jsx` (fichier à part : un module de
// composant n'exporte que des composants).
import { uebertragVerfaelltAm, uebertragGueltig, uebertragWirksam } from "./logic.js";

/** Faut-il booker la déchéance de `jahr` maintenant ? */
export function verfallJetztBuchen({ jahr, heuteIso, marken, gesehen }) {
  if (!jahr || !heuteIso || heuteIso < uebertragVerfaelltAm(jahr)) return false;
  if ((marken || {})[jahr]) return false;
  return !gesehen;
}

/** Les Mitarbeiter dont le report est échu — le MÊME filtre et le MÊME montant
 *  que l'écran (VerwaltungBereich, audit2 restes R5) : seule la part NON
 *  consommée tombe ; qui a tout pris avant le 01.04 ne perd rien et n'est pas
 *  nommé. (P1 P39, relecture à quatre yeux M3.paiea39, 14.11.) */
export function verfallBetroffene(mitarbeiter, urlaubKonto, now) {
  const konten = urlaubKonto || {};
  return (mitarbeiter || [])
    .filter((m) => { const k = konten[m.id]; return k && +k.uebertrag > 0 && !uebertragGueltig(k, now) && +k.uebertrag - uebertragWirksam(k, now) > 0; })
    .map((m) => `${m.name} (${+konten[m.id].uebertrag - uebertragWirksam(konten[m.id], now)})`);
}
