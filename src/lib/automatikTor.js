// ============================================================
//  23.12.2026 · C4-ABNAHME-3 — UNE CLÉ NON LUE N'EST PAS UNE CLÉ ÉTEINTE.
//
//  LE CONSTAT. `app_config` rend 503 au démarrage : la carte des interrupteurs n'est pas là, `schalterAn` répond
//  « faux » à tout, et les automates partaient comme si chaque clé était éteinte. Mesuré à l'ouverture d'une
//  semaine : 9 documents posés par « Wochenplan (automatisch) » (la clé `ln:auf_kommando`, allumée, était justement
//  celle qui les retient), 9 lignes au Verlauf et 5 lots de cloches envoyés au nom de la personne qui regardait.
//
//  LA RÈGLE, au seul endroit où elle se dit : tant qu'une lecture de la carte est attendue et qu'aucune carte n'est
//  là, aucun AUTOMATE n'écrit (ni document, ni Verlauf, ni cloche, ni envoi). Le GESTE d'une personne ne passe
//  jamais par ici. Dès que la carte arrive, l'automate repart seul (`useAutomatikDarf`, `automatikWarten`).
//  Une carte déjà lue reste connue quand une relecture tombe (backendFlag.js) : rien ne s'arrête en cours d'usage.
//
//  Ce module n'importe que React : celui qui tient la carte pose son lecteur (data/backendFlag.js). Sans lecteur,
//  ou sans lecture à attendre (démo, bancs, hors navigateur) : vrai, comme avant.
//  Fiche : docs/plan-1217/AUTOMATIK-TOR-1223.md
// ============================================================
import { useEffect, useSyncExternalStore } from "react";

let leser = null;
const hoerer = new Set();

/** Pose le lecteur : `() => boolean` (vrai = la carte est lue, ou aucune lecture n'est attendue). */
export function automatikTorLeserSetzen(fn) { leser = typeof fn === "function" ? fn : null; }

let nachfragen = null;
/** Pose celui qui redemande la carte (backendFlag.js#karteNachholen) : appelé quand un écran qui l'attend vient de naître. */
export function automatikNachfragenSetzen(fn) { nachfragen = typeof fn === "function" ? fn : null; }

/** Un automate peut-il écrire maintenant ? Un lecteur qui trébuche ne dit pas « lu » : faux. */
export function automatikDarf() {
  if (!leser) return true;
  try { return leser() === true; } catch { return false; }
}

/** Celui qui tient la carte l'annonce : tous ceux qui attendaient repassent. */
export function automatikKarteGekommen() {
  for (const f of [...hoerer]) { try { f(); } catch { /* un auditeur ne retient pas les autres */ } }
}

export function automatikAbonnieren(f) { hoerer.add(f); return () => { hoerer.delete(f); }; }

/** Tient sa promesse quand un automate peut écrire (tout de suite si la carte est là). */
export function automatikWarten() {
  if (automatikDarf()) return Promise.resolve();
  return new Promise((ok) => {
    const ab = automatikAbonnieren(() => { if (automatikDarf()) { ab(); ok(); } });
  });
}

/** Le même oui dans un écran : l'effet d'un automate l'a dans ses dépendances et repasse quand la carte arrive. */
export function useAutomatikDarf() {
  useEffect(() => { if (nachfragen && !automatikDarf()) nachfragen(); }, []);
  return useSyncExternalStore(automatikAbonnieren, automatikDarf, () => true);
}

/** Les veilleurs de la coque, qui ne rendent rien à l'écran : montés seulement quand la carte est lue. */
export function AutomatikTor({ children }) {
  return useAutomatikDarf() ? children : null;
}
