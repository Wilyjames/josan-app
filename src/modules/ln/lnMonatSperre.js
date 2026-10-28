// ============================================================
//  R3.5.1 · 28.10.2026 — L-B1 (Retest LN, Staging) : UN LN NE SE DÉPOSE
//  PLUS EN SILENCE DANS UN MOIS CLOS.
//
//  MESURÉ (retest 3.5, m01, KW 40, 01.10.26) : octobre est clos ; le
//  Mitarbeiter téléverse quand même (« LN hochgeladen — Danke! », pas un
//  mot), puis le LN-Management ne peut pas l'accepter (« Der Monat 2026-10
//  ist geschlossen. ») : la remise reste pendue. « hochladen » et `upLn`
//  ne demandaient pas la clôture ; « digital erfasst » et « entfernen »,
//  leurs voisins de la même carte, la demandaient déjà
//  (`abschlussRepository.istGeschlossen`). Même autorité ici : `upLn` passe
//  par `ersterGesperrterMonat` (lib/bugs947/monatsgarde.js), l'écran lit
//  l'état une fois par semaine affichée (`useGeschlosseneMonate`).
//
//  LE MOT DIT QUI PEUT ROUVRIR, ET RIEN DE FAUX. Le domaine `abschluss`
//  (roles.js : master, chefin, lohn) rouvre un mois ; l'LN-Management ne le
//  peut pas. La phrase nomme donc Lohn et la Geschäftsführung.
//
//  Une remise DÉJÀ déposée dans un mois clos reste visible (rien n'est
//  effacé) et porte la même phrase, chez le Mitarbeiter comme sur la tafel.
// ============================================================
import { useEffect, useState } from "react";
import { abschlussRepository } from "../abschluss/repository.js";

/** La phrase du refus, qui nomme le mois (`AAAA-MM`). "" sans mois. */
export function lnMonatSperrGrund(monat) {
  const m = String(monat == null ? "" : monat).trim();
  return m ? `Monat ${m} ist geschlossen — Lohn/Geschäftsführung kann ihn wieder öffnen` : "";
}

/** Le premier mois clos d'après une lecture déjà faite (`zu` : { mois: bool }).
 *  Tant qu'un mois n'est pas lu, il n'est pas clos : on ne refuse jamais sur
 *  une ignorance (la porte reste derrière). "" quand aucun ne l'est. */
export function ersterZuMonat(monate, zu) {
  for (const m of Array.isArray(monate) ? monate : []) if (m && zu && zu[m] === true) return m;
  return "";
}

/** Lit une fois, par ensemble de mois, lesquels sont clos. `{}` tant que la
 *  réponse n'est pas revenue ; une lecture qui jette ne ferme rien. */
export function useGeschlosseneMonate(monate) {
  const schluessel = [...new Set((Array.isArray(monate) ? monate : []).filter(Boolean))].sort().join(",");
  const [zu, setZu] = useState({});
  useEffect(() => {
    let ab = false;
    (async () => {
      const stand = {};
      for (const m of schluessel ? schluessel.split(",") : []) {
        try { stand[m] = !!(await abschlussRepository.istGeschlossen(m)); }
        catch (e) { console.warn("[ln] Abschluss-Stand", e); stand[m] = false; }
      }
      if (!ab) setZu(stand);
    })();
    return () => { ab = true; };
  }, [schluessel]);
  return zu;
}
