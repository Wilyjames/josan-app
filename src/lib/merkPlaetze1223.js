// ============================================================
//  23.12.2026 (C2, vitesse) — UN CALCUL LOURD, PARTAGÉ PAR LES ÉCRANS.
//  Le Zahlen-Cockpit et la barre des Abteilungen calculaient chacun l'année entière ; Statistik, Finanzen et Lohn refaisaient la
//  même carte des confirmations. Un `useMemo` ne sert qu'à SON composant.
//  `merkPlaetze(n)` garde les n derniers résultats, rangés par l'IDENTITÉ des entrées (`Object.is`, une à une). S'y ajoutent
//  toujours : le stand des réglages du plan, la carte des interrupteurs (son contenu) et le jour de Berlin. Une seule entrée
//  autre → on recalcule. Un calcul qui lève n'est pas retenu. Peu de places : un ancien plan ne reste pas en mémoire.
// ============================================================
import { einsatzWeltStand } from "./einsatzWelt.js";
import { readFromKarte } from "./schalterKarte.js";
import { heuteIso } from "./dates.js";

const alle = new Set();
/** Banc seulement : vide toutes les places. */
export function _merkVergessen() { for (const f of alle) f(); }

export function merkPlaetze(n = 2) {
  let plaetze = []; alle.add(() => { plaetze = []; });
  const schluessel = (eingaben) => [einsatzWeltStand(), JSON.stringify(readFromKarte()), heuteIso(), ...eingaben];
  const stelle = (deps) => plaetze.findIndex((p) => p.deps.length === deps.length && p.deps.every((d, j) => Object.is(d, deps[j])));
  const platz = (eingaben, rechne) => {
    const deps = schluessel(eingaben), i = stelle(deps);
    if (i >= 0) { const p = plaetze[i]; plaetze = [p, ...plaetze.filter((x) => x !== p)]; return p.wert; }
    const wert = rechne();
    plaetze = [{ deps, wert }, ...plaetze].slice(0, n);
    return wert;
  };
  /** Ce résultat est-il déjà là ? (sans calculer) */
  platz.hat = (eingaben) => stelle(schluessel(eingaben)) >= 0;
  return platz;
}
