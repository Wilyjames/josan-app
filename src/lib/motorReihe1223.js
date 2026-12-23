// ============================================================
//  23.12.2026 · Z5 — LES SURVEILLANTS DE LA COQUE : APRÈS L'AFFICHAGE, L'UN APRÈS L'AUTRE.
//  read_from["perf:start_motoren_1223"] === "an" (AUS par défaut ; fiche docs/schalter/perf-start-motoren-1223.md).
//
//  Sept surveillants (matériel, véhicules, carburant, AU, report de congé, logement, tâches) se montaient dans le même
//  rendu que l'écran : ils lisaient et calculaient pendant que la personne attendait ses chiffres. AUCUN n'est retiré.
//   · AUS : montés au premier rendu, comme hier.
//   · AN  : le premier part quand l'écran a fini de lire (plus une demande en route pendant RUHE_MS, puis un temps mort),
//     les suivants chacun à leur tour, selon la même règle. Personne n'attend sans fin : ERSTER_MS pour le premier,
//     NAECHSTER_MS pour chaque suivant, et à ALLE_MS tous ceux qui restent partent. Cloches, délais et Abläufe sont donc
//     toujours surveillés dans la première minute.
//   · Une fois parti, un surveillant ne repasse pas par la file dans cette page.
// ============================================================
import { createElement, useEffect, useState } from "react";
import { perfSchalterAn } from "./imLeerlauf.js";
import { leerlaufNach } from "./leerlauf.js";

export const START_MOTOREN_SCHALTER = "perf:start_motoren_1223";
export const RUHE_MS = 600, ERSTER_MS = 25_000, NAECHSTER_MS = 3_000, ALLE_MS = 45_000, SCHRITT_MS = 200;
export const motorReiheAn = () => perfSchalterAn(START_MOTOREN_SCHALTER) === true;

// Combien de demandes au serveur sont en route, et depuis quand il n'y en a plus.
let unterwegs = 0, ruhigSeit = 0; const gezaehlt = new WeakSet();
const jetzt = () => Date.now();
/** Compte les demandes de ce client. La demande et sa réponse passent telles quelles. */
export function verkehrZaehlen(client) {
  const rest = client && client.rest; if (!rest || typeof rest.fetch !== "function" || gezaehlt.has(rest)) return;
  gezaehlt.add(rest); const echt = rest.fetch, fertig = () => { unterwegs--; ruhigSeit = jetzt(); };
  rest.fetch = (u, o) => {
    const p = echt(u, o); if (!p || typeof p.then !== "function") return p;
    unterwegs++; p.then(fertig, fertig); return p;
  };
}

const REIHE = [], GESTARTET = new Set(); let uhr = null, seit = 0, letzter = 0, frei = null;
function runde() {
  uhr = null; if (!REIHE.length) return;
  const t = jetzt();
  if (t - seit >= ALLE_MS) { for (const m of REIHE.splice(0)) los(m); return; }
  const ruhig = unterwegs === 0 && t - Math.max(ruhigSeit, letzter || seit) >= RUHE_MS;
  const rest = letzter ? NAECHSTER_MS - (t - letzter) : ERSTER_MS - (t - seit);   // ce qu'il reste à attendre au plus
  if (!ruhig && rest > 0) { uhr = setTimeout(runde, SCHRITT_MS); return; }
  frei = leerlaufNach(() => { frei = null; const m = REIHE.shift(); if (m) { letzter = jetzt(); los(m); } if (REIHE.length && !uhr) uhr = setTimeout(runde, SCHRITT_MS); }, { timeout: Math.max(500, rest) });
}
function los(m) { GESTARTET.add(m.name); try { m.los(); } catch { /* un surveillant ne retient pas les suivants */ } }
/** Range un surveillant dans la file ; rend l'annulation. */
export function motorEinreihen(name, fn) {
  const m = { name, los: fn };
  if (!REIHE.length && !uhr && !frei) { seit = jetzt(); letzter = 0; }
  REIHE.push(m); if (!uhr && !frei) uhr = setTimeout(runde, SCHRITT_MS);
  return () => { const i = REIHE.indexOf(m); if (i >= 0) REIHE.splice(i, 1); };
}
/** Le même surveillant, monté à son tour. Clé AUS : le composant d'hier, tout de suite. */
export function nachAnzeige(Kern, name) {
  function Motor(props) {
    const [an] = useState(motorReiheAn);   // relevée au montage : la clé qui bascule en route ne change pas l'ordre des hooks
    return an ? createElement(InReihe, { Kern, name, props }) : Kern(props);
  }
  return Object.assign(Motor, Kern, { displayName: name });
}
function InReihe({ Kern, name, props }) {
  const [dran, setDran] = useState(() => GESTARTET.has(name));
  useEffect(() => (dran ? undefined : motorEinreihen(name, () => setDran(true))), [dran, name]);
  return dran ? createElement(Kern, props) : null;
}
/** Pour les bancs. */
export function _motorReiheVergessen() { if (uhr) clearTimeout(uhr); if (frei) frei(); uhr = null; frei = null; REIHE.length = 0; GESTARTET.clear(); seit = letzter = ruhigSeit = unterwegs = 0; }
