// ============================================================
//  ZWILLING · REJOUER SANS BLOQUER L'ÉCRAN (M10, 04.12, revue M3 R2 du lot R ; clé zwilling:rejeu_reglage_1203).
//  « Simulieren » rejoue un Ablauf deux fois (avant / après) : jusqu'à ≈ 1 s par passe au volume réel, ≈ 4 s sur un
//  téléphone lent — trop pour le fil principal. Le jumeau (rejoue, src/lib/zwilling) tourne donc dans un Web Worker DÉDIÉ
//  (rejeuRechner.worker.js) : né au clic, tué dès la réponse, à « Verwerfen » (abbrechen) ou au démontage de la carte.
//  Il ne fait que calculer : aucun réseau, aucun stockage, aucune minuterie (la règle « pas d'envoi sans écran ouvert »
//  du module tagesbericht reste vraie ; ce fichier vit hors du module pour cette raison et le dit).
//  « avant » ne change qu'avec l'Ablauf, le verlauf lu et la version du réglage : UNE passe, gardée en cache (clé du plan,
//  au plus CACHE_MAX entrées, en mémoire de l'onglet ; rien n'est écrit nulle part).
//  Sans Worker (bancs Node, navigateur qui le refuse) : le même calcul sur le fil, une passe par tâche (await entre deux).
// ============================================================
import { rejoue } from "../../lib/zwilling/reglerSimulation.js";
// le Worker EMBARQUÉ dans ce module (Vite « ?worker&inline » : une URL blob:, autorisée par worker-src de public/_headers) —
// aucun fichier de plus dans assets/ : la borne MAX_ASSETS du Service Worker (public/sw.js) reste tenue
import RejeuWorker from "./rejeuRechner.worker.js?worker&inline";

export const CACHE_MAX = 6;
const cache = new Map();   // schluessel → { summe, aktionen }

/** Bancs : vider le cache. */
export function _rechnerCacheLeeren() { cache.clear(); }
export function _rechnerCacheGroesse() { return cache.size; }

const ruhe = () => new Promise((r) => { setTimeout(r, 0); });

function imFaden(job) {
  const r = rejoue(job.verlauf, job.einstellung, { stichtag: job.stichtag, takt: job.takt });
  return { summe: r.summe, aktionen: r.aktionen };
}

function neuerWorker() {
  if (typeof Worker === "undefined") return null;
  try { return new RejeuWorker({ name: "zwilling-rejeu" }); } catch { return null; }
}

/**
 * Les rejeux d'une simulation, hors du fil principal.
 * @param {Array<{ verlauf, einstellung, stichtag, takt, schluessel? }>} jobs  — un `schluessel` met le résultat en cache
 * @param {{ fortschritt?: (fertig:number, gesamt:number) => void, mitWorker?: boolean }} [opts]
 * @returns {{ ergebnis: Promise<Array<{ summe, aktionen }>>, abbrechen: () => void }}
 *   ergebnis rejette { abgebrochen: true } après abbrechen, { fehler: true } si le jumeau échoue.
 */
export function zwillingRechnen(jobs, { fortschritt = () => {}, mitWorker = true } = {}) {
  let mitW = mitWorker;
  let worker = null; let ab = false; let ablehnen = null;
  const beenden = () => { if (worker) { try { worker.terminate(); } catch { /* déjà fini */ } worker = null; } };
  const abbrechen = () => { if (ab) return; ab = true; beenden(); if (ablehnen) ablehnen({ abgebrochen: true }); };
  const imWorker = (job) => new Promise((resolve, reject) => {
    ablehnen = reject;
    if (!worker) worker = mitW ? neuerWorker() : null;
    if (!worker) { ruhe().then(() => { if (ab) return; try { resolve(imFaden(job)); } catch { reject({ fehler: true }); } }); return; }
    const w = worker;
    w.onmessage = (e) => { const d = e.data || {}; if (d.ok) resolve({ summe: d.summe, aktionen: d.aktionen }); else reject({ fehler: true }); };
    w.onerror = (ev) => {   // le Worker n'a pas pu naître (CSP, vieux navigateur) : le même calcul sur le fil
      if (ev && typeof ev.preventDefault === "function") ev.preventDefault();
      beenden(); mitW = false;
      ruhe().then(() => { if (ab) return; try { resolve(imFaden(job)); } catch { reject({ fehler: true }); } });
    };
    w.postMessage({ id: 1, verlauf: job.verlauf, einstellung: job.einstellung, stichtag: job.stichtag, takt: job.takt });
  });
  const ergebnis = (async () => {
    const out = [];
    try {
      for (let i = 0; i < jobs.length; i += 1) {
        if (ab) throw { abgebrochen: true };
        const job = jobs[i];
        let r = job.schluessel ? cache.get(job.schluessel) : undefined;
        if (!r) {
          r = await imWorker(job);
          if (ab) throw { abgebrochen: true };
          if (job.schluessel) { cache.set(job.schluessel, r); while (cache.size > CACHE_MAX) cache.delete(cache.keys().next().value); }
        }
        out.push(r);
        fortschritt(i + 1, jobs.length);
      }
    } finally { beenden(); }
    return out;
  })();
  return { ergebnis, abbrechen };
}
