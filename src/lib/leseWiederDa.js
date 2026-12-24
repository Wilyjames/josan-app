// ============================================================
//  MA-3 · 24.12.2026 — LA SOURCE RÉPOND DE NOUVEAU : L'ÉCRAN RELIT CE QUI MANQUAIT, sans attendre qu'on touche « Erneut laden ».
//  data/leseBremse.js le dit après son essai réussi. Ici : les clés tombées de la même famille, les semaines manquantes, et les
//  lectures tombées des écrans (react-query). Rien d'autre n'est relu. Branché une fois, dans main.jsx. Clé : netz:lese_bremse_1224.
//  Banc : data/__tests__/lese-bremse-1224.test.js
// ============================================================
import { aufLeseWiederDa, familie } from "../data/leseBremse.js";

export const RUHE_MS = 250;   // plusieurs sources reviennent ensemble : une seule relecture

const DANACH = new Set();
/** Après la relecture : ceux qui gardent leur propre copie du plan (l'accueil du bureau) la relisent alors, pas cinq minutes plus tard. */
export function aufNachgelesen(f) { DANACH.add(f); return () => DANACH.delete(f); }

export function leseWiederDaAnbinden(client, { lader = () => Promise.all([import("./leseFehler.js"), import("./planUngelesen.js")]) } = {}) {
  const fams = new Set(); let uhr = null;
  const los = async () => {
    uhr = null; const f = new Set(fams); fams.clear();
    try {
      const [L, P] = await lader(), keys = L.leseFehlerListe().map((x) => x.key).filter((k) => f.has(familie(k)));
      if (f.has("plan") && (P.wochenUngelesen().length || P.planGanzUngelesen([]))) await P.planNeuLesen();
      const noch = keys.filter((k) => L.leseFehlerFuer([k])); if (noch.length) await L.leseFehlerErneut(noch);
    } catch { /* l'état reste dit à l'écran */ }
    try { client.invalidateQueries({ predicate: (q) => q.state.status === "error" || !!q.state.error }).catch(() => {}); } catch { /* sans client */ }
    for (const g of [...DANACH]) { try { g(f); } catch { /* un abonné ne casse pas la relecture */ } }
  };
  return aufLeseWiederDa((q) => { fams.add(q.fam); if (!uhr) uhr = setTimeout(los, RUHE_MS); });
}
