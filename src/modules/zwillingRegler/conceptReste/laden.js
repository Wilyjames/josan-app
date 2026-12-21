// ============================================================
//  Z1 · C16 (13.12.2026) — LES DONNÉES DU RESTE DU CONCEPT, LUES UNE FOIS POUR TOUS LES ÉCRANS (clé
//  zwilling:concept_reste_1213 ; AUS : rien n'est lu, aucun réseau).
//  · le plan de deux semaines passées à quatre semaines à venir (Wochenplan), state:ln et state:durchfuehrung — les mêmes
//    magasins que les écrans de ces modules, lus en lecture seule ; relus toutes les 5 minutes au plus ;
//  · la file du serveur (zwilling_fakten_lesen), telle que la coque la tient déjà (aucune lecture de plus).
//  Une source illisible reste `null` (« nicht gelesen »), jamais une liste vide.
// ============================================================
import { useEffect, useState, useSyncExternalStore } from "react";
import { conceptResteAn } from "./schalter.js";
import { planSchichten } from "./plan.js";
import { montagVon, montageZwischen, tagFuerMontag } from "../stundenKetteLaden.js";
import { zustandAbonnieren, zustandVersion, zustandStand } from "../../zwillingZustand/zustand.js";
import { berlinTag, dayDate, isoDay } from "../../../lib/dates.js"; import { periodeJetonAn, periodeSpeicher, wocheVon } from "../../../lib/hotfixPeriode1215.js";   /* HOTFIX 15.12 hotfix:periode_jeton_1215 (R28) : AUS, rien */

export const NEU_LESEN_MS = 5 * 60 * 1000;
let CACHE = { zeit: 0, daten: null, laeuft: null }; const PJ = periodeSpeicher();   /* HOTFIX 15.12 (R28) : sous la clé, le cache porte sa semaine ; AUS : jamais lu */
const HOERER = new Set();
const melden = () => { for (const f of HOERER) { try { f(); } catch { /* rien */ } } };

const tagPlus = (iso, n) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };

/** Lit le plan (−2 à +4 semaines), state:ln et state:durchfuehrung. → { weeks, lnState, durchState, schichten, stand } */
export async function conceptPlanLesen({ heute = berlinTag(new Date()) } = {}) {
  const mo = montagVon(heute);
  const von = tagPlus(mo, -14), bis = tagPlus(mo, 28);
  const { sGet } = await import("../../../lib/storage.js");
  const { DURCH_KEY } = await import("../../durchfuehrung/logic.js");
  const weeks = await (async () => {
    try {
      const { planungRepository, wochenLesen } = await import("../../../data/repositories/planung.js");
      const idx = await planungRepository.listWeeks();
      if (!Array.isArray(idx)) return null;
      const gesucht = new Set(montageZwischen(von, bis).map(tagFuerMontag).filter(Boolean));
      const treffer = idx.filter((t) => gesucht.has(t));
      if (!treffer.length) return [];
      const alle = (await wochenLesen(treffer)).filter(Boolean);
      return alle.filter((w) => { const m = w && w.monday ? dayDate(w.monday, 0) : null; const iso = m ? isoDay(m) : ""; return iso >= von && iso <= bis; });
    } catch { return null; }
  })();
  const [lnState, durchState] = await Promise.all([sGet("state:ln", null).catch(() => null), sGet(DURCH_KEY, null).catch(() => null)]);
  return { weeks, lnState, durchState, schichten: Array.isArray(weeks) ? planSchichten(weeks, { lnState, durchState }) : null, stand: new Date().toISOString() };
}

/** Pour les scènes et les bancs : pose les données sans réseau. */
export function _conceptPlanSetzen(daten) { CACHE = { zeit: daten ? Date.now() : 0, daten, laeuft: null }; PJ.setzen(daten); melden(); }

function holen(heute) { if (periodeJetonAn()) return PJ.holen(wocheVon(heute), () => conceptPlanLesen({ heute }), { frischMs: NEU_LESEN_MS, melden });   /* HOTFIX 15.12 (R28) : une lecture en vol d'une autre semaine n'est plus rendue ; la dernière demandée écrit seule */
  if (CACHE.laeuft) return CACHE.laeuft;
  if (CACHE.daten && Date.now() - CACHE.zeit < NEU_LESEN_MS) return Promise.resolve(CACHE.daten);
  CACHE.laeuft = conceptPlanLesen({ heute }).then((d) => { CACHE = { zeit: Date.now(), daten: d, laeuft: null }; melden(); return d; })
    .catch(() => { CACHE.laeuft = null; return null; });
  return CACHE.laeuft;
}

/** Le crochet commun. `an` faux : null, rien n'est lu. → { weeks, lnState, durchState, schichten, stand } | null */
export function useConceptPlan(an = true) {
  const ein = an && conceptResteAn();
  const [, setN] = useState(0);
  useEffect(() => {
    if (!ein) return undefined;
    const f = () => setN((x) => x + 1);
    HOERER.add(f);
    holen(berlinTag(new Date()));
    const t = setInterval(() => holen(berlinTag(new Date())), NEU_LESEN_MS);
    return () => { HOERER.delete(f); clearInterval(t); };
  }, [ein]);
  return ein ? (periodeJetonAn() ? PJ.wert(wocheVon(berlinTag(new Date()))) : CACHE.daten) : null;
}

/** La file du serveur telle que la coque la tient (null : non lue ou clé zwilling:ein_zustand_1213 éteinte). */
export function useServerFakten(an = true) {
  useSyncExternalStore(zustandAbonnieren, zustandVersion, zustandVersion);
  if (!an) return null;
  const s = zustandStand();
  return s && Array.isArray(s.fakten) ? s : null;
}

/** Z1 · Zeile 201 (13.12) : la même lecture partagée (même cache) pour « Was wäre wenn? » de la bande — lue au clic seulement. */
export const conceptPlanHolen = (heute = berlinTag(new Date())) => holen(heute);
export const conceptPlanCache = () => (periodeJetonAn() ? PJ.wert(wocheVon(berlinTag(new Date()))) : CACHE.daten);
