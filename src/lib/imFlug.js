// ============================================================
//  26.10.2026 · W2 (P11/P13) — UNE LECTURE EN VOL PAR CLEF.
//
//  Deux lecteurs qui demandent la même chose au même instant (les badges de
//  dix fils du même chantier qui relisent chacun `plan:index` et la même
//  semaine ; deux passes du Datencenter) partagent UNE promesse au lieu de
//  partir chacun. Rien n'est gardé après la réponse : ce n'est pas un cache,
//  seulement la fusion des demandes simultanées.
//
//  LA GARDE : une lecture partie AVANT une écriture ne doit servir personne
//  APRÈS elle. Toute écriture locale (`aufSchreiben`, le passage unique de
//  `sSet`) oublie les lectures en vol ; un signal distant le fait par
//  `imFlugVergessen()`.
// ============================================================
import { aufSchreiben } from "./storage.js";

const imFlug = new Map();
let horcht = false;

export function imFlugVergessen() { imFlug.clear(); }

/** `lesen()` n'est appelé que si aucune lecture de `schluessel` n'est en vol. */
export function imFlugLesen(schluessel, lesen) {
  if (!horcht) {
    try { aufSchreiben(() => imFlug.clear()); horcht = true; } catch { /* banc sans bus : pas de partage durable */ }
  }
  const da = imFlug.get(schluessel);
  if (da) return da;
  const p = Promise.resolve().then(lesen);
  imFlug.set(schluessel, p);
  const weg = () => { if (imFlug.get(schluessel) === p) imFlug.delete(schluessel); };
  p.then(weg, weg);
  return p;
}
