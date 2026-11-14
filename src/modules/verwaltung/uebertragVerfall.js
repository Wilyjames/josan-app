// 30.10.2026 · Audit 18-K4 — les deux règles pures de la sentinelle
// `components/UebertragVerfallWaechter.jsx` (fichier à part : un module de
// composant n'exporte que des composants).
import { uebertragVerfaelltAm, uebertragGueltig } from "./logic.js";

/** Faut-il booker la déchéance de `jahr` maintenant ? */
export function verfallJetztBuchen({ jahr, heuteIso, marken, gesehen }) {
  if (!jahr || !heuteIso || heuteIso < uebertragVerfaelltAm(jahr)) return false;
  if ((marken || {})[jahr]) return false;
  return !gesehen;
}

/** Les Mitarbeiter dont le report est échu — même phrase que l'écran. */
export function verfallBetroffene(mitarbeiter, urlaubKonto, now) {
  const konten = urlaubKonto || {};
  return (mitarbeiter || [])
    .filter((m) => { const k = konten[m.id]; return k && +k.uebertrag > 0 && !uebertragGueltig(k, now); })
    .map((m) => `${m.name} (${konten[m.id].uebertrag})`);
}
