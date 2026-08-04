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
//      akteur, rolle,             — QUI, et avec QUEL rôle (Bloc 2, mission 48)
//      vorher, nachher,           — ancien → nouveau statut (si changement)
//      grund,                     — motif (quand il est obligatoire)
//      dateien,                   — ids des documents/justificatifs associés
//      ref, details }             — ancrage métier libre (semaine, bloc, id…)
// ============================================================
import { sGet, sSet, sSeriell } from "./storage.js";
import { queryClient } from "../data/queryClient.js";

export const EVENTLOG_KEY = "state:eventlog";
export const EVENTLOG_ARCHIV_KEY = "state:eventlog_archiv";
const EVENTLOG_MAX = 500;   // fenêtre vive (lectures rapides, temps réel)
const ARCHIV_MAX = 4000;    // ce qui sort de la fenêtre part aux archives — rien n'est jeté en douce

// ------------------------------------------------------------
//  L'ACTEUR DE SESSION (Bloc 2, mission 48 + Wortlaut 52).
//  « utilisateur ; rôle » doivent figurer dans CHAQUE trace, quel que soit
//  le module — Statistiker, Unterkunft, Chat… App.jsx déclare l'acteur au
//  login et à chaque changement de profil ; logEreignis le reprend partout
//  où l'appelant ne le passe pas explicitement. Même recette que les
//  sidecars setBestaetigungsTor/setDurchfuehrung (woche.js).
// ------------------------------------------------------------
let AKTEUR = null; // { name, rolle } | null (hors session)
export function setVerlaufAkteur(a) {
  AKTEUR = a && (a.name || a.rolle) ? { name: a.name || "", rolle: a.rolle || "" } : null;
}
export function verlaufAkteur() { return AKTEUR; }

const rid = () =>
  (typeof crypto !== "undefined" && crypto.randomUUID)
    ? crypto.randomUUID()
    : "rid-" + Date.now() + "-" + Math.random().toString(36).slice(2, 10);

/** Écrit UNE entrée de Verlauf. Sérialisé sur la clé : deux modules qui
 *  tracent au même instant ne s'écrasent pas (leçon du scénario 16). */
export function logEreignis({ aktion, akteur, rolle, domaene = "app", ref = null, details = null,
  vorher = null, nachher = null, grund = null, dateien = null, demo = false }) {
  return sSeriell(EVENTLOG_KEY, async () => {
    const log = await sGet(EVENTLOG_KEY, []);
    const ev = {
      id: rid(), ts: new Date().toISOString(),
      domaene, aktion,
      akteur: akteur || (AKTEUR && AKTEUR.name) || "System",
      rolle: rolle || (AKTEUR && AKTEUR.rolle) || null,
      ...(vorher != null || nachher != null ? { vorher, nachher } : {}),
      ...(grund ? { grund } : {}),
      ...(Array.isArray(dateien) && dateien.length ? { dateien } : {}),
      ref, details, demo: !!demo,
    };
    const alle = [...(Array.isArray(log) ? log : []), ev];
    const neu = alle.slice(-EVENTLOG_MAX);
    // Bloc 2 (mission 48) : « Conserve les historiques » — ce que la fenêtre
    // vive laisse sortir n'est PAS supprimé, il rejoint les archives.
    const ueberlauf = alle.slice(0, alle.length - neu.length);
    if (ueberlauf.length) {
      const archiv = await sGet(EVENTLOG_ARCHIV_KEY, []);
      await sSet(EVENTLOG_ARCHIV_KEY,
        [...(Array.isArray(archiv) ? archiv : []), ...ueberlauf].slice(-ARCHIV_MAX));
    }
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

/** Archives (entrées sorties de la fenêtre vive) — plus récent d'abord. */
export async function verlaufArchiv(domaene = null) {
  const log = await sGet(EVENTLOG_ARCHIV_KEY, []);
  const arr = (Array.isArray(log) ? log : []).slice().reverse();
  return domaene ? arr.filter((e) => e.domaene === domaene) : arr;
}
