// ============================================================
//  LA TRACE UNIVERSELLE — cahier §1 (25.07), Bloc 1.2
//
//  « Dans tous les modules, chaque opération doit apparaître dans un Verlauf
//    clair avec : date complète ; heure ; utilisateur ayant effectué l'action ;
//    ancien et nouveau statut, lorsqu'il y a une modification ; motif, lorsqu'il
//    est obligatoire ; documents ou justificatifs associés. [...] Aucune entrée
//    du Verlauf ne doit afficher uniquement le nom de la Baustelle : chaque
//    événement doit être précisément daté. »
//
//  POURQUOI ICI. Le journal existait (state:eventlog), mais enfermé dans le
//  domaine LN — chaque autre module écrivait SA trace à SA façon, et vingt
//  Verlauf écrits à la main, c'est vingt occasions d'en oublier un. Le helper
//  vit désormais dans lib/, neutre, et les repositories l'appellent au fil des
//  blocs (Wortlaut 44 : chaque module traversé est restructuré).
//
//  FORME CANONIQUE d'une entrée :
//    { id, ts,                    — QUAND, toujours (jamais un nom seul)
//      domaene, aktion,           — QUOI (domaine métier + verbe)
//      akteur,                    — QUI
//      vorher, nachher,           — ancien → nouveau statut (si changement)
//      grund,                     — motif (quand il est obligatoire)
//      dateien,                   — ids des documents/justificatifs associés
//      ref, details }             — ancrage métier libre (semaine, bloc, id…)
// ============================================================
import { sGet, sSet, sSeriell } from "./storage.js";
import { queryClient } from "../data/queryClient.js";

export const EVENTLOG_KEY = "state:eventlog";
const EVENTLOG_MAX = 500; // borne de rétention KV — le journal ne gonfle pas sans fin

const rid = () =>
  (typeof crypto !== "undefined" && crypto.randomUUID)
    ? crypto.randomUUID()
    : "rid-" + Date.now() + "-" + Math.random().toString(36).slice(2, 10);

/** Écrit UNE entrée de Verlauf. Sérialisé sur la clé : deux modules qui
 *  tracent au même instant ne s'écrasent pas (leçon du scénario 16). */
export function logEreignis({ aktion, akteur, domaene = "app", ref = null, details = null,
  vorher = null, nachher = null, grund = null, dateien = null, demo = false }) {
  return sSeriell(EVENTLOG_KEY, async () => {
    const log = await sGet(EVENTLOG_KEY, []);
    const ev = {
      id: rid(), ts: new Date().toISOString(),
      domaene, aktion, akteur: akteur || "System",
      ...(vorher != null || nachher != null ? { vorher, nachher } : {}),
      ...(grund ? { grund } : {}),
      ...(Array.isArray(dateien) && dateien.length ? { dateien } : {}),
      ref, details, demo: !!demo,
    };
    const neu = [...(Array.isArray(log) ? log : []), ev].slice(-EVENTLOG_MAX);
    await sSet(EVENTLOG_KEY, neu);
    try { queryClient.invalidateQueries({ queryKey: ["eventlog"] }); } catch { /* hors React */ }
    return ev;
  });
}

/** Verlauf le plus récent d'abord ; filtrable par domaine. */
export async function verlaufListe(domaene = null) {
  const log = await sGet(EVENTLOG_KEY, []);
  const arr = (Array.isArray(log) ? log : []).slice().reverse();
  return domaene ? arr.filter((e) => e.domaene === domaene) : arr;
}
