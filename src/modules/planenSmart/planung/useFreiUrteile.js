// S6-PLANEN — « Frei geworden durch eine stornierte Schicht » passe aussi par le juge : un poste où la personne ne peut pas venir ne s'offre plus, et la raison se lit.
// `week` null (clé éteinte) : aucun calcul, la liste d'hier telle quelle.
import { useEffect, useState } from "react";
import { inRuhe } from "../../../lib/planung/inRuhe.js";
import { URTEIL } from "./richter.js";
import { richterHolen } from "./laden.js";

export function* freiLauf(sitz, personen) {
  const out = [];
  for (const f of personen) {
    const geht = [], nicht = [];
    for (const v of f.vorschlaege) { yield f.name; const u = sitz.pruefen(v, f.name); if (u.stand === URTEIL.NEIN) nicht.push({ posten: v, urteil: u }); else geht.push(v); }
    out.push({ ...f, vorschlaege: geht, nicht });
  }
  return out;
}
export function useFreiUrteile({ week = null, personen = [], matrix = null }) {
  const [e, setE] = useState({ von: null, l: null });
  useEffect(() => {
    if (!week || !personen.length) return undefined;
    let weg = false;
    (async () => { let l; try { const r = await richterHolen({ matrix }), s = r.schritte ? await inRuhe(r.schritte(week), { abgebrochen: () => weg }) : null; l = s ? await inRuhe(freiLauf(s, personen), { abgebrochen: () => weg }) : personen.map((f) => ({ ...f, ungeprueft: true })); } catch (x) { console.warn("[planung] frei", x); l = personen.map((f) => ({ ...f, ungeprueft: true })); }
      if (!weg && l) setE({ von: personen, l }); })();
    return () => { weg = true; };
  }, [week, personen, matrix]);
  if (!week) return personen;
  return e.von === personen ? e.l : personen.map((f) => ({ ...f, vorschlaege: [], laeuft: true }));
}
