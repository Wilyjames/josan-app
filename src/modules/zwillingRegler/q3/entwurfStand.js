// ============================================================
//  Z1 · Q3 (13.12.2026) — R3 : le dernier brouillon du Planungsassistent, partagé en mémoire (clé
//  zwilling:q3_konzept_1213). Le Planungsassistent le dépose quand il a rangé son brouillon ; Unterkunft et
//  Fahrgemeinschaft le lisent. Rien n'est écrit sur le serveur ; aucun nom de personne gardé (q3/entwurf.js).
//  AUS : rien n'est déposé. Le même résumé n'est pas redéposé (pas de rendu en boucle).
// ============================================================
import { useEffect, useMemo, useSyncExternalStore } from "react";
import { q3An } from "./schalter.js";
import { entwurfJeOrt } from "./entwurf.js";
import { vorschlaegeNachWirkung } from "../r36/klassement.js";
import { dayDate } from "../../../lib/dates.js";

let stand = null;
const hoerer = new Set();
const melden = () => { for (const f of [...hoerer]) { try { f(); } catch { /* un lecteur ne casse pas les autres */ } } };

/** Dépose le brouillon rangé d'une semaine. → true si déposé (ou identique), false si AUS / illisible. */
export function entwurfMelden(weekTag, wirkungen, jetzt = new Date()) {
  if (!q3An() || !weekTag || !Array.isArray(wirkungen)) return false;
  const orte = entwurfJeOrt(wirkungen);
  const sig = `${weekTag}|${JSON.stringify(orte)}`;
  if (stand && stand.sig === sig) return true;
  stand = Object.freeze({ weekTag: String(weekTag), orte: Object.freeze(orte), am: jetzt.toISOString(), sig });
  melden();
  return true;
}
export function entwurfVergessen() { stand = null; melden(); }
export const entwurfJetzt = () => stand;
function abonnieren(f) { hoerer.add(f); return () => { hoerer.delete(f); }; }
export function useEntwurf() { return useSyncExternalStore(abonnieren, entwurfJetzt, entwurfJetzt); }

/**
 * L'hôte (Planungsassistent) : dépose après le rendu, jamais pendant. `r36W` : le classement déjà calculé par l'hôte
 * (clé raccord_36 allumée) ; sinon le même classement est calculé ici, la clé Q3 seule suffit.
 */
export function useEntwurfMelden({ week = null, r = null, ctxFuer = null, welt = null, r36W = null } = {}) {
  const an = q3An();
  const wirkungen = useMemo(() => {
    if (!an || !r || !r.gemessen || !week) return null;
    if (r36W) return r36W;
    return typeof ctxFuer === "function" ? vorschlaegeNachWirkung(r.zeilen, { ctxFuer: (z) => ctxFuer(dayDate(week.monday, z.d)), welt }) : null;
  }, [an, r, week, ctxFuer, welt, r36W]);
  const tag = week && week.tag;
  useEffect(() => { if (wirkungen && tag) entwurfMelden(tag, wirkungen); }, [tag, wirkungen]);
}
