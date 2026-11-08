// ============================================================
//  PERF 03.11.2026 — LES DEUX REGISTRES DU CAHIER, À LA DEMANDE.
//
//  Audit client : 6,24 Mo de JavaScript à analyser après la connexion.
//  `gate-sweep.json` (2,7 Mo) et `seiten-abdeckung.json` (1,8 Mo) étaient
//  importés STATIQUEMENT par DiagnoseView et GateSweepTafel : chaque octet
//  devenait du JavaScript du morceau de l'écran, analysé même quand personne
//  n'ouvrait les deux tableaux du Master.
//
//  Ici, un `import()` dynamique : Vite en fait deux morceaux à part, qui ne
//  se chargent qu'à la première demande (l'écran Diagnose ouvert). Les
//  fichiers restent où les scripts du cahier les écrivent (src/diagnose/) ;
//  rien ne change pour les bancs qui les lisent.
//
//  Tant que les registres ne sont pas lus, l'écran le DIT (« wird geladen »)
//  et la diagnose ⑥ reste « nicht geprüft » (aktionenFuerDiagnose(null) rend
//  null) — jamais un vert sans source.
//  Banc : src/__tests__/perf-0311/diagnose-register.test.js
// ============================================================
import { useEffect, useState } from "react";

let GATE = null;
let ABDECKUNG = null;
let LAUF = null;

/** Ce qui est déjà lu : `{ gate, abdeckung }` (null tant que non lu). */
export const registerJetzt = () => ({ gate: GATE, abdeckung: ABDECKUNG });

/** Lit les deux registres une fois ; la même promesse pour tous les appelants. */
export function registerLaden() {
  if (!LAUF) {
    LAUF = Promise.all([
      import("../../diagnose/gate-sweep.json"),
      import("../../diagnose/seiten-abdeckung.json"),
    ]).then(([g, a]) => {
      GATE = g.default || g;
      ABDECKUNG = a.default || a;
      return registerJetzt();
    }, (e) => { LAUF = null; throw e; });
  }
  return LAUF;
}

/** Le hook des écrans : les registres déjà lus, sinon lus au montage. */
export function useRegister() {
  const [r, setR] = useState(registerJetzt);
  useEffect(() => {
    if (r.gate && r.abdeckung) return undefined;
    let aktiv = true;
    registerLaden().then((x) => { if (aktiv) setR(x); }, (e) => { console.warn("[diagnose] Register", e); });
    return () => { aktiv = false; };
  }, [r.gate, r.abdeckung]);
  return r;
}
