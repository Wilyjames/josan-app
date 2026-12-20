// ============================================================
//  V2 · ANSCHLUSS · lageVerbraucher.js (compte 3, 20.12.2026) — concept 16 (l.1271, « Impact » → Lage, Ziele, fiches d'alerte,
//  vue personnelle, assistant). Le registre `VERBRAUCHER` (lage.js) n'avait que quatre consommateurs : la Lage (écrans), Meine
//  Signale (vue personnelle), Josan (assistant) et la Selbstständigkeit. MANQUAIENT : les Ziele et les fiches d'alerte
//  (Warnkarten). Les deux ont déjà leur porte sur le calcul commun (parallel.js zieleParallel / fichenParallel) ; ce fichier
//  les inscrit au registre et dit, pour CE résultat, s'ils ont leur entrée (« gelesen ») ou non (« nicht gelesen »).
//  Clé concept:v2_lage_verbraucher_1220 (AUS). Clé AUS, absente ou autre chose que « an » : VERBRAUCHER et v2Lage inchangés, à l'octet.
//  Les Ziele côté Zwilling-Steuerung : la Steuerung reste AUS ; ce consommateur n'y est ni lu ni montré (champ `steuerung`).
//  PUR : aucune horloge, aucune lecture, aucune écriture. Aucun nom, aucun montant, jamais la paie.
//  Fiche : docs/schalter/concept-v2-lage-verbraucher-1220.md.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";

export const V2_LAGE_VERBRAUCHER = "concept:v2_lage_verbraucher_1220";
export const lageVerbraucherAn = () => { try { return schalterAn(V2_LAGE_VERBRAUCHER) === true; } catch { return false; } };

export const NICHT_GELESEN = "nicht gelesen";

/** Les deux consommateurs que l'AUDIT-16 (l. 1271) relevait absents du registre. */
export const NEUE_VERBRAUCHER = Object.freeze([
  Object.freeze({ id: "ziele", name: "Ziele · Gleiches Ziel, vier Blickwinkel", porte: "anschluss/parallel.js zieleParallel (Lage) · anschluss/zielEcht.js echtesZiel (Zwilling-Steuerung)",
    liest: "echt.js → lauf (Summe der Lage)", schluessel: "concept:v2_parallel_1218",
    grenze: "Auf der Lage: bereite Schichten der Woche, neben dem V1-Wert nur wenn ein Host ihn ablegt. Die Zwilling-Steuerung bleibt aus: dort wird dieser Verbraucher weder gelesen noch gezeigt.",
    steuerung: NICHT_GELESEN }),
  Object.freeze({ id: "fichen", name: "Warnkarten der Zwilling-Steuerung", porte: "anschluss/parallel.js fichenParallel",
    liest: "echt.js → lauf (Summe der Lage)", schluessel: "concept:v2_parallel_1218",
    grenze: "Eine Warnkarte kann mehrere Schichten bündeln; V2 zählt die Schichten mit Handlungsbedarf (nicht möglich und zu bestätigen)." }),
]);

const ganz = (n) => Number.isInteger(n) && n >= 0;

/**
 * Le registre complet : les consommateurs d'hier (`basis`, tels quels) puis Ziele et Warnkarten, chacun avec son état POUR CE résultat.
 * @param basis      VERBRAUCHER (lage.js)
 * @param summe      { schichten, bereit, zuBestaetigen, nichtMoeglich } de la Lage
 * @param parallelOn la clé concept:v2_parallel_1218 est « an » (sans elle, parallel.js ne calcule rien)
 * → [{ …consommateur, stand: "gelesen" | "nicht gelesen" }] pour les deux nouveaux ; les anciens sont rendus tels quels
 */
export function verbraucherListe(basis, summe, parallelOn) {
  const s = summe && typeof summe === "object" ? summe : {};
  const gelesen = (id) => parallelOn === true && (id === "ziele" ? ganz(s.schichten) && ganz(s.bereit) : ganz(s.nichtMoeglich) && ganz(s.zuBestaetigen));
  return Object.freeze([...(Array.isArray(basis) ? basis : []), ...NEUE_VERBRAUCHER.map((v) => Object.freeze({ ...v, stand: gelesen(v.id) ? "gelesen" : NICHT_GELESEN }))]);
}
