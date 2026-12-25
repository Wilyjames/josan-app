// ============================================================
//  ZIEL → PLAN · CE QUE LE DERNIER PLAN DE CE CHANTIER A DONNÉ (ZWILLING-SMART-4, 25.12.2026) — LA LECTURE.
//  Verlauf (la trace des « Ja », par la porte du serveur et son droit) puis la semaine du dernier plan passé. Aucune table, rien n'est écrit.
//  Clé zwilling:ein_gedaechtnis_1224 éteinte, Verlauf éteint, refusé ou en panne : null — la proposition se calcule comme avant.
//  Le Verlauf se lit une fois par minute ; un nom de chantier tapé lettre à lettre ne relit que la semaine d'un chantier trouvé.
// ============================================================
import { useEffect, useState } from "react";
import { schalterAn } from "../../lib/schalterKarte.js";
import { planErfahrungAus, planErfahrungWoche, zielPlaeneAus, PLAN_IST_AKTIONEN, PLAN_IST_WOCHEN } from "./planIst.js"; import { materialGebrauchtAus } from "./gebraucht.js";

const FRISCH_MS = 60000, an = () => schalterAn("zwilling:ein_gedaechtnis_1224") === true;
//  import() seulement au moment de lire : la chaîne des droits atteint la paie, « Vergleich » montre ces plans et ne la charge pas (garde c2-vergleich-ng-1219)
const PORTEN = {
  wer: () => { try { return window.storage.kontoId() || ""; } catch { return ""; } },
  async verlauf() {
    const [V, G] = await Promise.all([import("../../lib/verlaufTabelle.js"), import("../../lib/verlaufGanzAus.js")]); if (G.verlaufGanzAus()) return null;
    return (await V.tabelleGezielt({ aktionen: [...PLAN_IST_AKTIONEN], von: new Date(Date.now() - PLAN_IST_WOCHEN * 7 * 864e5).toISOString() })).eintraege;
  },
  woche: async (tag) => (await import("../../data/repositories/planung.js")).planungRepository.readWeek(tag, { basis: false }),
};
let P = PORTEN, letzte = null;
/** Pour les essais ; rend la fonction qui remet les portes de la maison. */
export function _erfahrungPorten(p) { P = p ? { ...PORTEN, ...p } : PORTEN; letzte = null; return () => { P = PORTEN; letzte = null; }; }

function plaene() {
  const wer = P.wer();
  if (!letzte || letzte.wer !== wer || Date.now() - letzte.um > FRISCH_MS) { const e = { wer, um: Date.now(), wochen: new Map() }; e.p = Promise.resolve().then(() => P.verlauf()).then(zielPlaeneAus).catch(() => { if (letzte === e) letzte = null; return null; }); letzte = e; }
  return letzte;
}
/** Hors d'un écran (Wily). Jamais une erreur. → voir planErfahrungAus ; null : rien à dire. */
export async function planErfahrungHolen(baustelle, heute) {
  if (!an() || !String(baustelle || "").trim() || !heute) return null;
  try {
    const l = plaene(), alle = await l.p, tag = planErfahrungWoche(alle, baustelle, heute); if (!tag) return null;
    if (!l.wochen.has(tag)) l.wochen.set(tag, Promise.resolve().then(() => P.woche(tag)).catch(() => { l.wochen.delete(tag); return null; }));
    const w = await l.wochen.get(tag), e = planErfahrungAus(alle, w, baustelle, heute), material = w && e ? materialGebrauchtAus([w], baustelle, heute) : null;
    return material ? { ...e, material } : e;   // le matériel de cette semaine-là compte aussi quand l'écran ne l'a pas chargée
  } catch { return null; }
}
export function usePlanErfahrung(baustelle, heute) {
  const [x, setX] = useState({ b: null, e: null });
  useEffect(() => { let lebt = true; planErfahrungHolen(baustelle, heute).then((e) => { if (lebt) setX((v) => (v.e === e ? v : { b: baustelle, e })); }); return () => { lebt = false; }; }, [baustelle, heute]);
  return x.b === baustelle ? x.e : null;
}
