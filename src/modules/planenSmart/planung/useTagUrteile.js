// S6-PLANEN — les candidats du JOUR passent par le même juge que la semaine, en tranches (inRuhe.js) : la liste s'affiche tout de suite,
// les verdicts la complètent. `frage` null (clé éteinte) : aucun calcul, aucun état, la liste d'hier.
import { useEffect, useMemo, useState } from "react";
import { inRuhe } from "../../../lib/planung/inRuhe.js";
import { richterHolen } from "./laden.js";

export function* urteileLauf(sitz, posten, namen) {
  const m = new Map();
  for (const n of namen) { yield n; m.set(n, sitz.pruefen(posten, n)); }
  return m;
}
const LEER = new Map();
export function useTagUrteile(frage, namen = []) {
  const [stand, setStand] = useState({ week: null, key: "", map: LEER, gelesen: null });
  const liste = useMemo(() => [...new Set(namen)], [namen]);
  const p = frage ? frage.posten : null, week = frage ? frage.week : null, matrix = frage ? frage.matrix : null;
  const key = p ? `${p.bi}|${p.d}|${p.funktion}|${p.adresse || ""}|${liste.join("\u0001")}` : "";
  useEffect(() => {
    if (!week || !key) return undefined;
    let weg = false;
    (async () => {
      try {
        const r = await richterHolen({ matrix }), sitz = r.schritte ? await inRuhe(r.schritte(week), { abgebrochen: () => weg }) : null;
        const map = sitz ? await inRuhe(urteileLauf(sitz, p, liste), { abgebrochen: () => weg }) : LEER;
        if (!weg && map) setStand({ week, key, map, gelesen: !!sitz });
      } catch (e) { console.warn("[planung] Machbarkeit", e); if (!weg) setStand({ week, key, map: LEER, gelesen: false }); }
    })();
    return () => { weg = true; };
  }, [week, key, matrix]);   // eslint-disable-line react-hooks/exhaustive-deps
  const da = !!frage && stand.week === week && stand.key === key;
  return { an: !!frage, laeuft: !!frage && !da, gelesen: da ? stand.gelesen : null, urteil: (n) => (da ? stand.map.get(n) || null : null) };
}
