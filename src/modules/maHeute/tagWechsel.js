// ============================================================
//  11.11.2026 · revue maHeute (rev-maheute 7, restes D2/D3 de l'audit) — LE CHANGEMENT DE JOUR.
//  App ouverte la nuit : la date de l'en-tête (« Mo., 09.11.2026 · KW 46 ») et la pastille Plan
//  (la semaine EN COURS) restaient celles de la veille jusqu'au prochain rendu de l'hôte.
//  Une minuterie sonne juste après minuit (heure locale), puis se réarme pour la nuit suivante.
// ============================================================
import { useEffect, useState } from "react";
import { isoDay } from "../../lib/dates.js";

/** Pure : arme la minuterie de minuit (+1 s), appelle `onWechsel(nouveauJour)` et se réarme. Rend l'arrêt. */
export function tagWechselUhr({ onWechsel, jetzt = () => new Date(), setT = setTimeout, clearT = clearTimeout } = {}) {
  let id = null, aus = false;
  const armer = () => {
    const n = jetzt(); const m = new Date(n); m.setHours(24, 0, 1, 0);
    id = setT(() => { if (aus) return; onWechsel && onWechsel(isoDay(jetzt())); armer(); }, Math.max(1000, m - n));
  };
  armer();
  return () => { aus = true; if (id != null) clearT(id); };
}

/** Le jour local (« 2026-11-10 »), qui change à minuit même sans rendu de l'hôte. */
export function useTagWechsel() {
  const [tag, setTag] = useState(() => isoDay(new Date()));
  useEffect(() => tagWechselUhr({ onWechsel: setTag }), []);
  return tag;
}
