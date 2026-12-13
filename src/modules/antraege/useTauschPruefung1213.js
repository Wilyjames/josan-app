// ============================================================
//  Z1 · LOT N3 · reste Q2, point 2 (13.12.2026) — le crochet des lectures du Tausch vérifié (clé n3:q2_reste_1213).
//  `aktiv` faux (clé AUS, autre type, demande tranchée) : rien n'est lu, rend null.
// ============================================================
import { useEffect, useState } from "react";
import { tauschPruefungDaten } from "./tauschPruefungLesen1213.js";

/** Les lectures de la règle pour ce Tausch ; `null` tant qu'elles courent. */
export function useTauschPruefungDaten(a, aktiv) {
  const [stand, setStand] = useState({ k: "", d: null });
  const schluessel = aktiv && a ? [a.id, a.status, a.zielMitarbeiterId, JSON.stringify(a.schichtRef || null)].join("|") : "";
  useEffect(() => {
    if (!schluessel) return undefined;
    let tot = false;
    tauschPruefungDaten(a).then((d) => { if (!tot) setStand({ k: schluessel, d }); },
      () => { if (!tot) setStand({ k: schluessel, d: { schicht: { gefunden: false } } }); });
    return () => { tot = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [schluessel]);
  return schluessel && stand.k === schluessel ? stand.d : null;
}
